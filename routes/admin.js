const router = require('express').Router();
const db = require('../db');
const { verificarToken, soloAdmin } = require('../middleware/auth');

// Todas las rutas admin requieren autenticación y rol admin
router.use(verificarToken, soloAdmin);

// POST /api/admin/registrar-equipo-garantia
// Registra producto + garantía en una sola operación
router.post('/registrar-equipo-garantia', async (req, res) => {
  const {
    // Datos del cliente
    cliente_correo,
    // Datos del equipo
    codigo, marca, modelo, numero_serie, descripcion,
    // Datos de garantía
    fecha_compra, meses_garantia, notas
  } = req.body;

  if (!cliente_correo || !codigo || !marca || !modelo || !numero_serie || !fecha_compra || !meses_garantia) {
    return res.status(400).json({ error: 'Faltan campos obligatorios' });
  }

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    // Buscar cliente
    const [clientes] = await conn.execute(
      'SELECT id FROM usuarios WHERE correo = ?', [cliente_correo]
    );
    if (clientes.length === 0) {
      await conn.rollback();
      return res.status(404).json({ error: 'Cliente no encontrado. Debe registrarse primero.' });
    }
    const clienteId = clientes[0].id;

    // Insertar o actualizar producto
    let productoId;
    const [prodExiste] = await conn.execute(
      'SELECT id FROM productos WHERE codigo = ? OR numero_serie = ?', [codigo, numero_serie]
    );
    if (prodExiste.length > 0) {
      productoId = prodExiste[0].id;
      await conn.execute(
        'UPDATE productos SET marca=?, modelo=?, descripcion=? WHERE id=?',
        [marca, modelo, descripcion || null, productoId]
      );
    } else {
      const [prodResult] = await conn.execute(
        'INSERT INTO productos (codigo, marca, modelo, numero_serie, descripcion) VALUES (?, ?, ?, ?, ?)',
        [codigo, marca, modelo, numero_serie, descripcion || null]
      );
      productoId = prodResult.insertId;
    }

    // Calcular fecha de vencimiento
    const [fechas] = await conn.execute(
      'SELECT DATE_ADD(?, INTERVAL ? MONTH) AS vencimiento', [fecha_compra, meses_garantia]
    );
    const fechaVencimiento = fechas[0].vencimiento;

    // Verificar si ya existe garantía activa para ese producto
    const [garExiste] = await conn.execute(
      'SELECT id FROM garantias WHERE producto_id = ? AND estado = "activa"', [productoId]
    );
    if (garExiste.length > 0) {
      await conn.rollback();
      return res.status(409).json({ error: 'Ya existe una garantía activa para ese equipo' });
    }

    // Crear garantía
    const [garResult] = await conn.execute(
      `INSERT INTO garantias (usuario_id, producto_id, fecha_compra, meses_garantia, fecha_vencimiento, notas, registrado_por)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [clienteId, productoId, fecha_compra, meses_garantia, fechaVencimiento, notas || null, req.usuario.id]
    );

    await conn.commit();
    res.status(201).json({
      mensaje: 'Equipo registrado correctamente',
      garantia_id: garResult.insertId,
      fecha_vencimiento: fechaVencimiento
    });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ error: 'Error al registrar equipo' });
  } finally {
    conn.release();
  }
});

// GET /api/admin/clientes
router.get('/clientes', async (req, res) => {
  const [rows] = await db.execute(
    'SELECT id, nombre, cedula, telefono, correo, creado_en FROM usuarios WHERE rol="cliente" ORDER BY creado_en DESC'
  );
  res.json(rows);
});

// GET /api/admin/garantias
router.get('/garantias', async (req, res) => {
  const [rows] = await db.execute(`
    SELECT
      g.id, g.fecha_compra, g.meses_garantia, g.fecha_vencimiento, g.estado,
      u.nombre AS cliente, u.correo, u.cedula,
      p.codigo, p.marca, p.modelo, p.numero_serie,
      CASE WHEN CURDATE() <= g.fecha_vencimiento THEN 'vigente' ELSE 'vencida' END AS estado_actual,
      DATEDIFF(g.fecha_vencimiento, CURDATE()) AS dias_restantes
    FROM garantias g
    JOIN usuarios u ON g.usuario_id = u.id
    JOIN productos p ON g.producto_id = p.id
    ORDER BY g.creado_en DESC
  `);
  res.json(rows);
});

// PATCH /api/admin/garantias/:id/anular
router.patch('/garantias/:id/anular', async (req, res) => {
  await db.execute('UPDATE garantias SET estado="anulada" WHERE id=?', [req.params.id]);
  res.json({ mensaje: 'Garantía anulada' });
});

// GET /api/admin/stats
router.get('/stats', async (req, res) => {
  const [[{ total_clientes }]] = await db.execute('SELECT COUNT(*) AS total_clientes FROM usuarios WHERE rol="cliente"');
  const [[{ total_garantias }]] = await db.execute('SELECT COUNT(*) AS total_garantias FROM garantias');
  const [[{ garantias_vigentes }]] = await db.execute('SELECT COUNT(*) AS garantias_vigentes FROM garantias WHERE estado="activa" AND fecha_vencimiento >= CURDATE()');
  const [[{ garantias_vencidas }]] = await db.execute('SELECT COUNT(*) AS garantias_vencidas FROM garantias WHERE fecha_vencimiento < CURDATE()');
  res.json({ total_clientes, total_garantias, garantias_vigentes, garantias_vencidas });
});

module.exports = router;
