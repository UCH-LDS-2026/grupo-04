const jwt = require('jsonwebtoken');
const SECRET_KEY = process.env.JWT_SECRET || 'mendozastock_secret_2026';

function verificarToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Acceso denegado. Token requerido.' });
  }

  jwt.verify(token, SECRET_KEY, (err, usuario) => {
    if (err) {
      return res.status(403).json({ error: 'Token inválido o expirado.' });
    }
    req.usuario = usuario;
    next();
  });
}

function soloAdmin(req, res, next) {
  if (req.usuario.rol !== 'Administrador') {
    return res.status(403).json({ error: 'Acceso restringido: requiere rol Administrador.' });
  }
  next();
}

module.exports = { verificarToken, soloAdmin, SECRET_KEY };