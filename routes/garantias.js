const router = require('express').Router();
const db = require('../db');
const { verificarToken } = require('../middleware/auth');

// GET /api/garantias/consultar?serie=XXX  (pública)
router.get('/consultar', async (req, res) => {
  const { serie, codigo } = req.query;
  const termino = serie || codigo;

  if (!termino) return res.status(400).json({ error: 'Proporciona número de serie o código del equipo' });

  try {
    const [rows] = await db.execute(`
      SELECT
        g.id, g.fecha_compra, g.meses_garantia, g.fecha_vencimiento, g.estado, g.notas,
        u.nombre AS cliente_nombre, u.cedula AS cliente_cedula,
        p.codigo, p.marca, p.modelo, p.numero_serie,
        CURDATE() AS hoy,
        CASE
          WHEN CURDATE() <= g.fecha_vencimiento THEN 'vigente'
          ELSE 'vencida'
        END AS estado_actual,
        DATEDIFF(g.fecha_vencimiento, CURDATE()) AS dias_restantes
      FROM garantias g
      JOIN usuarios u ON g.usuario_id = u.id
      JOIN productos p ON g.producto_id = p.id
      WHERE (p.numero_serie = ? OR p.codigo = ?) AND g.estado != 'anulada'
      ORDER BY g.fecha_compra DESC
      LIMIT 1
    `, [termino, termino]);

    if (rows.length === 0) {
      // Log consulta fallida
      await db.execute(
        'INSERT INTO consultas_garantia (termino_busqueda, ip_consulta, resultado) VALUES (?, ?, ?)',
        [termino, req.ip, 'no_encontrado']
      ).catch(() => {});
      return res.status(404).json({ error: 'Equipo no encontrado en el sistema' });
    }

    const garantia = rows[0];

    // Log consulta exitosa
    await db.execute(
      'INSERT INTO consultas_garantia (garantia_id, termino_busqueda, ip_consulta, resultado) VALUES (?, ?, ?, ?)',
      [garantia.id, termino, req.ip, garantia.estado_actual]
    ).catch(() => {});

    res.json(garantia);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al consultar garantía' });
  }
});

// GET /api/garantias/mis-garantias (requiere login)
router.get('/mis-garantias', verificarToken, async (req, res) => {
  try {
    const [rows] = await db.execute(`
      SELECT
        g.id, g.fecha_compra, g.meses_garantia, g.fecha_vencimiento, g.estado, g.notas,
        p.codigo, p.marca, p.modelo, p.numero_serie,
        CASE
          WHEN CURDATE() <= g.fecha_vencimiento THEN 'vigente'
          ELSE 'vencida'
        END AS estado_actual,
        DATEDIFF(g.fecha_vencimiento, CURDATE()) AS dias_restantes
      FROM garantias g
      JOIN productos p ON g.producto_id = p.id
      WHERE g.usuario_id = ?
      ORDER BY g.creado_en DESC
    `, [req.usuario.id]);

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener garantías' });
  }
});

module.exports = router;
