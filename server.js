import express from 'express';
import cors from 'cors';
// ---------------------------------------------------------------
// IA Consulta — Sistema de asistente de desarrollo web
// Desarrollado por: Ing. Alejandro Huerta — https://alejandrohr.com
// ---------------------------------------------------------------
import { config } from './config/index.js';
import { initDatabase } from './services/db.js';
import { GroqService } from './services/GroqService.js';
import { KnowledgeBaseService } from './services/KnowledgeBaseService.js';
import { detectPlatform, extractUrl, trimNextSteps } from './services/siteDetectorService.js';
import authRoutes, { authMiddleware, requireRole } from './routes/auth.js';
import notificationRoutes from './routes/notifications.js';
import { PmService, PM_STATUSES, PM_PRIORITIES } from './services/PmService.js';
import { emailService } from './services/EmailService.js';
import { notificationService } from './services/NotificationService.js';
import { wpBridgeService } from './services/WpBridgeService.js';

let import2026Cache = null;
async function loadImport2026Projects() {
  if (import2026Cache) return import2026Cache;
  try {
    const mod = await import('./data/import-2026-projects.js');
    import2026Cache = Array.isArray(mod.IMPORT_2026_PROJECTS) ? mod.IMPORT_2026_PROJECTS : [];
  } catch {
    import2026Cache = [];
  }
  return import2026Cache;
}

const app = express();
export { app };
const groqService = new GroqService();
const kbService = new KnowledgeBaseService();
const pmService = new PmService();

// Inicializa la base de datos y el usuario admin inicial.
// - Local (local.js): se llama al arrancar.
// - Cloudflare (src/worker.js): se llama en el primer request (los workers
//   no permiten I/O asíncrono en scope global).
export async function bootstrap() {
  await initDatabase();
}

// Middleware
app.use(cors({
  origin: config.nodeEnv === 'production' ? config.appUrl : '*',
  credentials: true
}));
app.use(express.json({ limit: '12mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`${req.method} ${req.path} ${res.statusCode} ${duration}ms`);
  });
  next();
});

// Health check (sin auth ni DB, para diagnosticar el despliegue)
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    groqConfigured: !!config.groq.apiKey,
    supabaseConfigured: !!config.supabase.url && !!config.supabase.key
  });
});

// Auth routes
app.use('/api/auth', authRoutes);

// Notifications routes
app.use('/api/notifications', notificationRoutes);

const MAINTENANCE_ALLOWED_ROLES = ['admin', 'desarrollo', 'billing'];

// Detecta solicitudes en lenguaje natural para activar/desactivar/consultar modo mantenimiento en WordPress.
// Evita interceptar consultas sobre planes, precios o tiempos de mantenimiento.
function parseMaintenanceCommand(message) {
  if (!message || typeof message !== 'string') return null;
  const raw = message.trim();
  const norm = raw.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  if (/(plan(es)?|precio|costo|cuesta|cobro|ofrecen|paquete|mensual|preventivo|correctivo|cuanto\s+tarda)/i.test(norm)) {
    return null;
  }

  const explicitMode = /(modo\s+mantenimiento|maintenance\s*mode|\bmaintenance\b)/i.test(norm);
  const actionWithMaint = /\bmantenimiento\b/i.test(norm) &&
    /\b(pon|poner|ponlo|ponle|activa|activar|activalo|desactiva|desactivar|desactivalo|quita|quitar|quitalo|apaga|apagar|apagalo|habilita|habilitar|deshabilita|deshabilitar|saca|sacar|sacalo|enciende|encender|reactiva|reactivar|coloca|colocar|mete|meter|pausa|pausar|suspende|suspender|estado|status|esta\s+en|tiene|revisa|revisar|verifica|verificar)\b/i.test(norm);

  if (!explicitMode && !actionWithMaint) {
    return null;
  }

  let action = 'status';
  if (/\b(quita|quitar|quitalo|desactiva|desactivar|desactivalo|apaga|apagar|apagalo|deshabilita|deshabilitar|saca|sacar|sacalo|reactiva|reactivar|en\s+linea|online|salir\s+de)\b/i.test(norm)) {
    action = 'off';
  } else if (/\b(pon|poner|ponlo|ponle|activa|activar|activalo|enciende|encender|habilita|habilitar|coloca|colocar|mete|meter|pausa|pausar|suspende|suspender)\b/i.test(norm)) {
    action = 'on';
  } else if (/\b(estado|status|esta\s+en|revisa|revisar|verifica|verificar|como\s+esta)\b/i.test(norm)) {
    action = 'status';
  } else {
    return null;
  }

  return { action };
}

async function handleChatMaintenanceCommand(message, user) {
  const parsed = parseMaintenanceCommand(message);
  if (!parsed) return null;

  if (!user || !MAINTENANCE_ALLOWED_ROLES.includes(user.role)) {
    return '🔒 Solo usuarios con rol Admin, Desarrollo o Billing tienen permiso para gestionar el modo mantenimiento de los sitios.';
  }

  const explicitUrl = extractUrl(message);
  const match = await pmService.findProjectByQuery(message);
  const project = match ? match.project : null;

  const targetUrl = explicitUrl || (project && project.url ? project.url : '');
  const label = project
    ? `**${project.business || project.client}**${project.business && project.client ? ` (${project.client})` : ''}`
    : (targetUrl || 'el sitio');
  const siteRef = project ? `${label} (${targetUrl})` : targetUrl;

  if (!targetUrl) {
    if (project) {
      return `⚠️ Encontré el proyecto de ${label}, pero todavía no tiene una URL de sitio web configurada en el Project Manager.`;
    }
    if (match && match.hasTokens) {
      return '❌ Ese cliente o sitio no se encuentra en el servidor o probablemente ya se haya eliminado.';
    }
    return '🔍 Para gestionar el modo mantenimiento necesito el **nombre del cliente/negocio** (registrado en Project Manager) o la **URL del sitio web**.';
  }

  if (parsed.action === 'status') {
    const st = await wpBridgeService.checkStatus(targetUrl, 6000);
    if (!st.available) {
      if (st.reason === 'not_configured') {
        return '⚙️ Falta configurar la clave `WP_BRIDGE_SECRET` en el servidor para conectar con WordPress.';
      }
      if (st.reason === 'invalid_secret') {
        return `⚠️ El sitio ${siteRef} rechazó la firma. Verifica que ` + '`ADL_BRIDGE_SECRET`' + ` coincida con el servidor.`;
      }
      return `❌ El sitio ${siteRef} no se encuentra en el servidor o probablemente ya se haya eliminado.`;
    }
    const displayRef = project ? `${label} (${st.site})` : st.site;
    return st.maintenance
      ? `🛠️ El sitio de ${displayRef} está **en Modo Mantenimiento** (HTTP 503).`
      : `🟢 El sitio de ${displayRef} está **en línea** (modo mantenimiento desactivado).`;
  }

  const enable = parsed.action === 'on';
  const result = await wpBridgeService.setMaintenance(targetUrl, enable);
  if (!result.ok) {
    if (!result.notConfigured && !result.invalidSecret) {
      return `❌ El sitio ${siteRef} no se encuentra en el servidor o probablemente ya se haya eliminado.`;
    }
    return `⚠️ ${result.error || 'No se pudo actualizar el modo mantenimiento.'}`;
  }

  const displayRef = project ? `${label} (${result.site})` : result.site;
  return enable
    ? `🛠️ Listo: ${displayRef} quedó en **Modo Mantenimiento** (los visitantes ven el aviso 503; los admins logueados siguen entrando normal).`
    : `✅ Listo: Se desactivó el modo mantenimiento en ${displayRef}. El sitio ya vuelve a estar en línea.`;
}

// Chat endpoint (protected)
app.post('/api/chat', authMiddleware, async (req, res) => {
  try {
    const { message, history = [], images = null, image = null } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({ 
        success: false, 
        error: 'Mensaje vacío' 
      });
    }

    if (message.length > 3000) {
      return res.status(400).json({ 
        success: false, 
        error: 'Mensaje demasiado largo (máx 3000 caracteres)' 
      });
    }

    // Comando directo de Modo Mantenimiento en WordPress (Admin, Desarrollo, Billing)
    if (!image && (!Array.isArray(images) || images.length === 0)) {
      const maintReply = await handleChatMaintenanceCommand(message, req.user);
      if (maintReply) {
        return res.json({
          success: true,
          response: maintReply,
          timestamp: new Date().toISOString(),
          contextUsed: false
        });
      }
    }

    // Imágenes opcionales: data URLs de imagen. Soporta un array o una sola
    // imagen (compatibilidad). Se valida tipo y tamaño.
    let imgList = image != null ? [image] : (Array.isArray(images) ? images : (images ? [images] : []));
    const safeImages = [];
    for (const img of imgList) {
      if (typeof img !== 'string' || !/^data:image\/(png|jpeg|webp|gif);base64,/.test(img)) {
        return res.status(400).json({ success: false, error: 'Imagen inválida' });
      }
      if (img.length > 5 * 1024 * 1024) {
        return res.status(400).json({ success: false, error: 'Imagen demasiado grande (máx 5MB)' });
      }
      safeImages.push(img);
    }
    if (safeImages.length > 4) {
      return res.status(400).json({ success: false, error: 'Máximo 4 imágenes por consulta' });
    }
    const safeImage = safeImages.length ? safeImages : null;

    // Buscar conocimiento relevante
    let context = await kbService.getContextForQuery(message, 8);

    // Buscar información de proyectos de PM si la consulta menciona a un cliente o proyecto
    try {
      const projectContext = await pmService.findProjectContextForChat(message);
      if (projectContext) {
        context += (context ? '\n\n' : '') + projectContext;
      }
    } catch (pmErr) {
      console.warn('Error buscando proyecto para el chat:', pmErr.message);
    }

    // Detección de plataforma: si el usuario manda una URL (en texto o dentro
    // de una imagen), el servidor inspecciona el sitio y decide si es apto
    // para migrar/trabajar (WordPress o HTML puro = sí; otro CMS/constructor = no).
    let platformUrl = extractUrl(message);
    if (!platformUrl && safeImage) {
      try {
        const firstImg = Array.isArray(safeImage) ? safeImage[0] : safeImage;
        const extracted = await groqService.extractUrlFromImage(firstImg);
        platformUrl = extractUrl(extracted);
      } catch (err) {
        console.error('Error extrayendo URL de la imagen:', err.message);
      }
    }

    let platformInfo = null;
    if (platformUrl) {
      platformInfo = await detectPlatform(platformUrl);
      if (platformInfo && platformInfo.summary) {
        context += (context ? '\n\n' : '') + platformInfo.summary;
      }
    }

    // Generar respuesta con Groq
    let response = await groqService.chat(message.trim(), context, history, safeImage);

    // En un análisis de plataforma, eliminar pasos siguientes/ofertas que el
    // modelo suelte tras el veredicto (solo es un escaneo).
    if (platformInfo) response = trimNextSteps(response);

    res.json({
      success: true,
      response,
      timestamp: new Date().toISOString(),
      contextUsed: context.length > 0,
      platform: platformInfo ? {
        url: platformInfo.url,
        platform: platformInfo.platform,
        apta: platformInfo.apta
      } : null
    });

  } catch (error) {
    console.error('Error en /api/chat:', error);
    res.status(500).json({
      success: false,
      error: 'Error interno del servidor',
      message: config.nodeEnv === 'development' ? error.message : undefined
    });
  }
});

// Streaming chat endpoint (protected)
app.post('/api/chat/stream', authMiddleware, async (req, res) => {
  try {
    const { message, history = [] } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({ 
        success: false, 
        error: 'Mensaje vacío' 
      });
    }

    // Configurar SSE
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    const context = await kbService.getContextForQuery(message, 6);
    let fullResponse = '';

    await groqService.chatStream(message.trim(), context, history, (chunk) => {
      fullResponse += chunk;
      res.write(`data: ${JSON.stringify({ chunk })}\n\n`);
    });

    res.write(`data: ${JSON.stringify({ done: true, response: fullResponse })}\n\n`);
    res.end();

  } catch (error) {
    console.error('Error en /api/chat/stream:', error);
    if (!res.headersSent) {
      res.status(500).json({ success: false, error: 'Error interno' });
    } else {
      res.write(`data: ${JSON.stringify({ error: 'Error generando respuesta' })}\n\n`);
      res.end();
    }
  }
});

// Transcripción de audio por dictado (protected)
app.post('/api/chat/transcribe', authMiddleware, async (req, res) => {
  try {
    const { audio, mime } = req.body;

    if (!audio || typeof audio !== 'string') {
      return res.status(400).json({ success: false, error: 'Audio requerido' });
    }
    if (audio.length > 6 * 1024 * 1024) {
      return res.status(400).json({ success: false, error: 'Audio demasiado largo' });
    }

    const text = await groqService.transcribe(audio, typeof mime === 'string' && mime ? mime : 'audio/webm');
    res.json({ success: true, text });
  } catch (error) {
    console.error('Error en /api/chat/transcribe:', error.message);
    res.status(500).json({ success: false, error: error.message || 'Error transcribiendo audio' });
  }
});

// Knowledge base endpoints
app.get('/api/knowledge/categories', async (req, res) => {
  try {
    const categories = await kbService.getAllCategories();
    res.json({ success: true, categories });
  } catch (error) {
    console.error('Error getting categories:', error);
    res.status(500).json({ success: false, error: 'Error obteniendo categorías' });
  }
});

app.get('/api/knowledge/category/:name', async (req, res) => {
  try {
    const items = await kbService.getByCategory(req.params.name);
    res.json({ success: true, items });
  } catch (error) {
    console.error('Error getting category items:', error);
    res.status(500).json({ success: false, error: 'Error obteniendo items' });
  }
});

app.post('/api/knowledge/search', async (req, res) => {
  try {
    const { query, limit = 10 } = req.body;
    if (!query) {
      return res.status(400).json({ success: false, error: 'Query requerido' });
    }
    const results = await kbService.search(query, limit);
    res.json({ success: true, results });
  } catch (error) {
    console.error('Error searching knowledge:', error);
    res.status(500).json({ success: false, error: 'Error en búsqueda' });
  }
});

// Listar toda la base de conocimiento (admin - para gestión)
app.get('/api/admin/knowledge', authMiddleware, async (req, res) => {
  try {
    const items = await kbService.getAllItems();
    res.json({ success: true, items });
  } catch (error) {
    console.error('Error listing knowledge:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Crear categoría (admin)
app.post('/api/admin/knowledge/categories', authMiddleware, async (req, res) => {
  try {
    const { name, description, icon } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, error: 'Nombre de categoría requerido' });
    }
    const category = await kbService.addCategory(name.trim(), description || '', icon || '📄');
    res.json({ success: true, category });
  } catch (error) {
    console.error('Error creating category:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

// Eliminar categoría (admin)
app.delete('/api/admin/knowledge/categories/:id', authMiddleware, async (req, res) => {
  try {
    await kbService.deleteCategory(parseInt(req.params.id));
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting category:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

// Admin endpoints para gestionar knowledge base (protegidos con auth)
app.post('/api/admin/knowledge', authMiddleware, async (req, res) => {
  try {
    const { category, title, content, keywords, priority } = req.body;
    if (!category || !title || !content) {
      return res.status(400).json({ success: false, error: 'Campos requeridos: category, title, content' });
    }
    const result = await kbService.addItem(category, title, content, keywords || '', priority || 0);
    res.json({ success: true, id: result.lastInsertRowid });
  } catch (error) {
    console.error('Error adding knowledge item:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.put('/api/admin/knowledge/:id', authMiddleware, async (req, res) => {
  try {
    const result = await kbService.updateItem(parseInt(req.params.id), req.body);
    res.json({ success: true, changes: result.changes });
  } catch (error) {
    console.error('Error updating knowledge item:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.delete('/api/admin/knowledge/:id', authMiddleware, async (req, res) => {
  try {
    const result = await kbService.deleteItem(parseInt(req.params.id));
    res.json({ success: true, changes: result.changes });
  } catch (error) {
    console.error('Error deleting knowledge item:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// ---- Project Manager (solo admin y Desarrollo) ----
const pmOnly = [authMiddleware, requireRole('admin', 'desarrollo')];

// Envía el correo de "proyecto finalizado" (aviso a Google) cuando una tarea "Dominio"
// llega a "Finalizado sin errores". Utiliza el email de notificación configurable
// del proyecto (notif_email); si no hay, usa el email general del proyecto.
async function sendProjectFinishedEmail(task) {
  const project = await pmService.getProject(task.project_id);
  const to = (project && (project.notif_email || project.email)) || '';
  if (!to) {
    console.warn('[email] Proyecto sin destinatario, correo no enviado.');
    return;
  }
  const token = await pmService.ensureShareToken(task.project_id);
  const shareLink = new URL(`${config.appUrl}/compartir.html?p=${encodeURIComponent(token)}`).toString();
  await emailService.sendProjectFinished({
    to,
    client: project.client,
    business: project.business,
    url: project.url,
    shareLink
  });
}

// Envía el correo de "proyecto finalizado" para redes sociales cuando la tarea
// "Dominio" llega a "Finalizado sin errores". Usa el email de notificación de
// redes (notif_email_fb) o el email general del proyecto. El enlace lleva a la
// página pública que pide los perfiles de Facebook e Instagram.
async function sendProjectFinishedFbEmail(task) {
  const project = await pmService.getProject(task.project_id);
  const to = (project && (project.notif_email_fb || project.email)) || '';
  if (!to) {
    console.warn('[email] Proyecto sin destinatario, correo no enviado.');
    return;
  }
  const token = await pmService.ensureShareTokenFb(task.project_id);
  const shareLink = new URL(`${config.appUrl}/compartir-redes.html?p=${encodeURIComponent(token)}`).toString();
  await emailService.sendProjectFinishedFb({
    to,
    client: project.client,
    business: project.business,
    url: project.url,
    shareLink
  });
}

// Avisa que el perfil de Google quedó vinculado con éxito, cuando la tarea
// "Compartir perfil de Google" llega a "Finalizado sin errores". Usa el mismo
// email de automatización (notif_email) o el general del proyecto.
async function sendProjectLinkedEmail(task) {
  const project = await pmService.getProject(task.project_id);
  const to = (project && (project.notif_email || project.email)) || '';
  if (!to) {
    console.warn('[email] Proyecto sin destinatario, correo no enviado.');
    return;
  }
  await emailService.sendProjectLinked({
    to,
    client: project.client,
    business: project.business,
    url: project.url,
    shareLink: `${config.appUrl}/compartir.html?p=done`
  });
}

// Avisa que las redes sociales (Facebook/Instagram) quedaron vinculadas, cuando
// la tarea "Compartir redes sociales (Facebook/Instagram)" llega a "Finalizado
// sin errores". Usa el email de automatización de redes (notif_email_fb).
async function sendProjectLinkedFbEmail(task) {
  const project = await pmService.getProject(task.project_id);
  const to = (project && (project.notif_email_fb || project.email)) || '';
  if (!to) {
    console.warn('[email] Proyecto sin destinatario, correo no enviado.');
    return;
  }
  await emailService.sendProjectLinkedFb({
    to,
    client: project.client,
    business: project.business,
    url: project.url,
    shareLink: `${config.appUrl}/compartir-redes.html?p=done`
  });
}

// Correo formal de entrega al cliente cuando la tarea ("Entrega y Revision", "One page", "Full web", etc.)
// llega a "Finalizado sin errores". El destinatario es el email del cliente
// (project.email y project.email2 — al cliente se le puede registrar un
// segundo email). Si no hay email de cliente, usa notif_email, wp_user (si es email) o las cuentas del equipo.
// Siempre incluye Cc a ADL y desarrollo.
async function sendProjectDeliveredEmail(task) {
  const project = await pmService.getProject(task.project_id);
  const to = [
    (project && project.email) || '',
    (project && project.email2) || ''
  ].filter(Boolean);
  if (to.length === 0 && project && (project.notif_email || project.notif_email_fb)) {
    to.push(project.notif_email || project.notif_email_fb);
  }
  if (to.length === 0 && project && project.wp_user && project.wp_user.includes('@')) {
    to.push(project.wp_user);
  }
  if (to.length === 0) {
    to.push(
      process.env.BREVO_HANDOVER_CC || 'adldigital00@gmail.com',
      process.env.BREVO_DEV_EMAIL || 'desarrollo.academiadelimpieza@gmail.com'
    );
  }
  await emailService.sendProjectDelivered({
    to,
    client: project.client,
    business: project.business,
    url: project.url,
    completionDate: task.completed_at || task.updated_at || new Date()
  });
}

// Genera un resumen breve y en tono profesional (inglés US) de cómo se resolvió
// un ticket, a partir de la información de la tarea (título, descripción,
// comentarios). Devuelve texto plano; si Groq falla usa un resumen genérico.
async function buildTicketSummary(taskDetail, project) {
  const task = taskDetail.task || {};
  const comments = (taskDetail.comments || [])
    .map(c => c.content).filter(Boolean).join('\n');
  try {
    const info = [
      `Cliente: ${project.client || ''}`,
      `Negocio: ${project.business || ''}`,
      `Ticket: ${task.title || ''}`,
      `Descripción: ${task.description || ''}`,
      comments ? `Historial / resolución: ${comments}` : ''
    ].filter(Boolean).join('\n');

    const prompt = `Eres el equipo de desarrollo web. Redacta un correo CORTO dirigido al cliente resumiendo su ticket y cómo se resolvió. Solo un resumen de 3 a 5 líneas, en inglés de EE.UU., tono profesional y amable, dirigido directamente al cliente. NO menciones nombres internos, áreas, ni precios. Contesta solo el cuerpo del correo sin saludo inicial ni firma.\n\nINFORMACIÓN DEL TICKET:\n${info}`;

    const response = await groqService.chat(prompt, '');
    const clean = String(response || '')
      .replace(/^```(\w+)?\s*/i, '').replace(/\s*```$/, '')
      .trim();
    if (clean.length > 10) return clean;
  } catch (err) {
    console.error('[ticket] no se generó resumen con IA:', err.message);
  }
  const desc = (task.description || '').trim();
  return desc
    ? `Your request was reviewed by our team and has been resolved. ${desc.replace(/\.$/, '')}.`
    : 'Your request was reviewed by our team and has been resolved.';
}

// Correo de resolución al cliente cuando una tarea llega a "Finalizado sin
// errores" con el check "enviar correo al cliente" activo, o cuyo título
// contiene "ticket". Va dirigido al cliente (a sus múltiples emails) y con
// copia a ADL / desarrollo / help.
async function sendTicketResolvedEmail(task) {
  const project = await pmService.getProject(task.project_id);
  const to = [
    (project && project.email) || '',
    (project && project.email2) || ''
  ].filter(Boolean);
  if (to.length === 0) {
    console.warn('[email] Proyecto sin email de cliente, correo de ticket no enviado.');
    return;
  }
  const detail = await pmService.getTaskDetail(task.id);
  const summary = await buildTicketSummary(detail, project);
  await emailService.sendTicketResolved({
    to,
    client: project.client,
    business: project.business,
    ticketTitle: task.title,
    summary,
    isTicket: String(task.title || '').toLowerCase().includes('ticket')
  });
}

// Notifica en la campanita a la persona asignada cuando recibe una tarea.
// Destinatario individual (target_user_id) para que solo la vea esa persona.
async function notifyTaskAssigned(task) {
  if (!task || !task.assigned_to) return;
  try {
    const project = await pmService.getProject(task.project_id);
    const projectName = project && (project.business || project.client)
      ? (project.business || project.client)
      : `Proyecto #${task.project_id}`;
    await notificationService.create({
      title: 'Nueva tarea asignada',
      message: `Se te asignó la tarea "${task.title}" del proyecto "${projectName}".\n<!-- task:${task.id},project:${task.project_id} -->`,
      targetUserId: task.assigned_to
    });
    console.log(`[notif] Tarea #${task.id} asignada -> user ${task.assigned_to}`);
  } catch (err) {
    console.error('[notif] no enviada:', err.message);
  }
}

// ---- Compatir enlace de perfil de Google (público, sin login) ----
// El botón del correo lleva a /compartir.html?p=<token> (página estática) que
// llama a estos endpoints públicos para obtener los datos y crear la tarea.

// Diagnóstico: envía un correo de prueba via Brevo (solo admin) para verificar
// la configuración del remitente/API key.
app.post('/api/pm/email-test', authMiddleware, requireRole('admin'), async (req, res) => {
  try {
    const to = (req.body && req.body.to) ? String(req.body.to).trim() : '';
    if (!to) return res.status(400).json({ success: false, error: 'Email destino requerido' });
    const result = await emailService.sendProjectFinished({
      to,
      client: 'Cliente de Prueba',
      business: 'Negocio de Prueba',
      url: 'https://ia-consulta.alejandro-c79.workers.dev',
      shareLink: `${config.appUrl}/compartir.html?p=test`
    });
    res.json({ success: true, result });
  } catch (error) {
    console.error('Error en email-test:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

// Diagnóstico: correo de prueba para redes sociales (Facebook/Instagram).
app.post('/api/pm/email-test-fb', authMiddleware, requireRole('admin'), async (req, res) => {
  try {
    const to = (req.body && req.body.to) ? String(req.body.to).trim() : '';
    if (!to) return res.status(400).json({ success: false, error: 'Email destino requerido' });
    const result = await emailService.sendProjectFinishedFb({
      to,
      client: 'Cliente de Prueba',
      business: 'Negocio de Prueba',
      url: 'https://ia-consulta.alejandro-c79.workers.dev',
      shareLink: `${config.appUrl}/compartir-redes.html?p=test`
    });
    res.json({ success: true, result });
  } catch (error) {
    console.error('Error en email-test-fb:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

// Diagnóstico: correo de resolución de ticket al cliente.
app.post('/api/pm/email-test-ticket', authMiddleware, requireRole('admin'), async (req, res) => {
  try {
    const to = (req.body && req.body.to) ? String(req.body.to).trim() : '';
    if (!to) return res.status(400).json({ success: false, error: 'Email destino requerido' });
    const summary = await buildTicketSummary({
      task: {
        title: 'Ticket #1021',
        description: 'El cliente reportó que el formulario de contacto de su sitio no enviaba los mensajes. El plugin fue actualizado y la configuración del correo quedó vinculada a su dominio.'
      },
      comments: []
    }, { client: 'Cliente de Prueba', business: 'Negocio de Prueba' });
    const result = await emailService.sendTicketResolved({
      to,
      client: 'Cliente de Prueba',
      ticketTitle: 'Ticket #1021',
      summary
    });
    res.json({ success: true, result, summary });
  } catch (error) {
    console.error('Error en email-test-ticket:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

// Diagnóstico: correo de prueba de vinculación de Google.
app.post('/api/pm/email-test-linked', authMiddleware, requireRole('admin'), async (req, res) => {
  try {
    const to = (req.body && req.body.to) ? String(req.body.to).trim() : '';
    if (!to) return res.status(400).json({ success: false, error: 'Email destino requerido' });
    const result = await emailService.sendProjectLinked({
      to,
      client: 'Cliente de Prueba',
      business: 'Negocio de Prueba',
      url: 'https://ia-consulta.alejandro-c79.workers.dev',
      shareLink: `${config.appUrl}/compartir.html?p=test`
    });
    res.json({ success: true, result });
  } catch (error) {
    console.error('Error en email-test-linked:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

// Diagnóstico: correo de prueba de vinculación de redes sociales.
app.post('/api/pm/email-test-linked-fb', authMiddleware, requireRole('admin'), async (req, res) => {
  try {
    const to = (req.body && req.body.to) ? String(req.body.to).trim() : '';
    if (!to) return res.status(400).json({ success: false, error: 'Email destino requerido' });
    const result = await emailService.sendProjectLinkedFb({
      to,
      client: 'Cliente de Prueba',
      business: 'Negocio de Prueba',
      url: 'https://ia-consulta.alejandro-c79.workers.dev',
      shareLink: `${config.appUrl}/compartir-redes.html?p=test`
    });
    res.json({ success: true, result });
  } catch (error) {
    console.error('Error en email-test-linked-fb:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

// Diagnóstico: correo de prueba de entrega formal al cliente.
app.post('/api/pm/email-test-delivery', authMiddleware, requireRole('admin'), async (req, res) => {
  try {
    const to = (req.body && req.body.to) ? String(req.body.to).trim() : '';
    if (!to) return res.status(400).json({ success: false, error: 'Email destino requerido' });
    const result = await emailService.sendProjectDelivered({
      to,
      client: 'Cliente de Prueba',
      business: 'Negocio de Prueba',
      url: 'https://ia-consulta.alejandro-c79.workers.dev'
    });
    res.json({ success: true, result });
  } catch (error) {
    console.error('Error en email-test-delivery:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

// Diagnóstico: correo de prueba de alerta de intento de acceso concurrente.
app.post('/api/pm/email-test-login-alert', authMiddleware, requireRole('admin'), async (req, res) => {
  try {
    const to = (req.body && req.body.to) ? String(req.body.to).trim() : 'alejandro23.academiadelimpieza@gmail.com';
    const result = await emailService.sendLoginAttemptAlert({
      to,
      user: {
        username: 'test.user',
        fullName: 'Usuario de Prueba',
        role: 'desarrollo'
      },
      cc: ['alejandro23.academiadelimpieza@gmail.com'],
      timestamp: new Date()
    });
    res.json({ success: true, result });
  } catch (error) {
    console.error('Error en email-test-login-alert:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

// Datos públicos (solo nombre del cliente/negocio) para mostrar en la página.
app.get('/api/share/project', async (req, res) => {
  try {
    const p = await pmService.findProjectByToken(req.query.p);
    if (!p) return res.status(404).json({ success: false, expired: true, error: 'El enlace ha expirado o ya fue utilizado.' });
    await pmService.ensureShareToken(p.id);
    res.json({ success: true, project: { id: p.id, client: p.client, business: p.business } });
  } catch (error) {
    console.error('Error en /api/share/project:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

// Crea la tarea de "compartir perfil de Google" en el proyecto correspondiente.
// Se asigna automáticamente al usuario Jessi.
app.post('/api/share/link', async (req, res) => {
  try {
    const { token, url, profileName } = req.body || {};
    if (!token || !url || !/^https?:\/\//i.test(url)) {
      return res.status(400).json({ success: false, error: 'Enlace de Google inválido' });
    }
    const p = await pmService.findProjectByToken(token);
    if (!p) return res.status(404).json({ success: false, expired: true, error: 'El enlace ha expirado o ya fue utilizado.' });

    const jessiId = await pmService.findUserByKeyword('jessi');
    const task = await pmService.addTask({
      project_id: p.id,
      title: 'Compartir perfil de Google',
      description: `Enlace del perfil de Google a compartir: ${url}${profileName ? `\nNegocio: ${profileName}` : ''}`,
      status: 'por_iniciar',
      priority: 'alta',
      assigned_to: jessiId || null
    }, 1);

    if (task && task.assigned_to) {
      await notifyTaskAssigned(task);
    }

    // El enlace es de un solo uso: invalidamos el token para que no pueda
    // reutilizarse después de compartir.
    await pmService.rotateShareToken(p.id);
    res.json({ success: true });
  } catch (error) {
    console.error('Error en /api/share/link:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

// Datos públicos de un proyecto para la página de compartir redes sociales
// (Facebook/Instagram). Token independiente del de Google (share_token_fb).
app.get('/api/share/fb-project', async (req, res) => {
  try {
    const p = await pmService.findProjectByFbToken(req.query.p);
    if (!p) return res.status(404).json({ success: false, expired: true, error: 'El enlace ha expirado o ya fue utilizado.' });
    await pmService.ensureShareTokenFb(p.id);
    res.json({ success: true, project: { id: p.id, client: p.client, business: p.business } });
  } catch (error) {
    console.error('Error en /api/share/fb-project:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

// Crea la tarea de "compartir redes sociales" (Facebook/Instagram) en el
// proyecto correspondiente. Valida las URLs y rota el token (un solo uso).
// Se asigna automáticamente al usuario Jessi.
app.post('/api/share/fb-link', async (req, res) => {
  try {
    const { token, fbUrl, igUrl, profileName } = req.body || {};
    if (!token || !fbUrl || !/^https?:\/\//i.test(fbUrl)) {
      return res.status(400).json({ success: false, error: 'Enlace de Facebook inválido' });
    }
    if (igUrl && !/^https?:\/\//i.test(igUrl)) {
      return res.status(400).json({ success: false, error: 'Enlace de Instagram inválido' });
    }
    const p = await pmService.findProjectByFbToken(token);
    if (!p) return res.status(404).json({ success: false, expired: true, error: 'El enlace ha expirado o ya fue utilizado.' });

    const jessiId = await pmService.findUserByKeyword('jessi');
    const task = await pmService.addTask({
      project_id: p.id,
      title: 'Compartir redes sociales (Facebook/Instagram)',
      description: `Enlace de Facebook: ${fbUrl}${igUrl ? `\nEnlace de Instagram: ${igUrl}` : ''}${profileName ? `\nNegocio: ${profileName}` : ''}`,
      status: 'por_iniciar',
      priority: 'alta',
      assigned_to: jessiId || null
    }, 1);

    if (task && task.assigned_to) {
      await notifyTaskAssigned(task);
    }

    await pmService.rotateShareTokenFb(p.id);
    res.json({ success: true });
  } catch (error) {
    console.error('Error en /api/share/fb-link:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

app.get('/api/pm/projects', pmOnly, async (req, res) => {
  try {
    const projects = await pmService.listProjects();
    res.json({ success: true, projects });
  } catch (error) {
    console.error('Error listing PM projects:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

// Tareas asignadas al usuario actual (desarrollo y admin)
app.get('/api/pm/my-tasks', pmOnly, async (req, res) => {
  try {
    const tasks = await pmService.listTasksForUser(req.user.id);
    res.json({ success: true, tasks });
  } catch (error) {
    console.error('Error listing user PM tasks:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

// Crear / editar proyectos: solo admin.
app.post('/api/pm/projects', authMiddleware, requireRole('admin'), async (req, res) => {
  try {
    const project = await pmService.addProject(req.body, req.user.id);
    res.json({ success: true, project });
  } catch (error) {
    console.error('Error creating PM project:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

app.put('/api/pm/projects/:id', authMiddleware, requireRole('admin'), async (req, res) => {
  try {
    const project = await pmService.updateProject(req.params.id, req.body);
    res.json({ success: true, project });
  } catch (error) {
    console.error('Error updating PM project:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

// Eliminar tareas/proyectos: solo admin.
app.delete('/api/pm/projects/:id', authMiddleware, requireRole('admin'), async (req, res) => {
  try {
    await pmService.deleteProject(req.params.id);
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting PM project:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

// Sincronización histórica 2026 (solo admin): inserta proyectos faltantes sin modificar existentes ni enviar correos.
app.post('/api/pm/import-2026', authMiddleware, requireRole('admin'), async (req, res) => {
  try {
    const dryRun = req.body?.dryRun !== false;
    const batchSize = Math.min(Math.max(parseInt(req.body?.batchSize) || 10, 1), 20);
    const items = await loadImport2026Projects();
    const result = await pmService.bulkImportProjects(items, req.user.id, { dryRun, batchSize });
    res.json({ success: true, ...result });
  } catch (error) {
    console.error('Error importing 2026 PM projects:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

// Tema estacional público (para login y cualquier rol)
app.get('/api/settings/theme', async (req, res) => {
  try {
    const settings = await pmService.getSettings();
    res.json({ success: true, christmas_skin: settings.christmas_skin !== false });
  } catch (error) {
    res.json({ success: true, christmas_skin: true });
  }
});

// Toggle global del skin navideño (solo admin)
app.put('/api/admin/settings/theme', authMiddleware, requireRole('admin'), async (req, res) => {
  try {
    const enabled = !!(req.body && req.body.christmas_skin);
    const settings = await pmService.saveSettings({ christmas_skin: enabled });
    res.json({ success: true, christmas_skin: settings.christmas_skin !== false });
  } catch (error) {
    console.error('Error saving theme settings:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

// Acceso SSO 1 clic a wp-admin (usa plugin ADL Bridge si está instalado, o fallback a formulario POST)
app.post('/api/pm/projects/:id/wp-sso', pmOnly, async (req, res) => {
  try {
    const project = await pmService.getProject(req.params.id);
    if (!project || !project.url) {
      return res.json({ success: true, mode: 'form_fallback' });
    }
    if (wpBridgeService.isConfigured()) {
      const status = await wpBridgeService.checkStatus(project.url, 3500);
      if (status.available) {
        const url = wpBridgeService.buildSsoUrl(project.url, project.wp_user || '');
        return res.json({ success: true, mode: 'sso', url });
      }
    }
    res.json({ success: true, mode: 'form_fallback' });
  } catch (error) {
    res.json({ success: true, mode: 'form_fallback' });
  }
});

// Control directo de Modo Mantenimiento en WordPress (Admin, Desarrollo, Billing)
app.post('/api/wp/maintenance', authMiddleware, requireRole(...MAINTENANCE_ALLOWED_ROLES), async (req, res) => {
  try {
    const body = req.body || {};
    let targetUrl = body.url ? String(body.url).trim() : '';
    if (!targetUrl && body.projectId) {
      const project = await pmService.getProject(body.projectId);
      targetUrl = (project && project.url) || '';
    }
    if (!targetUrl) {
      return res.status(400).json({ success: false, error: 'URL o projectId con URL requerida' });
    }
    if (body.action === 'status') {
      const st = await wpBridgeService.checkStatus(targetUrl, 6000);
      return res.json({ success: true, ...st });
    }
    const result = await wpBridgeService.setMaintenance(targetUrl, !!body.enabled, body.reason || '');
    res.status(result.ok ? 200 : 400).json({ success: result.ok, ...result });
  } catch (error) {
    console.error('Error en /api/wp/maintenance:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

app.get('/api/pm/settings', pmOnly, async (req, res) => {
  try {
    const settings = await pmService.getSettings();
    res.json({ success: true, settings });
  } catch (error) {
    console.error('Error getting PM settings:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

app.put('/api/pm/settings', authMiddleware, requireRole('admin'), async (req, res) => {
  try {
    const settings = await pmService.saveSettings(req.body || {});
    res.json({ success: true, settings });
  } catch (error) {
    console.error('Error saving PM settings:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

app.post('/api/pm/tasks', pmOnly, async (req, res) => {
  try {
    const taskData = { ...req.body };
    if (!taskData.assigned_to) {
      const norm = String(taskData.title || '').toLowerCase();
      if (norm.includes('google') || norm.includes('facebook') || norm.includes('redes')) {
        const jessiId = await pmService.findUserByKeyword('jessi');
        if (jessiId) taskData.assigned_to = jessiId;
      }
    }
    const task = await pmService.addTask(taskData, req.user.id);
    await notifyTaskAssigned(task);
    res.json({ success: true, task });
  } catch (error) {
    console.error('Error creating PM task:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

// Solo admin puede mover una tarea al estado finalizado_sin_errores.
app.put('/api/pm/tasks/:id', pmOnly, async (req, res) => {
  try {
    if (req.body.status === 'finalizado_sin_errores' && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Solo el admin puede mover a "Finalizado sin errores"' });
    }
    let prevAssigned = null;
    try {
      const prev = await pmService.getTask(req.params.id);
      prevAssigned = prev ? prev.assigned_to : null;
    } catch (e) { /* si falla, se intenta notificar igual */ }
    const task = await pmService.updateTask(req.params.id, req.body);
    // Automatizaciones por correo al alcanzar "Finalizado sin errores":
    // - "Dominio"              -> aviso a Google (compartir perfil) y
    //                             aviso de redes (compartir Facebook/Instagram)
    // - "Entrega y revision"   -> entrega formal del sitio ("Your Website Is Now Live!")
    // - "ticket..." o check en otras tareas -> correo de resolución al cliente
    // - "Compartir perfil de Google"                     -> vinculación exitosa (Google)
    // - "Compartir redes sociales (Facebook/Instagram)"  -> vinculación exitosa (redes)
    // Se espera el envío dentro del request para que no sea cancelado por
    // Cloudflare al terminar (los fetch asíncronos "sueltos" se pueden cortar).
    if (task.status === 'finalizado_sin_errores') {
      const title = String(task.title || '').toLowerCase();
      const norm = title.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
      const isDelivery = norm.includes('entregayrevision') ||
                         norm.includes('onepage') ||
                         norm.includes('fullweb') ||
                         /one\s*page/i.test(title) ||
                         /full\s*web/i.test(title);
      try {
        if (norm.includes('dominio')) {
          try {
            await sendProjectFinishedEmail(task);
          } catch (errGoogle) {
            console.error('[email] Error enviando Google notification email en Dominio:', errGoogle.message);
          }
          try {
            await sendProjectFinishedFbEmail(task);
          } catch (errFb) {
            console.error('[email] Error enviando Redes sociales email en Dominio:', errFb.message);
          }
        } else if (isDelivery) {
          await sendProjectDeliveredEmail(task);
        } else if (norm.includes('compartirperfil') && norm.includes('google')) {
          await sendProjectLinkedEmail(task);
        } else if (norm.includes('compartirredes') || (norm.includes('compartir') && norm.includes('redes'))) {
          await sendProjectLinkedFbEmail(task);
        } else if (norm.includes('ticket') || task.notify_client === true) {
          await sendTicketResolvedEmail(task);
        }
      } catch (err) {
        console.error('[email] no enviado:', err.message);
      }
    }
    if (task.assigned_to && task.assigned_to !== prevAssigned) {
      await notifyTaskAssigned(task);
    }
    res.json({ success: true, task });
  } catch (error) {
    console.error('Error updating PM task:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

app.delete('/api/pm/tasks/:id', authMiddleware, requireRole('admin'), async (req, res) => {
  try {
    await pmService.deleteTask(req.params.id);
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting PM task:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

// Detalle de tarea (descripcion completa, comentarios y adjuntos)
app.get('/api/pm/tasks/:id/detail', pmOnly, async (req, res) => {
  try {
    const detail = await pmService.getTaskDetail(req.params.id);
    res.json({ success: true, ...detail });
  } catch (error) {
    console.error('Error getting PM task detail:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

app.post('/api/pm/tasks/:id/comments', pmOnly, async (req, res) => {
  try {
    const authorName = req.user.full_name || req.user.username;
    const comment = await pmService.addComment(req.params.id, req.user.id, authorName, req.body.content);
    res.json({ success: true, comment });
  } catch (error) {
    console.error('Error adding PM comment:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

app.delete('/api/pm/comments/:id', authMiddleware, requireRole('admin'), async (req, res) => {
  try {
    await pmService.deleteComment(req.params.id);
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting PM comment:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

app.post('/api/pm/tasks/:id/attachments', pmOnly, async (req, res) => {
  try {
    const attachment = await pmService.addAttachment(req.params.id, req.body.data_url);
    res.json({ success: true, attachment });
  } catch (error) {
    console.error('Error adding PM attachment:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

app.delete('/api/pm/attachments/:id', authMiddleware, requireRole('admin'), async (req, res) => {
  try {
    await pmService.deleteAttachment(req.params.id);
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting PM attachment:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

// Servir archivos estáticos (frontend)
import { resolve } from 'node:path';
const publicPath = resolve('./public');
app.use(express.static(publicPath));

// SPA fallback - servir index.html para rutas no API
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) {
    return next();
  }
  res.sendFile(resolve(publicPath, 'index.html'));
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({ 
    success: false, 
    error: 'Error interno del servidor' 
  });
});

// Start server
app.listen(config.port, () => {
  console.log(`
╔═══════════════════════════════════════════════╗
║     🤖 IA Consulta Chat - Servidor           ║
╠═══════════════════════════════════════════════╣
║  Puerto: ${config.port}                               ║
║  Entorno: ${config.nodeEnv}                          ║
║  Groq: ${config.groq.apiKey ? '✅ Configurado' : '❌ No configurado'}                      ║
║  DB: ${config.supabase.url ? '✅ Supabase (PostgreSQL)' : '❌ Sin SUPABASE_URL'}                    ║
╚═══════════════════════════════════════════════╝
  `);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Cerrando servidor...');
  kbService.close();
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n🛑 Cerrando servidor...');
  kbService.close();
  process.exit(0);
});