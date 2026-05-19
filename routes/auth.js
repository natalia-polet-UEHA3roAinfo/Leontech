const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const { verificarToken } = require('../middleware/auth');

// POST /api/auth/registro
router.post('/registro', async (req, res) => {
  const { nombre, cedula, telefono, correo, password } = req.body;

  if (!nombre || !cedula || !correo || !password) {
    return res.status(400).json({ error: 'Faltan campos obligatorios' });
  }

  try {
    // Verificar si ya existe
    const [existe] = await db.execute(
      'SELECT id FROM usuarios WHERE correo = ? OR cedula = ?',
      [correo, cedula]
    );
    if (existe.length > 0) {
      return res.status(409).json({ error: 'Cliente ya registrado con ese correo o cédula' });
    }

    const hash = await bcrypt.hash(password, 10);
    const [result] = await db.execute(
      'INSERT INTO usuarios (nombre, cedula, telefono, correo, password, rol) VALUES (?, ?, ?, ?, ?, "cliente")',
      [nombre, cedula, telefono || null, correo, hash]
    );

    res.status(201).json({ mensaje: 'Usuario registrado correctamente', id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al registrar usuario' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { correo, password } = req.body;
  if (!correo || !password) return res.status(400).json({ error: 'Correo y contraseña requeridos' });

  try {
    const [rows] = await db.execute(
      'SELECT * FROM usuarios WHERE correo = ? AND activo = 1',
      [correo]
    );
    if (rows.length === 0) return res.status(401).json({ error: 'Credenciales incorrectas' });

    const usuario = rows[0];
    const valido = await bcrypt.compare(password, usuario.password);
    if (!valido) return res.status(401).json({ error: 'Credenciales incorrectas' });

    const token = jwt.sign(
      { id: usuario.id, correo: usuario.correo, rol: usuario.rol, nombre: usuario.nombre },
      process.env.JWT_SECRET || 'secret_dev',
      { expiresIn: '8h' }
    );

    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 8 * 60 * 60 * 1000
    });

    res.json({
      mensaje: 'Login exitoso',
      usuario: { id: usuario.id, nombre: usuario.nombre, correo: usuario.correo, rol: usuario.rol }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al iniciar sesión' });
  }
});

// POST /api/auth/logout
router.post('/logout', (req, res) => {
  res.clearCookie('token');
  res.json({ mensaje: 'Sesión cerrada' });
});

// GET /api/auth/me
router.get('/me', verificarToken, async (req, res) => {
  try {
    const [rows] = await db.execute(
      'SELECT id, nombre, cedula, telefono, correo, rol FROM usuarios WHERE id = ?',
      [req.usuario.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Usuario no encontrado' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Error al obtener datos' });
  }
});

module.exports = router;
