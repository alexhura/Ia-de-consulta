import express from 'express';
import { userService } from '../services/UserService.js';
import { notificationService } from '../services/NotificationService.js';
import { emailService } from '../services/EmailService.js';

const router = express.Router();

const ALERT_ADMIN_EMAIL = 'alejandro23.academiadelimpieza@gmail.com';

// Notifica al usuario (in-app y por email) cuando alguien intenta ingresar a su cuenta
// desde otro dispositivo con las credenciales correctas mientras su sesión sigue activa.
async function notifyLoginAttemptBlocked(user) {
  try {
    // 1. Notificación in-app (campana) dirigida exclusivamente al usuario afectado
    await notificationService.create({
      title: 'Alerta de seguridad: Intento de inicio de sesión detectado',
      message: 'Se detectó un intento de inicio de sesión con tus credenciales desde otro dispositivo o navegador mientras tu sesión estaba activa. El nuevo acceso fue bloqueado automáticamente.',
      targetUserId: user.id
    }).catch(err => {
      console.warn('[Auth] Error creando notificación in-app de intento de acceso:', err.message);
    });

    // 2. Notificación por correo electrónico
    // Si el usuario tiene correo válido (no dummy .local ni vacío ni el propio admin), enviamos a su correo con CC al admin.
    // Si no tiene correo válido o es dummy, enviamos únicamente al admin.
    const userEmail = (user.email || '').trim().toLowerCase();
    const hasValidUserEmail = userEmail &&
      userEmail.includes('@') &&
      !userEmail.endsWith('@ia-consulta.local') &&
      userEmail !== ALERT_ADMIN_EMAIL.toLowerCase();

    const to = hasValidUserEmail ? userEmail : ALERT_ADMIN_EMAIL;
    const cc = hasValidUserEmail ? [ALERT_ADMIN_EMAIL] : [];

    await emailService.sendLoginAttemptAlert({
      to,
      user,
      cc,
      timestamp: new Date()
    }).catch(err => {
      console.warn('[Auth] Error enviando correo de alerta de acceso:', err.message);
    });
  } catch (err) {
    console.error('[Auth] Error en notifyLoginAttemptBlocked:', err);
  }
}

// Roles permitidos en el sistema
export const VALID_ROLES = ['admin', 'call center', 'desarrollo', 'customer', 'sales', 'billing'];

export function normalizeRole(role) {
  if (typeof role !== 'string') return null;
  const normalized = role.trim().toLowerCase();
  return VALID_ROLES.includes(normalized) ? normalized : null;
}

// Middleware de autenticación
export async function authMiddleware(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, error: 'Token requerido' });
    }
    
    const token = authHeader.substring(7);
    const decoded = userService.verifyToken(token);
    
    if (!decoded) {
      return res.status(401).json({ success: false, error: 'Token inválido o expirado' });
    }
    
    const user = await userService.findById(decoded.sub);
    if (!user || !user.isActive) {
      return res.status(401).json({ success: false, error: 'Usuario no encontrado o inactivo' });
    }

    // Verificar que este token sea la sesión activa vigente del usuario
    const sessionActive = await userService.isTokenSessionActive(decoded.sub, token);
    if (!sessionActive) {
      return res.status(401).json({ success: false, error: 'Sesión expirada o reemplazada. Inicia sesión de nuevo.' });
    }
    
    req.user = { ...user, passwordHash: undefined };
    req.token = token;
    next();
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Error de autenticación' });
  }
}

// Middleware de roles
export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, error: 'No autenticado' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, error: 'Permisos insuficientes' });
    }
    next();
  };
}

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    if (!username || !password) {
      return res.status(400).json({ success: false, error: 'Usuario y contraseña requeridos' });
    }
    
    const user = await userService.findByUsername(username);
    if (!user) {
      return res.status(401).json({ success: false, error: 'Credenciales inválidas' });
    }
    
    if (!user.isActive) {
      return res.status(401).json({ success: false, error: 'Cuenta desactivada' });
    }
    
    if (!userService.verifyPassword(password, user.passwordHash)) {
      return res.status(401).json({ success: false, error: 'Credenciales inválidas' });
    }

    // Comprobar si ya existe una sesión abierta y activa en otro dispositivo/navegador.
    // El navegador actual se mantiene abierto y en el nuevo se bloquea el acceso.
    const activeToken = await userService.getActiveSessionToken(user.id);
    if (activeToken) {
      const clientToken = (req.headers.authorization && req.headers.authorization.startsWith('Bearer '))
        ? req.headers.authorization.substring(7)
        : null;

      // Si no es la misma sesión ya autenticada en este cliente, rechazar con 409
      if (!clientToken || clientToken !== activeToken) {
        // Disparar alertas de seguridad in-app y por correo electrónico
        await notifyLoginAttemptBlocked(user);

        return res.status(409).json({
          success: false,
          error: 'Ya hay una sesión abierta con esta cuenta en otro navegador o dispositivo. No es posible iniciar sesión mientras la otra sesión siga abierta.'
        });
      }
    }

    await userService.updateLastLogin(user.id);

    const token = userService.generateToken(user);
    await userService.registerSession(user.id, token);
    
    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        avatar: user.avatar || null
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, error: 'Error interno' });
  }
});

// GET /api/auth/me
router.get('/me', authMiddleware, (req, res) => {
  res.json({ success: true, user: req.user });
});

// PUT /api/auth/avatar (actualizar foto de perfil del usuario actual)
router.put('/avatar', authMiddleware, async (req, res) => {
  try {
    const { avatar } = req.body || {};
    const updated = await userService.updateAvatar(req.user.id, avatar || null);
    res.json({ success: true, avatar: updated });
  } catch (error) {
    console.error('Error updating avatar:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/auth/avatars (mapa de todos los avatares para sincronizar entre navegadores)
router.get('/avatars', authMiddleware, async (req, res) => {
  try {
    const avatars = await userService.getAllAvatars();
    res.json({ success: true, avatars });
  } catch (error) {
    console.error('Error getting avatars:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST /api/auth/logout
router.post('/logout', authMiddleware, async (req, res) => {
  try {
    await userService.clearSession(req.user.id);
    res.json({ success: true, message: 'Sesión cerrada' });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ success: false, error: 'Error interno' });
  }
});

// Admin: POST /api/admin/users - alta de usuario (user + password + rol)
router.post('/admin/users', authMiddleware, requireRole('admin'), async (req, res) => {
  try {
    const { username, password, role, fullName, email } = req.body;

    if (!username || !password) {
      return res.status(400).json({ success: false, error: 'Usuario y contraseña requeridos' });
    }
    if (password.length < 6) {
      return res.status(400).json({ success: false, error: 'La contraseña debe tener al menos 6 caracteres' });
    }

    const normalizedRole = normalizeRole(role);
    if (!normalizedRole) {
      return res.status(400).json({ success: false, error: `Rol inválido. Roles permitidos: ${VALID_ROLES.join(', ')}` });
    }

    const user = await userService.createUser({
      username,
      password,
      role: normalizedRole,
      fullName: fullName || null,
      email: email || `${username}@ia-consulta.local`
    });

    const { passwordHash, ...safeUser } = user;
    res.status(201).json({ success: true, user: safeUser });
  } catch (error) {
    console.error('Error creating user:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

// Admin/Desarrollo: GET /api/admin/users (lectura para asignar tareas)
router.get('/admin/users', authMiddleware, requireRole('admin', 'desarrollo'), async (req, res) => {
  try {
    const users = await userService.getAllUsers();
    res.json({ success: true, users });
  } catch (error) {
    console.error('Error getting users:', error);
    res.status(500).json({ success: false, error: 'Error obteniendo usuarios' });
  }
});

// Admin: PUT /api/admin/users/:id
router.put('/admin/users/:id', authMiddleware, requireRole('admin'), async (req, res) => {
  try {
    const { fullName, email, role, isActive, password } = req.body;

    if (role !== undefined) {
      const normalizedRole = normalizeRole(role);
      if (!normalizedRole) {
        return res.status(400).json({ success: false, error: `Rol inválido. Roles permitidos: ${VALID_ROLES.join(', ')}` });
      }
      req.body.role = normalizedRole;
    }

    if (parseInt(req.params.id) === req.user.id && (isActive !== undefined || role !== undefined)) {
      return res.status(400).json({ success: false, error: 'No puedes cambiar tu propio rol o estado' });
    }

    const user = await userService.updateUser(req.params.id, { fullName, email, role, isActive, password });
    
    if (!user) {
      return res.status(404).json({ success: false, error: 'Usuario no encontrado' });
    }
    
    const { passwordHash, ...safeUser } = user;
    res.json({ success: true, user: safeUser });
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Admin: DELETE /api/admin/users/:id
router.delete('/admin/users/:id', authMiddleware, requireRole('admin'), async (req, res) => {
  try {
    if (parseInt(req.params.id) === req.user.id) {
      return res.status(400).json({ success: false, error: 'No puedes eliminarte a ti mismo' });
    }
    
    const deleted = await userService.deleteUser(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, error: 'Usuario no encontrado' });
    }
    
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ success: false, error: 'Error eliminando usuario' });
  }
});

// Admin: POST /api/admin/users/:id/clear-session (permite al administrador liberar la sesión activa de un usuario)
router.post('/admin/users/:id/clear-session', authMiddleware, requireRole('admin'), async (req, res) => {
  try {
    await userService.clearSession(req.params.id);
    res.json({ success: true, message: 'Sesión liberada correctamente' });
  } catch (error) {
    console.error('Error clearing user session:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;