/* ================================================================
   IA Consulta — Frontend (chat app)
   Desarrollado por: Ing. Alejandro Huerta — https://alejandrohr.com
   ================================================================ */

// Auth state
let authToken = localStorage.getItem('authToken') || null;
let currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');

// Roles del sistema
const ROLE_LABELS = {
    'admin': 'Admin',
    'call center': 'Call Center',
    'desarrollo': 'Desarrollo',
    'customer': 'Customer',
    'sales': 'Sales',
    'billing': 'Billing'
};

// DOM Elements
const authModal = document.getElementById('authModal');
const app = document.getElementById('app');
const loginFormElement = document.getElementById('loginFormElement');

const sidebarAvatar = document.getElementById('sidebarAvatar');
const settingsBtn = document.getElementById('settingsBtn');
const historyBtn = document.getElementById('historyBtn');
const newChatBtn = document.getElementById('newChatBtn');
const logoBtn = document.getElementById('logoBtn');
const topbarTitle = document.getElementById('topbarTitle');

// Notificaciones DOM
const bellWrap = document.getElementById('bellWrap');
const bellBtn = document.getElementById('bellBtn');
const bellBadge = document.getElementById('bellBadge');
const bellDropdown = document.getElementById('bellDropdown');
const bellList = document.getElementById('bellList');
const bellMarkAll = document.getElementById('bellMarkAll');
const bellEmpty = document.getElementById('bellEmpty');
const toastContainer = document.getElementById('toastContainer');
const notifEnabledToggle = document.getElementById('notifEnabledToggle');
const notifSoundToggle = document.getElementById('notifSoundToggle');

const greetingText = document.getElementById('greetingText');
const heroSection = document.getElementById('heroSection');
const chatSection = document.getElementById('chatSection');
const chatContainer = document.getElementById('chatContainer');
const messageInput = document.getElementById('messageInput');
const sendButton = document.getElementById('sendButton');
const chatInput = document.getElementById('chatInput');
const chatSendBtn = document.getElementById('chatSendBtn');
const chatMicBtn = document.getElementById('chatMicBtn');
const chatAttachments = document.getElementById('chatAttachments');
const chatStatus = document.getElementById('chatStatus');
const heroMicBtn = document.getElementById('heroMicBtn');
const heroAttachments = document.getElementById('heroAttachments');
const heroStatus = document.getElementById('heroStatus');
const actionBtns = document.querySelectorAll('.action-btn');

// Admin windows DOM
const adminPanel = document.getElementById('adminPanel');
const adminCloseBtn = document.getElementById('adminCloseBtn');
const createUserForm = document.getElementById('createUserForm');
const usersTableBody = document.getElementById('usersTableBody');
const createUserMsg = document.getElementById('createUserMsg');
const usersMsg = document.getElementById('usersMsg');

const editWindow = document.getElementById('editWindow');
const editUserForm = document.getElementById('editUserForm');
const editFullName = document.getElementById('editFullName');
const editEmail = document.getElementById('editEmail');
const editUserMsg = document.getElementById('editUserMsg');

// History DOM
const historyPanel = document.getElementById('historyPanel');
const historyCloseBtn = document.getElementById('historyCloseBtn');
const historyList = document.getElementById('historyList');
const historyMsg = document.getElementById('historyMsg');

// Profile DOM
const profilePanel = document.getElementById('profilePanel');
const profileAvatar = document.getElementById('profileAvatar');
const profileName = document.getElementById('profileName');
const profileUsername = document.getElementById('profileUsername');
const profileRole = document.getElementById('profileRole');
const profileMsg = document.getElementById('profileMsg');
const profileAvatarEdit = document.getElementById('profileAvatarEdit');
const avatarFileInput = document.getElementById('avatarFileInput');
const profileLogoutBtn = document.getElementById('profileLogoutBtn');

// Project Manager DOM
const pmBtn = document.getElementById('pmBtn');
const pmView = document.getElementById('pmView');
const pmGrid = document.getElementById('pmGrid');
const pmSearchInput = document.getElementById('pmSearchInput');
const pmAutomationsCard = document.getElementById('pmAutomationsCard');
const pmGeneralAutoCard = document.getElementById('pmGeneralAutoCard');
const pmGlobalNotifEmail = document.getElementById('pmGlobalNotifEmail');
const pmGlobalNotifEmailSave = document.getElementById('pmGlobalNotifEmailSave');
const pmGlobalNotifEmailStatus = document.getElementById('pmGlobalNotifEmailStatus');
const pmGlobalNotifEmailFb = document.getElementById('pmGlobalNotifEmailFb');
const pmGlobalNotifEmailFbSave = document.getElementById('pmGlobalNotifEmailFbSave');
const pmGlobalNotifEmailFbStatus = document.getElementById('pmGlobalNotifEmailFbStatus');
const pmFormNotifEmail = document.getElementById('pmFormNotifEmail');
const pmFormNotifEmailFb = document.getElementById('pmFormNotifEmailFb');
let pmGlobalSettings = { notif_email: '', notif_email_fb: '' };
const pmNotifEmail = document.getElementById('pmNotifEmail');
const pmNotifEmailSave = document.getElementById('pmNotifEmailSave');
const pmNotifEmailStatus = document.getElementById('pmNotifEmailStatus');
const pmNotifEmailFb = document.getElementById('pmNotifEmailFb');
const pmNotifEmailFbSave = document.getElementById('pmNotifEmailFbSave');
const pmNotifEmailFbStatus = document.getElementById('pmNotifEmailFbStatus');
const pmProjectsView = document.getElementById('pmProjectsView');
const pmDetailView = document.getElementById('pmDetailView');
const pmBackBtn = document.getElementById('pmBackBtn');
const pmMsg = document.getElementById('pmMsg');
const addProjectBtn = document.getElementById('addProjectBtn');
const pmFormWindow = document.getElementById('pmFormWindow');
const pmFormTitle = document.getElementById('pmFormTitle');
const pmForm = document.getElementById('pmForm');
const pmClient = document.getElementById('pmClient');
const pmBusiness = document.getElementById('pmBusiness');
const pmDescription = document.getElementById('pmDescription');
const pmEmail = document.getElementById('pmEmail');
const pmEmail2 = document.getElementById('pmEmail2');
const pmPhone = document.getElementById('pmPhone');
const pmServices = document.getElementById('pmServices');
const pmAreas = document.getElementById('pmAreas');
const pmUrl = document.getElementById('pmUrl');
const pmWpUser = document.getElementById('pmWpUser');
const pmWpPass = document.getElementById('pmWpPass');
const pmStatusSelect = document.getElementById('pmStatusSelect');
const pmFormMsg = document.getElementById('pmFormMsg');
const pmTaskWindow = document.getElementById('pmTaskWindow');
const pmTaskFormTitle = document.getElementById('pmTaskFormTitle');
const pmTaskProjectLabel = document.getElementById('pmTaskProjectLabel');
const pmTaskForm = document.getElementById('pmTaskForm');
const taskTitle = document.getElementById('taskTitle');
const taskDescription = document.getElementById('taskDescription');
const taskStatus = document.getElementById('taskStatus');
const taskPriority = document.getElementById('taskPriority');
const taskAssignee = document.getElementById('taskAssignee');
const taskDueDate = document.getElementById('taskDueDate');
const taskNotifyClient = document.getElementById('taskNotifyClient');
const pmTaskMsg = document.getElementById('pmTaskMsg');
const pmDetailName = document.getElementById('pmDetailName');
const pmDetailBusiness = document.getElementById('pmDetailBusiness');
const pmDetailStatus = document.getElementById('pmDetailStatus');
const pmDetailProgress = document.getElementById('pmDetailProgress');
const pmDetailProgressFill = document.getElementById('pmDetailProgressFill');
const pmDetailEfficiency = document.getElementById('pmDetailEfficiency');
const pmDetailTasks = document.getElementById('pmDetailTasks');
const pmDetailInfo = document.getElementById('pmDetailInfo');
const pmInfoFields = document.getElementById('pmInfoFields');
const pmWpFields = document.getElementById('pmWpFields');
const pmWpOpenBtn = document.getElementById('pmWpOpenBtn');
const pmPipeline = document.getElementById('pmPipeline');
const pmEditProjectBtn = document.getElementById('pmEditProjectBtn');
const pmDeleteProjectBtn = document.getElementById('pmDeleteProjectBtn');
const pmAddTaskBtn = document.getElementById('pmAddTaskBtn');
const pmDetailMsg = document.getElementById('pmDetailMsg');
const pmTaskDetailWindow = document.getElementById('pmTaskDetailWindow');
const taskDetailTitle = document.getElementById('taskDetailTitle');
const taskDetailEditBtn = document.getElementById('taskDetailEditBtn');
const taskDetailDeleteBtn = document.getElementById('taskDetailDeleteBtn');
const taskDetailMeta = document.getElementById('taskDetailMeta');
const taskDetailDescription = document.getElementById('taskDetailDescription');
const taskAttachments = document.getElementById('taskAttachments');
const taskComments = document.getElementById('taskComments');
const taskCommentInput = document.getElementById('taskCommentInput');
const taskCommentSendBtn = document.getElementById('taskCommentSendBtn');
const taskPendingImages = document.getElementById('taskPendingImages');
const taskDetailMsg = document.getElementById('taskDetailMsg');
const taskDetailStatusControl = document.getElementById('taskDetailStatusControl');

const pmMyTasksBtn = document.getElementById('pmMyTasksBtn');
const pmMyTasksCount = document.getElementById('pmMyTasksCount');
const pmMyTasksView = document.getElementById('pmMyTasksView');
const pmMyTasksCounter = document.getElementById('pmMyTasksCounter');
const pmMyTasksList = document.getElementById('pmMyTasksList');
const pmMyTasksMsg = document.getElementById('pmMyTasksMsg');

// Iconos SVG para el Project Manager (sin emojis)
const PM_SVG_ALERT = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`;
const PM_SVG_CALENDAR = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>`;
const PM_SVG_CLOCK = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>`;
const PM_SVG_BRIEFCASE = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>`;
const PM_SVG_MESSAGE = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>`;
const PM_SVG_MAIL = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>`;
const PM_SVG_CHECK_CIRCLE = `<svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>`;
const PM_SVG_SEND = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>`;
const PM_SVG_ARROW_RIGHT = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-1px;margin-left:2px;"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>`;

let conversationHistory = [];
let activeConvId = null;
let editingUserId = null;

// Adjuntos y dictado
let pendingImages = [];
let mediaRecorder = null;
let mediaStream = null;
let micChunks = [];
let micRecording = false;
let micTimer = null;

const HISTORY_KEY_PREFIX = 'ia_chat_history_';

function roleLabel(role) {
    return ROLE_LABELS[role] || role || '—';
}

// ---------------- Utils ----------------
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    let html = div.innerHTML.replace(/\n/g, '<br>');
    const urlRegex = /(https?:\/\/[^\s<]+)/g;
    html = html.replace(urlRegex, '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>');
    // Markdown basico: negritas e italicas (tras escapar HTML, es seguro).
    html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
               .replace(/\*([^*]+)\*/g, '<em>$1</em>');
    return html;
}

// Escapa texto plano (sin auto-link de URLs) y lo envuelve en un enlace seguro.
function safeUrlLink(url) {
    const div = document.createElement('div');
    div.textContent = url;
    const plain = div.innerHTML;
    return `<a href="${plain}" target="_blank" rel="noopener">${plain}</a>`;
}

// Escapa texto para usarlo dentro de un atributo HTML (value, data-*, etc.).
function escapeAttr(text) {
    const div = document.createElement('div');
    div.textContent = (text == null ? '' : String(text));
    return div.innerHTML.replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

// Copia texto al portapapeles (fallback para navegadores sin clipboard API).
async function copyToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return;
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
}

// Pequeño aviso temporal (toast) para confirmar acciones como copiar.
function showPmToast(msg, isError = false) {
    let el = document.getElementById('pmToast');
    if (!el) {
        el = document.createElement('div');
        el.id = 'pmToast';
        document.body.appendChild(el);
    }
    el.textContent = msg;
    el.className = 'pm-toast' + (isError ? ' error' : '');
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('show'), 1800);
}

function openOverlay(el) {
    el.classList.remove('hidden');
}

function closeOverlay(el) {
    el.classList.add('hidden');
}

function initials(user) {
    const name = (user.fullName || user.username || '?').trim();
    const parts = name.split(/\s+/);
    return ((parts[0][0] || '') + (parts[1] ? parts[1][0] : '')).toUpperCase();
}

// ---------------- Avatar del usuario (sincronizado con servidor) ----------------
const AVATARS_KEY = 'userAvatars';

function getAvatars() {
    try {
        return JSON.parse(localStorage.getItem(AVATARS_KEY) || '{}');
    } catch (e) {
        return {};
    }
}

function avatarFor(userId) {
    if (!userId) return null;
    if (currentUser && currentUser.id === userId && currentUser.avatar) return currentUser.avatar;
    return getAvatars()[userId] || null;
}

function saveAvatar(userId, dataUrl) {
    const map = getAvatars();
    if (dataUrl) {
        map[userId] = dataUrl;
    } else {
        delete map[userId];
    }
    localStorage.setItem(AVATARS_KEY, JSON.stringify(map));
}

// Sincroniza todos los avatares desde el servidor para que se muestren en cualquier navegador
async function syncAvatarsFromServer() {
    if (!authToken) return;
    try {
        const data = await apiRequest('/api/auth/avatars');
        if (data && data.avatars) {
            const map = getAvatars();
            Object.assign(map, data.avatars);
            localStorage.setItem(AVATARS_KEY, JSON.stringify(map));
            if (currentUser && data.avatars[currentUser.id]) {
                currentUser.avatar = data.avatars[currentUser.id];
                localStorage.setItem('currentUser', JSON.stringify(currentUser));
            }
            renderSidebarAvatar();
            renderProfileAvatar();
        }
    } catch (e) {
        // Silencioso
    }
}

function setChatBrandTitle() {
    topbarTitle.innerHTML =
        '<span class="tt-brand">iA Assistant</span>' +
        '<span class="tt-version">Ant 2.0</span>';
}

function renderSidebarAvatar() {
    sidebarAvatar.innerHTML = '';
    sidebarAvatar.textContent = '';
    if (!currentUser) return;
    const av = avatarFor(currentUser.id);
    if (av) {
        const img = document.createElement('img');
        img.src = av;
        img.alt = 'Avatar';
        img.draggable = false;
        sidebarAvatar.appendChild(img);
    } else {
        sidebarAvatar.textContent = initials(currentUser);
    }
}

// ---------------- Adjuntar imágenes ----------------
function blobToBase64(blob) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result).split(',')[1] || '');
        reader.onerror = reject;
        reader.readAsDataURL(blob);
    });
}

function resizeImage(file, maxDim = 1400, quality = 0.82) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        const url = URL.createObjectURL(file);
        img.onload = () => {
            const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
            const w = Math.round(img.width * scale);
            const h = Math.round(img.height * scale);
            const canvas = document.createElement('canvas');
            canvas.width = w;
            canvas.height = h;
            canvas.getContext('2d').drawImage(img, 0, 0, w, h);
            URL.revokeObjectURL(url);
            resolve(canvas.toDataURL('image/jpeg', quality));
        };
        img.onerror = (e) => { URL.revokeObjectURL(url); reject(e); };
        img.src = url;
    });
}

function renderAttachment() {
    [chatAttachments, heroAttachments].forEach(container => {
        container.innerHTML = '';
        if (!pendingImages.length) {
            container.classList.add('hidden');
            return;
        }
        pendingImages.forEach((img, i) => {
            const el = document.createElement('div');
            el.className = 'chat-attachment';
            el.innerHTML = `<img src="${img}" alt="Adjunto"><button class="att-remove" data-idx="${i}" title="Quitar imagen">&times;</button>`;
            container.appendChild(el);
        });
        container.querySelectorAll('.att-remove').forEach(b => {
            b.addEventListener('click', () => {
                pendingImages.splice(parseInt(b.dataset.idx), 1);
                renderAttachment();
            });
        });
        container.classList.remove('hidden');
    });
}

function addChatPendingImages(files) {
    const imgs = Array.from(files || []).filter(f => f && f.type && f.type.startsWith('image/'));
    if (!imgs.length) return;
    let added = 0;
    const available = 4 - pendingImages.length;
    imgs.slice(0, available).forEach(file => {
        resizeImage(file).then(dataUrl => {
            pendingImages.push(dataUrl);
            renderAttachment();
        });
    });
}

function bindChatImageDrop(input) {
    input.addEventListener('paste', (e) => {
        const items = e.clipboardData && e.clipboardData.items;
        if (!items) return;
        const files = [];
        for (const item of items) {
            if (item.type && item.type.startsWith('image/')) {
                const f = item.getAsFile();
                if (f) files.push(f);
            }
        }
        if (files.length) {
            e.preventDefault();
            addChatPendingImages(files);
        }
    });
    input.addEventListener('dragover', (e) => {
        if (e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files')) {
            e.preventDefault();
            input.closest('.input-container, .chat-input-container').classList.add('drag-over');
        }
    });
    input.addEventListener('dragleave', (e) => {
        input.closest('.input-container, .chat-input-container').classList.remove('drag-over');
    });
    input.addEventListener('drop', (e) => {
        e.preventDefault();
        input.closest('.input-container, .chat-input-container').classList.remove('drag-over');
        addChatPendingImages(e.dataTransfer && e.dataTransfer.files);
    });
}
bindChatImageDrop(messageInput);
bindChatImageDrop(chatInput);

function setChatStatus(msg, isRec = false) {
    [chatStatus, heroStatus].forEach(el => {
        if (el) {
            el.textContent = msg || '';
            el.classList.toggle('rec', !!isRec);
        }
    });
}

// ---------------- Dictado por voz ----------------
function activeInput() {
    return heroSection.classList.contains('hidden') ? chatInput : messageInput;
}

function setMicButtons(rec) {
    [chatMicBtn, heroMicBtn].forEach(btn => {
        if (btn) {
            btn.classList.toggle('rec', rec);
            btn.title = rec ? 'Detener dictado' : 'Dictar por voz';
        }
    });
}

async function toggleMic() {
    if (micRecording) { stopMic(); return; }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setChatStatus('Tu navegador no soporta dictado por voz');
        return;
    }
    try {
        mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (e) {
        setChatStatus('No hay micrófono o falta permiso');
        return;
    }
    micChunks = [];
    mediaRecorder = new MediaRecorder(mediaStream);
    mediaRecorder.ondataavailable = (e) => { if (e.data && e.data.size) micChunks.push(e.data); };
    mediaRecorder.onstop = handleMicStop;
    mediaRecorder.start();
    micRecording = true;
    setMicButtons(true);
    activeInput().placeholder = 'Escuchando...';
    setChatStatus('Grabando...', true);
    micTimer = setTimeout(() => { if (micRecording) stopMic(); }, 60000);
}

function stopMic() {
    if (!mediaRecorder || mediaRecorder.state === 'inactive') return;
    clearTimeout(micTimer);
    try { mediaRecorder.stop(); } catch (e) {}
}

function handleMicStop() {
    const tracks = mediaStream ? mediaStream.getTracks() : [];
    tracks.forEach(t => t.stop());
    mediaStream = null;
    micRecording = false;
    setMicButtons(false);
    chatInput.placeholder = 'Escribe tu mensaje...';
    messageInput.placeholder = 'Pregúntame sobre cambios, mantenimiento, tiempos, productos...';

    const mime = (mediaRecorder && mediaRecorder.mimeType) || 'audio/webm';
    const blob = new Blob(micChunks, { type: mime });
    mediaRecorder = null;
    if (micChunks.length === 0 || blob.size < 100) {
        setChatStatus('Audio demasiado corto, intenta de nuevo');
        return;
    }
    transcribeAudio(blob);
}

async function transcribeAudio(blob) {
    let b64;
    try { b64 = await blobToBase64(blob); }
    catch (e) { setChatStatus('Error leyendo el audio'); return; }

    setChatStatus('Transcribiendo...');
    [chatMicBtn, heroMicBtn].forEach(btn => { if (btn) btn.disabled = true; });
    try {
        const data = await apiRequest('/api/chat/transcribe', {
            method: 'POST',
            body: JSON.stringify({ audio: b64, mime: blob.type })
        });
        if (data.success && data.text) {
            activeInput().value = data.text;
            activeInput().focus();
            setChatStatus('');
        } else {
            setChatStatus(data.error || 'No se pudo transcribir el audio');
        }
    } catch (e) {
        setChatStatus('Error al transcribir: ' + e.message);
    } finally {
        [chatMicBtn, heroMicBtn].forEach(btn => { if (btn) btn.disabled = false; });
    }
}

function formatDate(iso) {
    const d = new Date(iso);
    return d.toLocaleDateString('es', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
}

// ---------------- Auth ----------------
function setAuth(token, user) {
    authToken = token;
    currentUser = user;
    localStorage.setItem('authToken', token);
    localStorage.setItem('currentUser', JSON.stringify(user));
    if (user && user.avatar) {
        saveAvatar(user.id, user.avatar);
    }
    updateUIForAuth();
    syncAvatarsFromServer();
}

function clearAuth() {
    authToken = null;
    currentUser = null;
    localStorage.removeItem('authToken');
    localStorage.removeItem('currentUser');
    closeOverlay(adminPanel);
    closeOverlay(editWindow);
    closeOverlay(profilePanel);
    closeOverlay(historyPanel);
    updateUIForAuth();
}

function updateUIForAuth() {
    if (currentUser) {
        authModal.classList.add('hidden');
        app.classList.remove('hidden');
        setChatBrandTitle();
        greetingText.textContent = `¡Hola, ${currentUser.fullName || currentUser.username}! ¿En qué te ayudo hoy?`;
        settingsBtn.classList.remove('hidden');
        pmBtn.classList.toggle('hidden', !canUsePM());
        renderSidebarAvatar();
        sidebarAvatar.title = 'Mi perfil';
        startNotifications();
    } else {
        authModal.classList.remove('hidden');
        app.classList.add('hidden');
        settingsBtn.classList.add('hidden');
        pmBtn.classList.add('hidden');
        stopNotifications();
    }
}

async function apiRequest(endpoint, options = {}) {
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };

    if (authToken) {
        headers['Authorization'] = `Bearer ${authToken}`;
    }

    const response = await fetch(endpoint, {
        ...options,
        headers
    });

    const raw = await response.text();
    let data = null;
    try {
        data = JSON.parse(raw) || null;
    } catch (e) {
        data = null;
    }

    if (response.status === 401) {
        if (endpoint !== '/api/auth/login' && authToken) {
            clearAuth();
            throw new Error('Sesión expirada');
        }
        throw new Error((data && data.error) || (response.statusText || 'No autorizado'));
    }

    if (!response.ok) {
        throw new Error((data && data.error) || `Error del servidor (HTTP ${response.status})`);
    }

    if (data === null && raw.trim() === '') {
        throw new Error('Respuesta vacía del servidor');
    }

    return data;
}

// Auth form handlers
const loginErrorMsg = document.getElementById('loginErrorMsg');

loginFormElement.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value;

    if (loginErrorMsg) {
        loginErrorMsg.textContent = '';
        loginErrorMsg.classList.add('hidden');
    }

    try {
        const data = await apiRequest('/api/auth/login', {
            method: 'POST',
            body: JSON.stringify({ username, password })
        });

        if (data.success) {
            setAuth(data.token, data.user);
            showHero();
            loginFormElement.reset();
            if (loginErrorMsg) loginErrorMsg.classList.add('hidden');
        } else {
            const msg = data.error || 'Error al iniciar sesión';
            if (loginErrorMsg) {
                loginErrorMsg.textContent = msg;
                loginErrorMsg.classList.remove('hidden');
            } else {
                alert(msg);
            }
        }
    } catch (error) {
        const msg = error.message || 'Error al iniciar sesión';
        if (loginErrorMsg) {
            loginErrorMsg.textContent = msg;
            loginErrorMsg.classList.remove('hidden');
        } else {
            alert(msg);
        }
    }
});

['loginUsername', 'loginPassword'].forEach(id => {
    const input = document.getElementById(id);
    if (input) {
        input.addEventListener('input', () => {
            if (loginErrorMsg) loginErrorMsg.classList.add('hidden');
        });
    }
});

sidebarAvatar.addEventListener('click', openProfile);

// ---------------- Mi perfil ----------------
function openProfile() {
    if (!currentUser) return;
    renderProfileAvatar();
    profileName.textContent = currentUser.fullName || '—';
    profileUsername.textContent = '@' + currentUser.username;
    profileRole.textContent = ROLE_LABELS[currentUser.role] || currentUser.role;
    profileMsg.textContent = '';
    profileMsg.classList.remove('error', 'success');
    openOverlay(profilePanel);
}

function renderProfileAvatar() {
    profileAvatar.innerHTML = '';
    const av = avatarFor(currentUser.id);
    if (av) {
        const img = document.createElement('img');
        img.src = av;
        img.alt = 'Avatar';
        profileAvatar.appendChild(img);
    } else {
        profileAvatar.textContent = initials(currentUser);
    }
}

document.querySelectorAll('[data-close="profilePanel"]').forEach(btn => {
    btn.addEventListener('click', () => closeOverlay(profilePanel));
});

profilePanel.addEventListener('click', (e) => {
    if (e.target === profilePanel) closeOverlay(profilePanel);
});

profileAvatarEdit.addEventListener('click', () => avatarFileInput.click());

avatarFileInput.addEventListener('change', async () => {
    const file = avatarFileInput.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
        profileMsg.textContent = 'Selecciona un archivo de imagen.';
        profileMsg.className = 'admin-msg error';
        return;
    }
    try {
        profileMsg.textContent = 'Guardando foto de perfil...';
        profileMsg.className = 'admin-msg';
        const dataUrl = await resizeImage(file, 200, 0.85);

        // Guardar en el servidor para que esté disponible en cualquier dispositivo/navegador
        await apiRequest('/api/auth/avatar', {
            method: 'PUT',
            body: JSON.stringify({ avatar: dataUrl })
        });

        saveAvatar(currentUser.id, dataUrl);
        currentUser.avatar = dataUrl;
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        renderProfileAvatar();
        renderSidebarAvatar();
        profileMsg.textContent = 'Foto de perfil actualizada correctamente.';
        profileMsg.className = 'admin-msg success';
    } catch (err) {
        profileMsg.textContent = err.message || 'No se pudo procesar la imagen.';
        profileMsg.className = 'admin-msg error';
    } finally {
        avatarFileInput.value = '';
    }
});

profileLogoutBtn.addEventListener('click', async () => {
    try {
        await apiRequest('/api/auth/logout', { method: 'POST' });
    } catch (e) {}
    clearAuth();
});

// ---------------- Tooltips personalizados (estilo, no los del navegador) ----------------
const tooltipEl = document.createElement('div');
tooltipEl.id = 'customTooltip';
tooltipEl.setAttribute('role', 'tooltip');
document.body.appendChild(tooltipEl);

let tipTarget = null;
let tipTimer = null;

function positionTooltip(el) {
    const rect = el.getBoundingClientRect();
    tooltipEl.style.visibility = 'hidden';
    tooltipEl.classList.add('visible');
    const tr = tooltipEl.getBoundingClientRect();
    let left = rect.left + rect.width / 2 - tr.width / 2;
    let top = rect.top - tr.height - 9;
    let below = false;
    if (top < 10) {
        top = rect.bottom + 9;
        below = true;
    }
    left = Math.max(8, Math.min(left, window.innerWidth - tr.width - 8));
    tooltipEl.classList.toggle('below', below);
    tooltipEl.style.left = left + 'px';
    tooltipEl.style.top = top + 'px';
    tooltipEl.style.visibility = 'visible';
}

function hideTooltip() {
    clearTimeout(tipTimer);
    tipTarget = null;
    tooltipEl.classList.remove('visible');
}

document.addEventListener('mouseover', (e) => {
    if (!(e.target instanceof Element)) return;
    const el = e.target.closest('[title]');
    if (!el || el.getAttribute('title') === '') return;
    if (tipTarget === el) return;
    hideTooltip();
    tipTarget = el;
    const content = el.getAttribute('title');
    el.setAttribute('data-tip-orig', content);
    el.setAttribute('title', '');
    tipTimer = setTimeout(() => {
        tooltipEl.textContent = content;
        positionTooltip(el);
    }, 450);
});

document.addEventListener('mouseout', (e) => {
    if (!(e.target instanceof Element)) return;
    if (tipTarget && (e.target === tipTarget || tipTarget.contains(e.target))) {
        const restore = tipTarget.getAttribute('data-tip-orig');
        if (restore !== null) tipTarget.setAttribute('title', restore);
        hideTooltip();
    }
});

logoBtn.addEventListener('click', showHero);

// ---------------- Project Manager (solo admin y Desarrollo) ----------------
const PM_STATUS_LABEL = { pendiente: 'Pendiente', en_progreso: 'En progreso', completado: 'Completado' };
const PM_PRIORITY_LABEL = { baja: 'Baja', media: 'Media', alta: 'Alta' };
const PM_STAGE_LABEL = {
    por_iniciar: 'Por iniciar',
    en_progreso: 'En progreso',
    en_revision: 'En revisión',
    finalizado_sin_errores: 'Finalizado sin errores',
    por_corregir: 'Por corregir'
};
const PM_STAGES = ['por_iniciar', 'en_progreso', 'en_revision', 'finalizado_sin_errores', 'por_corregir'];

// Progreso visual de cada tarea según su etapa en el pipeline.
// Pronóstico de avance por columna; "por corregir" es un retorno (no avance lineal).
const PM_STAGE_PROGRESS = {
    por_iniciar: 0,
    en_progreso: 40,
    en_revision: 70,
    finalizado_sin_errores: 100,
    por_corregir: 45
};

let pmProjects = [];
let pmSearch = '';
let editingProjectId = null;
let editingTaskId = null;
let taskProjectId = null;

const PM_ICON_PENCIL = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path></svg>';
const PM_ICON_TRASH = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>';
const PM_ICON_COPY = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>';
const PM_ICON_EYE = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>';
const PM_ICON_EYE_OFF = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>';

function isAdmin() {
    return currentUser && currentUser.role === 'admin';
}

function canUsePM() {
    return currentUser && (currentUser.role === 'admin' || currentUser.role === 'desarrollo');
}

function fmtDate(iso) {
    if (!iso) return '';
    const d = new Date(String(iso).slice(0, 10) + 'T12:00:00');
    return d.toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' });
}

function uidColor(id) {
    let h = 0;
    const s = String(id);
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360;
    return h;
}

function pmPeopleAvatar(userId, name, size) {
    const sizeClass = size === 'sm' ? ' pm-avatar-sm' : '';
    const av = avatarFor(userId);
    const n = name || '?';
    const parts = String(n).split(/\s+/);
    const ini = ((parts[0][0] || '') + (parts[1] ? parts[1][0] : '')).toUpperCase();
    if (av) return `<span class="pm-avatar${sizeClass}" title="${escapeHtml(n)}"><img src="${av}" alt=""></span>`;
    return `<span class="pm-avatar${sizeClass} pm-avatar-ini" style="background:hsl(${uidColor(userId)} 65% 45%)" title="${escapeHtml(n)}">${escapeHtml(ini)}</span>`;
}

function pmProjectCard(p) {
    const eff = p.efficiency ? `<span class="pm-eff pm-eff-${p.efficiency_raw >= 75 ? 'good' : p.efficiency_raw >= 50 ? 'mid' : 'bad'}">Eficiencia ${escapeHtml(p.efficiency)}</span>` : '<span class="pm-eff pm-eff-na">Sin datos</span>';
    return `
        <div class="pm-card" data-action="pm-open" data-id="${p.id}" role="button" tabindex="0">
            <div class="pm-card-head">
                <div>
                    <div class="pm-card-title">${escapeHtml(p.client)}</div>
                    ${p.business ? `<div class="pm-card-business">${escapeHtml(p.business)}</div>` : ''}
                </div>
                <div class="pm-project-actions">
                    <button class="pm-btn-icon pm-admin-only hidden" data-action="pm-edit" data-id="${p.id}" title="Editar proyecto">${PM_ICON_PENCIL}</button>
                    <button class="pm-btn-icon danger pm-admin-only hidden" data-action="pm-delete" data-id="${p.id}" title="Eliminar proyecto">${PM_ICON_TRASH}</button>
                </div>
            </div>
            <div class="pm-card-stats">
                <span class="pm-status pm-status-${p.status}">${escapeHtml(PM_STATUS_LABEL[p.status] || p.status)}</span>
                <span class="pm-card-progress">
                    <span class="pm-progress-bar"><span class="pm-progress-fill" style="width:${p.progress}%"></span></span>
                    <span class="pm-progress-num">${p.progress}%</span>
                </span>
                ${eff}
            </div>
            <div class="pm-card-extra">${p.task_count || 0} tareas</div>
        </div>`;
}

function renderPMProjects() {
    document.querySelectorAll('.pm-admin-only').forEach(el => el.classList.toggle('hidden', !isAdmin()));
    if (pmProjects.length === 0) {
        pmGrid.innerHTML = '<p class="pm-tasks-empty">No hay proyectos todavía. Crea el primero con "+ Proyecto".</p>';
        return;
    }
    const q = pmSearch.trim().toLowerCase();
    const filtered = q ? pmProjects.filter(p =>
        (p.client || '').toLowerCase().includes(q) ||
        (p.business || '').toLowerCase().includes(q)
    ) : pmProjects;
    if (filtered.length === 0) {
        pmGrid.innerHTML = `<p class="pm-tasks-empty">Sin resultados para "${escapeHtml(pmSearch.trim())}".</p>`;
        return;
    }
    pmGrid.innerHTML = filtered.map(pmProjectCard).join('');
}

if (pmSearchInput) {
    pmSearchInput.addEventListener('input', () => {
        pmSearch = pmSearchInput.value;
        renderPMProjects();
    });
}

async function loadPMSettings() {
    if (!canUsePM()) return;
    try {
        const data = await apiRequest('/api/pm/settings');
        if (data && data.settings) {
            pmGlobalSettings = data.settings;
            if (pmGlobalNotifEmail) pmGlobalNotifEmail.value = pmGlobalSettings.notif_email || '';
            if (pmGlobalNotifEmailFb) pmGlobalNotifEmailFb.value = pmGlobalSettings.notif_email_fb || '';
        }
    } catch (e) {
        console.warn('Error cargando configuración global de PM:', e.message);
    }
}

async function loadPMProjects() {
    pmMsg.textContent = '';
    pmGrid.innerHTML = '<p class="pm-tasks-empty">Cargando proyectos...</p>';
    try {
        const data = await apiRequest('/api/pm/projects');
        pmProjects = data.projects || [];
        renderPMProjects();
        loadMyTasks();
        loadPMSettings();
        document.querySelectorAll('.pm-admin-only').forEach(el => el.classList.toggle('hidden', !isAdmin()));
        if (pmDetailView.classList.contains('active')) {
            const cur = pmProjects.find(p => p.id === openProjectId);
            if (cur) renderProjectDetail(cur); else closeProjectDetail();
        }
    } catch (e) {
        pmGrid.innerHTML = '';
        pmMsg.textContent = e.message;
    }
}

let pmPollTimer = null;

function startPMPolling() {
    if (pmPollTimer) return;
    pmPollTimer = setInterval(async () => {
        if (!pmView.classList.contains('active')) {
            stopPMPolling();
            return;
        }
        try {
            const data = await apiRequest('/api/pm/projects');
            const fresh = data.projects || [];
            const changed = JSON.stringify(fresh) !== JSON.stringify(pmProjects);
            if (changed) {
                pmProjects = fresh;
                renderPMProjects();
                if (pmDetailView.classList.contains('active')) {
                    const cur = pmProjects.find(p => p.id === openProjectId);
                    if (cur) renderProjectDetail(cur); else closeProjectDetail();
                }
            }
        } catch (e) {
            // Silencioso; se reintentará en el siguiente ciclo
        }
    }, 5000);
}

function stopPMPolling() {
    if (pmPollTimer) {
        clearInterval(pmPollTimer);
        pmPollTimer = null;
    }
}

function openPM() {
    if (!canUsePM()) return;
    chatView.classList.remove('active');
    pmView.classList.add('active');
    closeMyTasksView();
    closeProjectDetail();
    loadPMProjects();
    startPMPolling();
}

function openProjectForm(projectId) {
    if (!isAdmin()) { pmMsg.textContent = 'Solo el admin puede crear o editar proyectos.'; return; }
    editingProjectId = projectId;
    const p = projectId ? pmProjects.find(x => x.id === projectId) : null;
    pmFormTitle.textContent = p ? 'Editar proyecto' : 'Nuevo proyecto';
    pmClient.value = p ? p.client : '';
    pmBusiness.value = p ? (p.business || '') : '';
    pmDescription.value = p ? (p.description || '') : '';
    pmEmail.value = p ? (p.email || '') : '';
    pmEmail2.value = p ? (p.email2 || '') : '';
    pmPhone.value = p ? (p.phone || '') : '';
    pmServices.value = p ? (p.services || '') : '';
    pmAreas.value = p ? (p.areas || '') : '';
    pmUrl.value = p ? (p.url || '') : '';
    pmWpUser.value = p ? (p.wp_user || '') : '';
    pmWpPass.value = p ? (p.wp_pass || '') : '';
    if (pmFormNotifEmail) pmFormNotifEmail.value = p ? (p.notif_email || '') : (pmGlobalSettings.notif_email || '');
    if (pmFormNotifEmailFb) pmFormNotifEmailFb.value = p ? (p.notif_email_fb || '') : (pmGlobalSettings.notif_email_fb || '');
    pmStatusSelect.value = p ? (p.status || 'pendiente') : 'pendiente';
    pmFormMsg.textContent = '';
    openOverlay(pmFormWindow);
    pmClient.focus();
}

function openTaskForm(projectId, taskId) {
    editingTaskId = taskId;
    taskProjectId = projectId;
    let task = null;
    let project = null;
    if (taskId) {
        task = pmProjects.flatMap(p => p.tasks || []).find(t => t.id === taskId);
        project = pmProjects.find(p => (p.tasks || []).some(t => t.id === taskId)) || null;
        taskProjectId = project ? project.id : null;
    } else {
        project = pmProjects.find(p => p.id === projectId) || null;
    }
    if (!project) { pmMsg.textContent = 'Selecciona un proyecto primero.'; return; }
    pmTaskFormTitle.textContent = task ? 'Editar tarea' : 'Nueva tarea';
    pmTaskProjectLabel.textContent = `Proyecto: ${project.client}`;
    taskTitle.value = task ? task.title : '';
    taskDescription.value = task ? (task.description || '') : '';
    taskStatus.value = task ? (task.status || 'por_iniciar') : 'por_iniciar';
    taskPriority.value = task ? (task.priority || 'media') : 'media';
    taskAssignee.value = task && task.assigned_to ? String(task.assigned_to) : '';
    taskDueDate.value = task && task.due_date ? String(task.due_date).slice(0, 10) : '';
    taskNotifyClient.checked = task ? !!task.notify_client : false;
    fillUsersSelect();
    pmTaskMsg.textContent = '';
    openOverlay(pmTaskWindow);
    taskTitle.focus();
}

async function fillUsersSelect() {
    if (taskAssignee.options.length > 1) return;
    try {
        const data = await apiRequest('/api/auth/admin/users');
        const users = data.users || [];
        const frag = document.createDocumentFragment();
        for (const u of users) {
            const opt = new Option(u.full_name || u.username, u.id);
            frag.appendChild(opt);
        }
        taskAssignee.appendChild(frag);
    } catch (e) { /* sin lista de usuarios */ }
}

pmBtn.addEventListener('click', openPM);

addProjectBtn.addEventListener('click', () => openProjectForm(null));
pmBackBtn.addEventListener('click', () => {
    if (pmMyTasksView && !pmMyTasksView.classList.contains('hidden')) {
        closeMyTasksView();
        return;
    }
    closeProjectDetail();
});
pmEditProjectBtn.addEventListener('click', () => openProjectForm(openProjectId));
pmAddTaskBtn.addEventListener('click', () => openTaskForm(openProjectId, null));
pmDeleteProjectBtn.addEventListener('click', async () => {
    if (!confirm('¿Eliminar este proyecto y todas sus tareas?')) return;
    try {
        await apiRequest(`/api/pm/projects/${openProjectId}`, { method: 'DELETE' });
        closeProjectDetail();
        await loadPMProjects();
    } catch (err) {
        pmDetailMsg.textContent = err.message;
    }
});

document.querySelectorAll('[data-close="pmFormWindow"]').forEach(btn =>
    btn.addEventListener('click', () => closeOverlay(pmFormWindow))
);

document.querySelectorAll('[data-close="pmTaskWindow"]').forEach(btn =>
    btn.addEventListener('click', () => closeOverlay(pmTaskWindow))
);

document.querySelectorAll('[data-close="pmTaskDetailWindow"]').forEach(btn =>
    btn.addEventListener('click', () => {
        closeOverlay(pmTaskDetailWindow);
        loadMyTasks();
    })
);

// Cerrar overlays al hacer clic en el fondo oscuro
[pmFormWindow, pmTaskWindow, pmTaskDetailWindow].forEach(win => {
    if (!win) return;
    win.addEventListener('click', (e) => {
        if (e.target === win) {
            closeOverlay(win);
            if (win === pmTaskDetailWindow) loadMyTasks();
        }
    });
});

// Listener global de respaldo para cualquier botón con [data-close]
document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-close]');
    if (!btn || !btn.dataset.close) return;
    const target = document.getElementById(btn.dataset.close);
    if (target) {
        closeOverlay(target);
        if (target === pmTaskDetailWindow) loadMyTasks();
    }
});

// Tarjetas desplegables de "Datos del negocio" y "Acceso al sitio"
pmDetailInfo.addEventListener('click', (e) => {
    const toggle = e.target.closest('.pm-card-toggle');
    if (!toggle) return;
    const card = toggle.closest('[data-collapsible]');
    if (card) card.classList.toggle('collapsed');
});

function collectProjectPayload() {
    return {
        client: pmClient.value.trim(),
        business: pmBusiness.value.trim(),
        description: pmDescription.value.trim(),
        email: pmEmail.value.trim(),
        email2: pmEmail2.value.trim(),
        phone: pmPhone.value.trim(),
        services: pmServices.value.trim(),
        areas: pmAreas.value.trim(),
        url: pmUrl.value.trim(),
        wp_user: pmWpUser.value.trim(),
        wp_pass: pmWpPass.value.trim(),
        notif_email: pmFormNotifEmail ? pmFormNotifEmail.value.trim() : '',
        notif_email_fb: pmFormNotifEmailFb ? pmFormNotifEmailFb.value.trim() : '',
        status: pmStatusSelect.value
    };
}

pmForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = collectProjectPayload();
    try {
        if (editingProjectId) {
            await apiRequest(`/api/pm/projects/${editingProjectId}`, { method: 'PUT', body: JSON.stringify(payload) });
        } else {
            await apiRequest('/api/pm/projects', { method: 'POST', body: JSON.stringify(payload) });
        }
        closeOverlay(pmFormWindow);
        pmForm.reset();
        await loadPMProjects();
    } catch (err) {
        pmFormMsg.textContent = err.message;
    }
});

pmTaskForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
        title: taskTitle.value.trim(),
        description: taskDescription.value.trim(),
        status: taskStatus.value,
        priority: taskPriority.value,
        assigned_to: taskAssignee.value ? parseInt(taskAssignee.value) : null,
        due_date: taskDueDate.value || null,
        notify_client: taskNotifyClient.checked
    };
    try {
        if (editingTaskId) {
            await apiRequest(`/api/pm/tasks/${editingTaskId}`, { method: 'PUT', body: JSON.stringify(payload) });
        } else {
            payload.project_id = taskProjectId;
            await apiRequest('/api/pm/tasks', { method: 'POST', body: JSON.stringify(payload) });
        }
        closeOverlay(pmTaskWindow);
        taskDueDate.value = '';
        await loadPMProjects();
    } catch (err) {
        pmTaskMsg.textContent = err.message;
    }
});

// Guardar el email de Google Notification de la automatización (solo admin).
if (pmNotifEmailSave) {
    pmNotifEmailSave.addEventListener('click', async () => {
        if (!openProjectId) return;
        try {
            await apiRequest(`/api/pm/projects/${openProjectId}`, {
                method: 'PUT',
                body: JSON.stringify({ notif_email: pmNotifEmail.value.trim() })
            });
            pmNotifEmailStatus.textContent = 'Guardado ✓';
            const p = pmProjects.find(x => x.id === openProjectId);
            if (p) { p.notif_email = pmNotifEmail.value.trim(); }
        } catch (err) {
            pmNotifEmailStatus.textContent = err.message;
        }
    });
}

// Guardar el email de redes sociales (Facebook/Instagram) de la automatización (solo admin).
if (pmNotifEmailFbSave) {
    pmNotifEmailFbSave.addEventListener('click', async () => {
        if (!openProjectId) return;
        try {
            await apiRequest(`/api/pm/projects/${openProjectId}`, {
                method: 'PUT',
                body: JSON.stringify({ notif_email_fb: pmNotifEmailFb.value.trim() })
            });
            pmNotifEmailFbStatus.textContent = 'Guardado ✓';
            const p = pmProjects.find(x => x.id === openProjectId);
            if (p) { p.notif_email_fb = pmNotifEmailFb.value.trim(); }
        } catch (err) {
            pmNotifEmailFbStatus.textContent = err.message;
        }
    });
}

// Guardar correos predeterminados de automatizaciones para todos los proyectos nuevos (General / solo admin).
if (pmGlobalNotifEmailSave) {
    pmGlobalNotifEmailSave.addEventListener('click', async () => {
        try {
            pmGlobalSettings.notif_email = pmGlobalNotifEmail.value.trim();
            await apiRequest('/api/pm/settings', {
                method: 'PUT',
                body: JSON.stringify(pmGlobalSettings)
            });
            pmGlobalNotifEmailStatus.textContent = 'Guardado ✓';
            setTimeout(() => { if (pmGlobalNotifEmailStatus) pmGlobalNotifEmailStatus.textContent = ''; }, 3000);
        } catch (err) {
            pmGlobalNotifEmailStatus.textContent = err.message;
        }
    });
}

if (pmGlobalNotifEmailFbSave) {
    pmGlobalNotifEmailFbSave.addEventListener('click', async () => {
        try {
            pmGlobalSettings.notif_email_fb = pmGlobalNotifEmailFb.value.trim();
            await apiRequest('/api/pm/settings', {
                method: 'PUT',
                body: JSON.stringify(pmGlobalSettings)
            });
            pmGlobalNotifEmailFbStatus.textContent = 'Guardado ✓';
            setTimeout(() => { if (pmGlobalNotifEmailFbStatus) pmGlobalNotifEmailFbStatus.textContent = ''; }, 3000);
        } catch (err) {
            pmGlobalNotifEmailFbStatus.textContent = err.message;
        }
    });
}

// Sincronización histórica 2026 (solo admin): previsualizar e importar por lotes idempotentes
const pmImport2026PreviewBtn = document.getElementById('pmImport2026PreviewBtn');
const pmImport2026RunBtn = document.getElementById('pmImport2026RunBtn');
const pmImport2026Status = document.getElementById('pmImport2026Status');

if (pmImport2026PreviewBtn) {
    pmImport2026PreviewBtn.addEventListener('click', async () => {
        if (!pmImport2026Status) return;
        pmImport2026PreviewBtn.disabled = true;
        pmImport2026Status.innerHTML = '<span style="color:var(--text-secondary);">Analizando proyectos 2026 contra la base de datos...</span>';
        try {
            const data = await apiRequest('/api/pm/import-2026', {
                method: 'POST',
                body: JSON.stringify({ dryRun: true })
            });
            const listHtml = (data.createdSample || []).slice(0, 120).map(item => {
                const tasksStr = (item.tasks || []).map(t => `${escapeHtml(t.title)} (${escapeHtml(t.completed_date || '')})`).join(', ');
                return `<div style="padding:6px 8px;border-bottom:1px solid var(--border);font-size:12px;">
                    <strong>${escapeHtml(item.client)}</strong>${item.business ? ' — ' + escapeHtml(item.business) : ''}
                    ${item.url ? `<span style="color:var(--accent);margin-left:6px;">${escapeHtml(item.url)}</span>` : ''}
                    <div style="color:var(--text-secondary);margin-top:2px;">Tareas: ${tasksStr || 'Ninguna'}</div>
                </div>`;
            }).join('');
            const moreNote = (data.missingTotalCount || 0) > 120
                ? `<div style="padding:6px 8px;font-size:12px;color:var(--text-secondary);">... y ${data.missingTotalCount - 120} proyectos más.</div>`
                : '';
            pmImport2026Status.innerHTML = `
                <div style="padding:10px 12px;background:var(--surface-alt,rgba(255,255,255,0.04));border:1px solid var(--border);border-radius:8px;">
                    <div><strong>Resumen de previsualización:</strong></div>
                    <div style="margin-top:4px;">Total en catálogo 2026: <strong>${data.totalInDataset}</strong> | Ya existentes (omitidos): <strong>${data.existingSkippedCount}</strong> | Faltantes por crear: <strong>${data.missingTotalCount}</strong> (${data.missingTasksCount || 0} tareas)</div>
                    ${data.missingTotalCount > 0 ? `<div style="margin-top:8px;max-height:220px;overflow-y:auto;border:1px solid var(--border);border-radius:6px;">${listHtml}${moreNote}</div>` : '<div style="margin-top:6px;color:var(--success,#10b981);">Todos los proyectos 2026 ya están registrados en el Project Manager.</div>'}
                </div>`;
        } catch (err) {
            pmImport2026Status.innerHTML = `<span style="color:#ef4444;">Error: ${escapeHtml(err.message)}</span>`;
        } finally {
            pmImport2026PreviewBtn.disabled = false;
        }
    });
}

if (pmImport2026RunBtn) {
    pmImport2026RunBtn.addEventListener('click', async () => {
        if (!pmImport2026Status) return;
        if (!confirm('Se insertarán en el Project Manager únicamente los proyectos 2026 faltantes con sus tareas marcadas como finalizadas (sin modificar proyectos existentes ni enviar correos). ¿Deseas continuar?')) {
            return;
        }
        pmImport2026RunBtn.disabled = true;
        if (pmImport2026PreviewBtn) pmImport2026PreviewBtn.disabled = true;
        let totalCreatedProjects = 0;
        let totalCreatedTasks = 0;
        let lastSkipped = 0;
        let batchNum = 0;
        try {
            while (true) {
                batchNum += 1;
                pmImport2026Status.innerHTML = `<span style="color:var(--text-secondary);">Importando lote ${batchNum}... (${totalCreatedProjects} proyectos y ${totalCreatedTasks} tareas creadas)</span>`;
                const res = await apiRequest('/api/pm/import-2026', {
                    method: 'POST',
                    body: JSON.stringify({ dryRun: false, batchSize: 10 })
                });
                totalCreatedProjects += (res.createdProjectsCount || 0);
                totalCreatedTasks += (res.createdTasksCount || 0);
                lastSkipped = res.existingSkippedCount || lastSkipped;
                if (!res.remainingCount || res.remainingCount <= 0 || res.processedCount === 0) {
                    break;
                }
            }
            pmImport2026Status.innerHTML = `
                <div style="padding:10px 12px;background:var(--surface-alt,rgba(16,185,129,0.08));border:1px solid var(--border);border-radius:8px;">
                    <div><strong>Sincronización completada</strong></div>
                    <div style="margin-top:4px;">Proyectos nuevos creados: <strong>${totalCreatedProjects}</strong> | Tareas finalizadas creadas: <strong>${totalCreatedTasks}</strong> | Ya existentes omitidos: <strong>${lastSkipped}</strong></div>
                </div>`;
            if (typeof loadPMProjects === 'function' && currentUser && currentUser.role === 'admin') {
                loadPMProjects().catch(() => {});
            }
        } catch (err) {
            pmImport2026Status.innerHTML = `<span style="color:#ef4444;">Error durante la importación (creados hasta ahora: ${totalCreatedProjects} proyectos / ${totalCreatedTasks} tareas): ${escapeHtml(err.message)}</span>`;
        } finally {
            pmImport2026RunBtn.disabled = false;
            if (pmImport2026PreviewBtn) pmImport2026PreviewBtn.disabled = false;
        }
    });
}

// ---------- Detalle de proyecto ----------
let openProjectId = null;

async function openProjectDetail(projectId) {
    openProjectId = projectId;
    const p = pmProjects.find(x => x.id === projectId);
    if (!p) return;
    if (pmMyTasksView) pmMyTasksView.classList.add('hidden');
    pmProjectsView.classList.add('hidden');
    pmDetailView.classList.remove('hidden');
    pmDetailView.classList.add('active');
    pmBackBtn.classList.remove('hidden');
    renderProjectDetail(p);
}

function closeProjectDetail() {
    openProjectId = null;
    pmDetailView.classList.remove('active');
    pmDetailView.classList.add('hidden');
    pmProjectsView.classList.remove('hidden');
    pmBackBtn.classList.add('hidden');
    closeOverlay(pmTaskDetailWindow);
}

function renderProjectDetail(p) {
    const eff = p.efficiency ? `${p.efficiency}` : '—';
    pmDetailName.textContent = p.client;
    pmDetailBusiness.textContent = p.business || '';
    pmDetailStatus.textContent = PM_STATUS_LABEL[p.status] || p.status;
    pmDetailStatus.className = `pm-status pm-status-${p.status}`;
    pmDetailProgress.textContent = `${p.progress}%`;
    pmDetailProgressFill.style.width = `${p.progress}%`;
    const effClass = p.efficiency_raw == null ? 'pm-eff-na' : p.efficiency_raw >= 75 ? 'pm-eff-good' : p.efficiency_raw >= 50 ? 'pm-eff-mid' : 'pm-eff-bad';
    pmDetailEfficiency.textContent = eff;
    pmDetailEfficiency.className = `pm-stat-value pm-eff ${effClass}`;
    pmDetailTasks.textContent = `${p.task_count || 0}`;
    document.querySelectorAll('.pm-admin-only').forEach(el => el.classList.toggle('hidden', !isAdmin()));
    if (pmNotifEmail) pmNotifEmail.value = p.notif_email || '';
    if (pmNotifEmailStatus) pmNotifEmailStatus.textContent = '';
    if (pmNotifEmailFb) pmNotifEmailFb.value = p.notif_email_fb || '';
    if (pmNotifEmailFbStatus) pmNotifEmailFbStatus.textContent = '';

    const info = [];
    if (p.email) info.push(['Email', `<a href="mailto:${escapeHtml(p.email)}">${escapeHtml(p.email)}</a>`]);
    if (p.email2) info.push(['Email 2', `<a href="mailto:${escapeHtml(p.email2)}">${escapeHtml(p.email2)}</a>`]);
    if (p.phone) info.push(['Teléfono', `<a href="tel:${escapeHtml(p.phone)}">${escapeHtml(p.phone)}</a>`]);
    if (p.services) info.push(['Servicios', escapeHtml(p.services)]);
    if (p.areas) info.push(['Áreas de servicio', escapeHtml(p.areas)]);
    if (p.url) info.push(['URL', safeUrlLink(p.url)]);
    if (p.description) info.push(['Descripción', escapeHtml(p.description)]);
    pmDetailInfo.classList.toggle('hidden', info.length === 0);
    pmInfoFields.innerHTML = info.map(([k, v]) => `<div class="pm-info-item"><span class="pm-info-k">${k}</span><span class="pm-info-v">${v}</span></div>`).join('');

    const wp = [];
    if (p.wp_user) {
        wp.push(`
            <div class="pm-info-item pm-cred">
                <span class="pm-info-k">Usuario</span>
                <span class="pm-info-v wp-user-value">${escapeHtml(p.wp_user)}</span>
                <button type="button" class="pm-icon-btn sm copy-user" title="Copiar usuario">${PM_ICON_COPY}</button>
            </div>`);
    }
    if (p.wp_pass) {
        wp.push(`
            <div class="pm-info-item pm-cred">
                <span class="pm-info-k">Contraseña</span>
                <span class="pm-info-v wp-pass-value">${'•'.repeat(12)}</span>
                <button type="button" class="pm-icon-btn sm toggle-pass" title="Ver contraseña">${PM_ICON_EYE}</button>
                <button type="button" class="pm-icon-btn sm copy-pass" title="Copiar contraseña">${PM_ICON_COPY}</button>
            </div>`);
    }
    pmWpFields.innerHTML = wp.length ? wp.join('') : '<span class="pm-info-v pm-muted">Sin credenciales guardadas.</span>';

    if (p.wp_user) {
        pmWpFields.querySelector('.copy-user')._secret = p.wp_user;
    }
    if (p.wp_pass) {
        const toggleBtn = pmWpFields.querySelector('.toggle-pass');
        const copyBtn = pmWpFields.querySelector('.copy-pass');
        toggleBtn._secret = p.wp_pass;
        copyBtn._secret = p.wp_pass;
    }
    pmWpFields.querySelectorAll('.copy-user, .copy-pass').forEach(btn => {
        btn.addEventListener('click', async () => {
            try {
                await copyToClipboard(btn._secret);
                showPmToast('Copiado al portapapeles');
            } catch (e) {
                showPmToast('No se pudo copiar', true);
            }
        });
    });
    pmWpFields.querySelectorAll('.toggle-pass').forEach(btn => {
        btn.addEventListener('click', () => {
            const secret = btn._secret;
            const value = btn.closest('.pm-cred').querySelector('.wp-pass-value');
            const hidden = value.dataset.hidden !== '1';
            value.textContent = hidden ? secret : '•'.repeat(12);
            value.dataset.hidden = hidden ? '1' : '0';
            btn.innerHTML = hidden ? PM_ICON_EYE_OFF : PM_ICON_EYE;
            btn.title = hidden ? 'Ocultar contraseña' : 'Ver contraseña';
        });
    });

    pmWpOpenBtn.disabled = !p.url;
    pmWpOpenBtn.onclick = async () => {
        if (!p.url) return;
        const baseUrl = normalizeWpBaseUrl(p.url);
        if (!baseUrl) return;

        // Abrir la pestaña síncronamente dentro del clic para evitar bloqueadores de popups
        const targetName = 'wp_admin_' + p.id + '_' + Date.now();
        const win = window.open('', targetName);
        if (win) {
            try {
                win.document.title = 'Conectando a WordPress...';
                win.document.body.style.cssText = 'margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0f172a;color:#e2e8f0;font-family:system-ui,-apple-system,sans-serif;font-size:15px;';
                win.document.body.textContent = 'Conectando con el panel de WordPress...';
            } catch (e) {}
        }

        const effectiveTarget = win ? targetName : '_blank';
        try {
            const data = await apiRequest(`/api/pm/projects/${p.id}/wp-sso`, { method: 'POST' });
            if (data && data.mode === 'sso' && data.url) {
                if (win && !win.closed) {
                    win.location.href = data.url;
                } else {
                    window.open(data.url, '_blank');
                }
                return;
            }
        } catch (e) {
            // Fallback automático a formulario POST si falla SSO
        }

        submitWpLoginForm(baseUrl, p.wp_user, p.wp_pass, effectiveTarget, win);
    };
    renderPipeline(p);
}

function normalizeWpBaseUrl(rawUrl) {
    let base = String(rawUrl || '').trim();
    if (!base) return '';
    if (!/^https?:\/\//i.test(base)) base = 'https://' + base;
    return base.replace(/\/+$/, '').replace(/\/(wp-admin|wp-login\.php).*$/i, '');
}

function submitWpLoginForm(baseUrl, wpUser, wpPass, targetName, winRef) {
    const user = String(wpUser || '').trim();
    const pass = String(wpPass || '').trim();
    const adminUrl = `${baseUrl}/wp-admin/`;
    if (!user || !pass) {
        if (winRef && !winRef.closed) {
            winRef.location.href = adminUrl;
        } else {
            window.open(adminUrl, '_blank', 'noopener');
        }
        return;
    }

    const form = document.createElement('form');
    form.method = 'POST';
    form.action = `${baseUrl}/wp-login.php`;
    form.target = targetName || '_blank';
    form.rel = 'noopener noreferrer';
    form.style.display = 'none';

    const fields = {
        log: user,
        pwd: pass,
        'wp-submit': 'Log In',
        redirect_to: adminUrl
    };
    Object.entries(fields).forEach(([name, value]) => {
        const input = document.createElement('input');
        input.type = 'hidden';
        input.name = name;
        input.value = value;
        form.appendChild(input);
    });

    document.body.appendChild(form);
    form.submit();
    form.remove();
}

function pmTaskCard(t) {
    const due = t.due_date
        ? `<span class="pm-due ${t.status === 'finalizado_sin_errores' ? '' : new Date(t.due_date + 'T23:59:59') < new Date() ? 'overdue' : ''}">${PM_SVG_CALENDAR} ${escapeHtml(fmtDate(t.due_date))}</span>`
        : '';
    const corr = t.corrections > 0 ? `<span class="pm-corr" title="Rechazada por errores ${t.corrections} ${t.corrections === 1 ? 'vez' : 'veces'}">${PM_SVG_ALERT} Por corregir</span>` : '';
    const mailBadge = t.notify_client ? `<span class="pm-mail-badge" title="Correo automático al cliente al finalizar">${PM_SVG_MAIL} Cliente</span>` : '';
    const avatarsHtml = `
        <div class="pm-avatars-stack">
            ${pmPeopleAvatar(t.assigned_to, t.assigned_name, 'sm')}
            ${pmPeopleAvatar(t.owner_id, t.owner_name, 'sm')}
        </div>`;
    const pct = PM_STAGE_PROGRESS[t.status] ?? 0;
    const progClass = t.status === 'finalizado_sin_errores' ? 'prog-done' : t.status === 'por_corregir' ? 'prog-corr' : '';
    const progStage = PM_STAGE_LABEL[t.status] || t.status;
    return `
        <div class="pm-kanban-card${t.status === 'finalizado_sin_errores' ? ' pm-done' : ''} draggable="true" data-task-id="${t.id}" data-stage="${t.status}">
            <div class="pm-task-title">${escapeHtml(t.title)}</div>
            <div class="pm-task-progress" title="${escapeAttr(progStage)} · ${pct}% de avance">
                <div class="pm-task-progress-track">
                    <div class="pm-task-progress-fill ${progClass}" style="width:${pct}%"></div>
                </div>
                <span class="pm-task-progress-label">${pct}%</span>
            </div>
            <div class="pm-task-meta">
                ${mailBadge}
                ${due}
                <span class="pm-priority pm-priority-${t.priority}">${PM_PRIORITY_LABEL[t.priority] || t.priority}</span>
                ${corr}
            </div>
            <div class="pm-task-bottom">
                <div class="pm-task-avatars">${avatarsHtml}</div>
                ${pmTaskActions(t)}
            </div>
        </div>`;
}

// Acciones del pipeline según estado y rol.
// Cuando la tarea está en "En revisión", el owner decide: aprobar (→ Finalizado
// sin errores) o mandar a corregir (→ Por corregir). El resto no avanza desde ahí.
function pmTaskActions(t) {
    const isOwner = currentUser && parseInt(t.owner_id) === currentUser.id;
    if (t.status === 'en_revision') {
        if (!isOwner) {
            return `<span class="pm-advance-waiting" title="Esperando revisión del owner">•••</span>`;
        }
        return `
            <div class="pm-review-actions">
                <button type="button" class="pm-advance pm-approve" data-action="pm-approve" data-id="${t.id}" title="Aprobar: mover a Finalizado sin errores">✓</button>
                <button type="button" class="pm-advance pm-reject" data-action="pm-reject" data-id="${t.id}" title="Rechazar: mover a Por corregir">↺</button>
            </div>`;
    }
    return `<button type="button" class="pm-advance" data-action="pm-advance" data-id="${t.id}" title="Avanzar a la siguiente etapa">→</button>`;
}

function renderPipeline(p) {
    const columns = pmPipeline.querySelectorAll('.pm-column');
    columns.forEach(col => {
        const stage = col.dataset.stage;
        const stageTasks = (p.tasks || []).filter(t => t.status === stage);
        col.querySelector('.pm-column-body').innerHTML = stageTasks.map(pmTaskCard).join('');
        col.querySelector('.pm-column-count').textContent = stageTasks.length;
        const drop = col.querySelector('.pm-column-body');
        drop.dataset.count = stageTasks.length;
    });
}

// Drag & drop entre columnas
let dragTaskId = null;
let lastDragEndAt = 0;

pmPipeline.addEventListener('click', (e) => {
    const title = e.target.closest('.pm-task-title');
    if (title) {
        if (Date.now() - lastDragEndAt < 300) return;
        const card = title.closest('.pm-kanban-card');
        const id = parseInt(card.dataset.taskId);
        if (id) { openTaskDetail(id); return; }
    }
    if (!e.target.classList.contains('pm-advance')) return;
    const id = parseInt(e.target.dataset.id);
    const task = pmProjects.flatMap(p => p.tasks || []).find(t => t.id === id);
    if (!task) return;
    const action = e.target.dataset.action;
    if (action === 'pm-approve') {
        if (!isAdmin()) {
            pmMsg.textContent = 'Solo el admin puede aprobar a "Finalizado sin errores".';
            return;
        }
        moveTaskTo(id, 'finalizado_sin_errores');
        return;
    }
    if (action === 'pm-reject') {
        moveTaskTo(id, 'por_corregir');
        return;
    }
    const idx = PM_STAGES.indexOf(task.status);
    const next = task.status === PM_STAGES[PM_STAGES.length - 1] ? PM_STAGES[0] : PM_STAGES[idx + 1];
    moveTaskTo(id, next);
});

function moveTaskTo(id, stage) {
    if (stage === 'finalizado_sin_errores' && !isAdmin()) {
        pmMsg.textContent = 'Solo el admin puede mover tareas a "Finalizado sin errores".';
        pmDetailMsg.textContent = 'Solo el admin puede mover tareas a "Finalizado sin errores".';
        return;
    }
    apiRequest(`/api/pm/tasks/${id}`, { method: 'PUT', body: JSON.stringify({ status: stage }) })
        .then(() => {
            if (stage === 'en_revision') {
                triggerRevisionCelebration(id);
            } else if (stage === 'finalizado_sin_errores' && window.ChristmasSkin && window.ChristmasSkin.isActive()) {
                window.ChristmasSkin.burstSnow(25);
            }
            loadPMProjects();
            loadMyTasks();
        })
        .catch(err => { pmDetailMsg.textContent = err.message; });
}

function triggerRevisionCelebration(taskId) {
    // Full-screen celebration overlay
    const overlay = document.createElement('div');
    overlay.className = 'pm-revision-overlay';
    document.body.appendChild(overlay);

    // Central message
    const msg = document.createElement('div');
    msg.className = 'pm-revision-message';
    msg.textContent = '¡Estás a un paso de concluir tu tarea!';
    overlay.appendChild(msg);

    if (window.ChristmasSkin && window.ChristmasSkin.isActive()) {
        window.ChristmasSkin.renderRevisionSnowflakes(overlay, msg);
        window.ChristmasSkin.burstSnow(35);
    } else {
        // Confetti particles
        const colors = ['#8b5cf6', '#a78bfa', '#fbbf24', '#f87171', '#10b981', '#00d4ff', '#ffffff'];
        for (let i = 0; i < 60; i++) {
            const p = document.createElement('div');
            p.className = 'pm-confetti';
            p.style.left = (50 + (Math.random() - 0.5) * 20) + '%';
            p.style.background = colors[Math.floor(Math.random() * colors.length)];
            p.style.width = (6 + Math.random() * 8) + 'px';
            p.style.height = p.style.width;
            p.style.transform = `rotate(${Math.random() * 360}deg)`;
            p.style.animationDelay = (Math.random() * 0.3) + 's';
            p.style.animationDuration = (2.2 + Math.random() * 0.8) + 's';
            overlay.appendChild(p);
        }
    }

    requestAnimationFrame(() => overlay.classList.add('animate'));
    setTimeout(() => overlay.remove(), 3500);
}

// Drag & drop entre columnas

pmPipeline.addEventListener('dragstart', (e) => {
    const card = e.target.closest('.pm-kanban-card');
    if (!card) return;
    dragTaskId = parseInt(card.dataset.taskId);
    e.dataTransfer.effectAllowed = 'move';
    card.classList.add('dragging');
});

pmPipeline.addEventListener('dragend', (e) => {
    document.querySelectorAll('.pm-kanban-card').forEach(c => c.classList.remove('dragging'));
    document.querySelectorAll('.pm-column-body.drop-active').forEach(c => c.classList.remove('drop-active'));
    lastDragEndAt = Date.now();
    dragTaskId = null;
});

pmPipeline.addEventListener('dragover', (e) => {
    const drop = e.target.closest('.pm-column-body');
    if (!drop) return;
    e.preventDefault();
    drop.classList.add('drop-active');
});

pmPipeline.addEventListener('dragleave', (e) => {
    const drop = e.target.closest('.pm-column-body');
    if (drop) drop.classList.remove('drop-active');
});

pmPipeline.addEventListener('drop', (e) => {
    const drop = e.target.closest('.pm-column-body');
    if (!drop) return;
    e.preventDefault();
    drop.classList.remove('drop-active');
    if (!dragTaskId) return;
    moveTaskTo(dragTaskId, drop.dataset.drop);
});

// ---------- Detalle de tarea ----------
async function openTaskDetail(taskId) {
    editingDetailTaskId = taskId;
    closeOverlay(pmTaskDetailWindow);
    taskDetailMsg.textContent = '';
    try {
        const data = await apiRequest(`/api/pm/tasks/${taskId}/detail`);
        const task = data.task;
        const comments = data.comments || [];
        const attachments = data.attachments || [];
        taskDetailTitle.textContent = task.title;

        const due = task.due_date ? ` <span class="pm-due">${PM_SVG_CALENDAR} ${escapeHtml(fmtDate(task.due_date))}</span>` : '';
        taskDetailMeta.innerHTML = `
            <span class="pm-stage-badge pm-stage-badge-${task.status}">${PM_STAGE_LABEL[task.status] || task.status}</span>
            <span class="pm-priority pm-priority-${task.priority}">${PM_PRIORITY_LABEL[task.priority] || task.priority}</span>
            ${task.corrections > 0 ? `<span class="pm-corr">${PM_SVG_ALERT} Por corregir (${task.corrections})</span>` : ''}
            ${due}
            <span class="pm-people-block">
                <span>Responsable: ${pmPeopleAvatar(task.owner_id, task.owner_name)} <b>${escapeHtml(task.owner_name || '—')}</b></span>
                <span>Asignado: ${pmPeopleAvatar(task.assigned_to, task.assigned_name)} <b>${escapeHtml(task.assigned_name || '—')}</b></span>
            </span>`;

        if (taskDetailStatusControl) {
            const isUserAdmin = isAdmin();
            const allowed = isUserAdmin
                ? ['por_iniciar', 'en_progreso', 'en_revision', 'por_corregir', 'finalizado_sin_errores']
                : ['por_iniciar', 'en_progreso', 'en_revision', 'por_corregir'];
            taskDetailStatusControl.innerHTML = `
                <label for="taskDetailStatusSelect">Estado:</label>
                <select id="taskDetailStatusSelect" class="pm-status-select">
                    ${allowed.map(s => `<option value="${s}" ${s === task.status ? 'selected' : ''}>${PM_STAGE_LABEL[s] || s}</option>`).join('')}
                </select>
                ${task.status !== 'en_revision' && task.status !== 'finalizado_sin_errores'
                    ? `<button type="button" class="btn btn-primary btn-small" id="taskDetailAdvanceBtn">Enviar a En revisión ${PM_SVG_SEND}</button>`
                    : ''}
            `;
            const sel = document.getElementById('taskDetailStatusSelect');
            if (sel) {
                sel.addEventListener('change', () => {
                    const newStatus = sel.value;
                    if (newStatus !== task.status) {
                        moveTaskTo(task.id, newStatus);
                        setTimeout(() => { openTaskDetail(task.id); loadMyTasks(); }, 400);
                    }
                });
            }
            const adv = document.getElementById('taskDetailAdvanceBtn');
            if (adv) {
                adv.addEventListener('click', () => {
                    moveTaskTo(task.id, 'en_revision');
                    setTimeout(() => { openTaskDetail(task.id); loadMyTasks(); }, 400);
                });
            }
        }
        taskDetailDescription.innerHTML = task.description ? `<p>${escapeHtml(task.description)}</p>` : '<p class="pm-muted">Sin descripción.</p>';

        taskAttachments.innerHTML = attachments.length
            ? attachments.map((a, idx) => `<div class="pm-attach" data-att-idx="${idx}"><img src="${escapeHtml(a.data_url)}" alt="adjunto" title="Haz clic para ampliar"><button type="button" class="pm-btn-icon danger pm-admin-only hidden" data-action="pm-att-del" data-id="${a.id}" title="Eliminar imagen">×</button></div>`).join('')
            : '';

        taskComments.innerHTML = comments.length
            ? comments.map(c => `
                <div class="pm-comment">
                    <div class="pm-comment-head">
                        <b>${escapeHtml(c.author_name || 'Usuario')}</b>
                        <span>${new Date(c.created_at).toLocaleString('es-MX')}</span>
                        <button type="button" class="pm-btn-icon danger pm-admin-only hidden" data-action="pm-com-del" data-id="${c.id}" title="Eliminar comentario">×</button>
                    </div>
                    <p>${escapeHtml(c.content)}</p>
                </div>`).join('')
            : '<p class="pm-muted">Sin comentarios.</p>';

        taskCommentInput.value = '';
        pendingCommentImages = [];
        taskPendingImagesRender();
        openOverlay(pmTaskDetailWindow);
    } catch (e) {
        taskDetailMsg.textContent = e.message;
    }
}

taskDetailEditBtn.addEventListener('click', () => {
    const taskId = editingDetailTaskId;
    closeOverlay(pmTaskDetailWindow);
    openTaskForm(null, taskId);
});

taskDetailDeleteBtn.addEventListener('click', async () => {
    if (!confirm('¿Eliminar esta tarea?')) return;
    try {
        await apiRequest(`/api/pm/tasks/${editingDetailTaskId}`, { method: 'DELETE' });
        closeOverlay(pmTaskDetailWindow);
        await loadPMProjects();
    } catch (err) {
        taskDetailMsg.textContent = err.message;
    }
});

let editingDetailTaskId = null;

taskAttachments.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-action="pm-att-del"]');
    if (btn) {
        if (!confirm('¿Eliminar esta imagen?')) return;
        try {
            await apiRequest(`/api/pm/attachments/${btn.dataset.id}`, { method: 'DELETE' });
            await openTaskDetail(editingDetailTaskId);
        } catch (err) {
            taskDetailMsg.textContent = err.message;
        }
        return;
    }
    const attachEl = e.target.closest('.pm-attach');
    if (attachEl) {
        const imgs = Array.from(taskAttachments.querySelectorAll('.pm-attach img')).map(img => img.src);
        const idx = parseInt(attachEl.dataset.attIdx || '0');
        if (imgs.length) openLightbox(imgs, idx);
    }
});

taskComments.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-action="pm-com-del"]');
    if (!btn) return;
    if (!confirm('¿Eliminar este comentario?')) return;
    try {
        await apiRequest(`/api/pm/comments/${btn.dataset.id}`, { method: 'DELETE' });
        await openTaskDetail(editingDetailTaskId);
    } catch (err) {
        taskDetailMsg.textContent = err.message;
    }
});

taskCommentSendBtn.addEventListener('click', async () => {
    const content = taskCommentInput.value.trim();
    const images = pendingCommentImages.slice();
    if (!content && images.length === 0) return;
    try {
        for (const dataUrl of images) {
            await apiRequest(`/api/pm/tasks/${editingDetailTaskId}/attachments`, { method: 'POST', body: JSON.stringify({ data_url: dataUrl }) });
        }
        pendingCommentImages = [];
        taskPendingImagesRender();
        if (content) {
            await apiRequest(`/api/pm/tasks/${editingDetailTaskId}/comments`, { method: 'POST', body: JSON.stringify({ content }) });
        }
        await openTaskDetail(editingDetailTaskId);
    } catch (err) {
        taskDetailMsg.textContent = err.message;
    }
});

taskCommentInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        taskCommentSendBtn.click();
    }
});

// Subir imagen: se redimensiona a JPEG antes de guardar
function fileToDataUrl(file, maxSize, callback) {
    const reader = new FileReader();
    reader.onload = () => {
        const img = new Image();
        img.onload = () => {
            const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
            const canvas = document.createElement('canvas');
            canvas.width = Math.round(img.width * scale);
            canvas.height = Math.round(img.height * scale);
            canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
            callback(canvas.toDataURL('image/jpeg', 0.82));
        };
        img.src = reader.result;
    };
    reader.readAsDataURL(file);
}

// ---- Imágenes en comentarios: pegar o arrastrar ----
let pendingCommentImages = [];

function taskPendingImagesRender() {
    taskPendingImages.innerHTML = pendingCommentImages.map((u, i) => `
        <div class="pm-pending-img" data-pending-idx="${i}" style="cursor:zoom-in;">
            <img src="${u}" alt="imagen pendiente" title="Haz clic para ampliar">
            <button type="button" class="pm-btn-icon danger" data-pminx="${i}" title="Quitar imagen">×</button>
        </div>`).join('');
    taskPendingImages.classList.toggle('hidden', pendingCommentImages.length === 0);
    taskPendingImages.classList.toggle('drag-over', false);
}

function addPendingImageFiles(files) {
    const imgs = Array.from(files || []).filter(f => f && f.type && f.type.startsWith('image/'));
    if (!imgs.length) return;
    let remaining = imgs.length;
    imgs.forEach(file => {
        fileToDataUrl(file, 1100, (dataUrl) => {
            pendingCommentImages.push(dataUrl);
            remaining--;
            taskPendingImagesRender();
        });
    });
}

taskPendingImages.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-pminx]');
    if (btn) {
        const idx = parseInt(btn.dataset.pminx);
        pendingCommentImages.splice(idx, 1);
        taskPendingImagesRender();
        return;
    }
    const pendingEl = e.target.closest('.pm-pending-img');
    if (pendingEl) {
        const idx = parseInt(pendingEl.dataset.pendingIdx || '0');
        if (pendingCommentImages.length) openLightbox(pendingCommentImages, idx);
    }
});

taskCommentInput.addEventListener('paste', (e) => {
    const items = e.clipboardData && e.clipboardData.items;
    if (!items) return;
    const files = [];
    for (const item of items) {
        if (item.type && item.type.startsWith('image/')) {
            const f = item.getAsFile();
            if (f) files.push(f);
        }
    }
    if (files.length) {
        e.preventDefault();
        addPendingImageFiles(files);
    }
});

taskCommentInput.addEventListener('dragover', (e) => {
    e.preventDefault();
    const hasFiles = e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files');
    if (hasFiles) taskPendingImages.classList.add('drag-over');
});

taskCommentInput.addEventListener('dragleave', (e) => {
    taskPendingImages.classList.remove('drag-over');
});

taskCommentInput.addEventListener('drop', (e) => {
    e.preventDefault();
    taskPendingImages.classList.remove('drag-over');
    addPendingImageFiles(e.dataTransfer && e.dataTransfer.files);
});

// ============ Lightbox / Visor de imágenes con slider ============
const pmLightbox = document.getElementById('pmLightbox');
const pmLightboxBackdrop = document.getElementById('pmLightboxBackdrop');
const pmLightboxClose = document.getElementById('pmLightboxClose');
const pmLightboxPrev = document.getElementById('pmLightboxPrev');
const pmLightboxNext = document.getElementById('pmLightboxNext');
const pmLightboxImg = document.getElementById('pmLightboxImg');
const pmLightboxCounter = document.getElementById('pmLightboxCounter');
const pmLightboxDots = document.getElementById('pmLightboxDots');

let lightboxImages = [];
let lightboxCurrentIndex = 0;

function openLightbox(images, startIndex = 0) {
    if (!images || !images.length || !pmLightbox) return;
    lightboxImages = images;
    lightboxCurrentIndex = Math.max(0, Math.min(startIndex, images.length - 1));
    pmLightbox.classList.remove('hidden');
    renderLightboxSlide();
}

function closeLightbox() {
    if (!pmLightbox) return;
    pmLightbox.classList.add('hidden');
    if (pmLightboxImg) pmLightboxImg.src = '';
    lightboxImages = [];
    lightboxCurrentIndex = 0;
}

function renderLightboxSlide() {
    if (!lightboxImages.length || !pmLightboxImg) return;
    const total = lightboxImages.length;
    const src = lightboxImages[lightboxCurrentIndex];

    // Animación de cambio entre imágenes
    pmLightboxImg.classList.add('is-switching');
    setTimeout(() => {
        pmLightboxImg.src = src;
        pmLightboxImg.classList.remove('is-switching');
    }, 120);

    const hasMultiple = total > 1;
    if (pmLightboxPrev) pmLightboxPrev.classList.toggle('hidden', !hasMultiple);
    if (pmLightboxNext) pmLightboxNext.classList.toggle('hidden', !hasMultiple);
    if (pmLightboxCounter) {
        pmLightboxCounter.classList.toggle('hidden', !hasMultiple);
        pmLightboxCounter.textContent = `${lightboxCurrentIndex + 1} / ${total}`;
    }

    if (pmLightboxDots) {
        if (hasMultiple) {
            pmLightboxDots.classList.remove('hidden');
            pmLightboxDots.innerHTML = lightboxImages.map((_, i) => `
                <div class="pm-lightbox-dot ${i === lightboxCurrentIndex ? 'active' : ''}" data-dot-idx="${i}" title="Ir a imagen ${i + 1}"></div>
            `).join('');
        } else {
            pmLightboxDots.classList.add('hidden');
            pmLightboxDots.innerHTML = '';
        }
    }
}

function nextLightboxSlide() {
    if (lightboxImages.length <= 1) return;
    lightboxCurrentIndex = (lightboxCurrentIndex + 1) % lightboxImages.length;
    renderLightboxSlide();
}

function prevLightboxSlide() {
    if (lightboxImages.length <= 1) return;
    lightboxCurrentIndex = (lightboxCurrentIndex - 1 + lightboxImages.length) % lightboxImages.length;
    renderLightboxSlide();
}

if (pmLightboxClose) pmLightboxClose.addEventListener('click', closeLightbox);
if (pmLightboxBackdrop) pmLightboxBackdrop.addEventListener('click', closeLightbox);
if (pmLightboxNext) pmLightboxNext.addEventListener('click', (e) => { e.stopPropagation(); nextLightboxSlide(); });
if (pmLightboxPrev) pmLightboxPrev.addEventListener('click', (e) => { e.stopPropagation(); prevLightboxSlide(); });

if (pmLightboxDots) {
    pmLightboxDots.addEventListener('click', (e) => {
        const dot = e.target.closest('[data-dot-idx]');
        if (dot) {
            e.stopPropagation();
            const idx = parseInt(dot.dataset.dotIdx);
            if (!isNaN(idx) && idx !== lightboxCurrentIndex) {
                lightboxCurrentIndex = idx;
                renderLightboxSlide();
            }
        }
    });
}

// Navegación con teclado (Escape, flechas)
window.addEventListener('keydown', (e) => {
    if (!pmLightbox || pmLightbox.classList.contains('hidden')) return;
    if (e.key === 'Escape') {
        closeLightbox();
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        nextLightboxSlide();
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        prevLightboxSlide();
    }
});

// Soporte touch / swipe en móviles
let lbTouchStartX = 0;
if (pmLightbox) {
    pmLightbox.addEventListener('touchstart', (e) => {
        if (e.changedTouches && e.changedTouches[0]) {
            lbTouchStartX = e.changedTouches[0].screenX;
        }
    }, { passive: true });

    pmLightbox.addEventListener('touchend', (e) => {
        if (e.changedTouches && e.changedTouches[0]) {
            const diff = e.changedTouches[0].screenX - lbTouchStartX;
            if (Math.abs(diff) > 40) {
                if (diff < 0) nextLightboxSlide();
                else prevLightboxSlide();
            }
        }
    }, { passive: true });
}

// Delegacion principal de clics del PM
function onPMClick(e) {
    const btn = e.target.closest('[data-action]');
    if (btn) {
        const action = btn.dataset.action;
        const id = parseInt(btn.dataset.id);
        if (action === 'pm-open') { openProjectDetail(id); return; }
        if (!canUsePM()) return;
        if (action === 'pm-edit') openProjectForm(id);
        else if (action === 'pm-delete') {
            if (!confirm('¿Eliminar este proyecto y todas sus tareas?')) return;
            apiRequest(`/api/pm/projects/${id}`, { method: 'DELETE' })
                .then(() => loadPMProjects())
                .catch(err => { pmMsg.textContent = err.message; });
        } else if (action === 'pm-task-edit') openTaskForm(null, id);
        else if (action === 'pm-task-delete') {
            if (!confirm('¿Eliminar esta tarea?')) return;
            apiRequest(`/api/pm/tasks/${id}`, { method: 'DELETE' })
                .then(() => loadPMProjects())
                .catch(err => { pmMsg.textContent = err.message; });
        }
        return;
    }
}

pmView.addEventListener('click', onPMClick);

// ---------- Mis tareas asignadas (usuarios de desarrollo y admin) ----------
let myTasks = [];

async function loadMyTasks() {
    if (!currentUser || !canUsePM()) return;
    try {
        const data = await apiRequest('/api/pm/my-tasks');
        myTasks = (data.tasks || []).filter(t => t.status !== 'finalizado_sin_errores');
        // Ordenar de la más antigua a la más nueva (antiguas arriba, nuevas abajo)
        myTasks.sort((a, b) => new Date(a.created_at || 0) - new Date(b.created_at || 0) || a.id - b.id);

        if (pmMyTasksCount) {
            pmMyTasksCount.textContent = myTasks.length;
            pmMyTasksCount.classList.toggle('hidden', myTasks.length === 0);
        }
        if (pmMyTasksCounter) {
            pmMyTasksCounter.textContent = `${myTasks.length} ${myTasks.length === 1 ? 'pendiente' : 'pendientes'}`;
        }
        renderMyTasksList();
    } catch (err) {
        if (pmMyTasksMsg) pmMyTasksMsg.textContent = err.message;
    }
}

function openMyTasksView() {
    if (pmProjectsView) pmProjectsView.classList.add('hidden');
    if (pmDetailView) {
        pmDetailView.classList.remove('active');
        pmDetailView.classList.add('hidden');
    }
    if (pmMyTasksView) {
        pmMyTasksView.classList.remove('hidden');
    }
    if (pmBackBtn) pmBackBtn.classList.remove('hidden');
    loadMyTasks();
}

function closeMyTasksView() {
    if (pmMyTasksView) pmMyTasksView.classList.add('hidden');
    if (openProjectId) {
        if (pmDetailView) {
            pmDetailView.classList.remove('hidden');
            pmDetailView.classList.add('active');
        }
        if (pmBackBtn) pmBackBtn.classList.remove('hidden');
    } else {
        if (pmProjectsView) pmProjectsView.classList.remove('hidden');
        if (pmBackBtn) pmBackBtn.classList.add('hidden');
    }
}

function renderMyTasksList() {
    if (!pmMyTasksList) return;
    if (myTasks.length === 0) {
        pmMyTasksList.innerHTML = `
            <div style="text-align:center;padding:48px 20px;color:#a1a1aa;">
                <div style="margin:0 auto 12px;display:flex;align-items:center;justify-content:center;">${PM_SVG_CHECK_CIRCLE}</div>
                <p style="font-size:16px;font-weight:600;color:#e4e4e7;margin:0 0 6px;">No tienes tareas pendientes asignadas</p>
                <p style="font-size:13px;margin:0;color:#71717a;">Todas tus tareas asignadas han sido finalizadas o estás al día.</p>
            </div>`;
        return;
    }

    const isUserAdmin = isAdmin();
    const allowedStages = isUserAdmin
        ? ['por_iniciar', 'en_progreso', 'en_revision', 'por_corregir', 'finalizado_sin_errores']
        : ['por_iniciar', 'en_progreso', 'en_revision', 'por_corregir'];

    pmMyTasksList.innerHTML = myTasks.map(t => {
        const isCorrection = t.status === 'por_corregir';
        const projectLabel = t.project_business || t.project_client || 'Proyecto';
        const createdDate = t.created_at ? new Date(t.created_at).toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' }) : '';
        const dueDate = t.due_date ? `<span>${PM_SVG_CALENDAR} Vence: ${escapeHtml(fmtDate(t.due_date))}</span>` : '';

        return `
            <div class="pm-my-task-row ${isCorrection ? 'is-correction' : ''}" data-id="${t.id}">
                <div class="pm-my-task-col-info">
                    <div class="pm-my-task-tags">
                        <span class="pm-my-task-project">${PM_SVG_BRIEFCASE} ${escapeHtml(projectLabel)}</span>
                        <span class="pm-priority pm-priority-${t.priority}">${PM_PRIORITY_LABEL[t.priority] || t.priority}</span>
                        <span class="pm-stage-badge pm-stage-badge-${t.status}">
                            ${isCorrection ? `${PM_SVG_ALERT} ` : ''}${PM_STAGE_LABEL[t.status] || t.status}
                        </span>
                        ${isCorrection ? `<span class="pm-alert-pill">${PM_SVG_ALERT} Por corregir</span>` : ''}
                    </div>
                    <h3 class="pm-my-task-title" data-action="open-my-task" data-id="${t.id}" title="Haz clic para ver detalles y comentarios">${escapeHtml(t.title)}</h3>
                    <div class="pm-my-task-meta">
                        ${createdDate ? `<span>${PM_SVG_CLOCK} Creada: ${createdDate}</span>` : ''}
                        ${dueDate}
                        ${t.corrections > 0 ? `<span class="pm-corr">${PM_SVG_ALERT} Correcciones: ${t.corrections}</span>` : ''}
                    </div>
                </div>
                <div class="pm-my-task-col-actions">
                    <button type="button" class="btn btn-secondary btn-small" data-action="open-my-task" data-id="${t.id}" title="Ver detalles y comentarios">
                        ${PM_SVG_MESSAGE} Ver detalles
                    </button>
                    <div class="pm-status-select-wrap">
                        <select class="pm-status-select" data-action="my-task-status" data-id="${t.id}">
                            ${allowedStages.map(s => `
                                <option value="${s}" ${s === t.status ? 'selected' : ''}>${PM_STAGE_LABEL[s] || s}</option>
                            `).join('')}
                        </select>
                        ${t.status !== 'en_revision' && t.status !== 'finalizado_sin_errores' ? `
                            <button type="button" class="btn btn-primary btn-small" data-action="my-task-revision" data-id="${t.id}" title="Avanzar directamente a En revisión">
                                ${PM_SVG_SEND} A revisión
                            </button>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

if (pmMyTasksList) {
    pmMyTasksList.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-action]');
        if (!btn) return;
        const action = btn.dataset.action;
        const id = parseInt(btn.dataset.id);
        if (!id) return;

        if (action === 'open-my-task') {
            openTaskDetail(id);
        } else if (action === 'my-task-revision') {
            moveTaskTo(id, 'en_revision');
            setTimeout(() => loadMyTasks(), 450);
        }
    });

    pmMyTasksList.addEventListener('change', (e) => {
        if (e.target.dataset.action === 'my-task-status') {
            const id = parseInt(e.target.dataset.id);
            const newStatus = e.target.value;
            if (id && newStatus) {
                moveTaskTo(id, newStatus);
                setTimeout(() => loadMyTasks(), 450);
            }
        }
    });
}

if (pmMyTasksBtn) {
    pmMyTasksBtn.addEventListener('click', () => {
        if (pmMyTasksView && !pmMyTasksView.classList.contains('hidden')) {
            closeMyTasksView();
        } else {
            openMyTasksView();
        }
    });
}

// ---------------- Chat ----------------
function showChat() {
    stopPMPolling();
    pmView.classList.remove('active');
    chatView.classList.add('active');
    closeOverlay(adminPanel);
    closeOverlay(editWindow);
    closeOverlay(historyPanel);
    closeOverlay(pmFormWindow);
    closeOverlay(pmTaskWindow);
    closeOverlay(pmTaskDetailWindow);
    closeMyTasksView();
    heroSection.classList.add('hidden');
    chatSection.classList.add('active');
    chatInput.focus();
}

function showHero() {
    stopPMPolling();
    pmView.classList.remove('active');
    chatView.classList.add('active');
    closeOverlay(pmTaskDetailWindow);
    closeMyTasksView();
    persistCurrentConversation();
    heroSection.classList.remove('hidden');
    chatSection.classList.remove('active');
    chatContainer.innerHTML = '';
    conversationHistory = [];
    activeConvId = null;
    pendingImages = [];
    renderAttachment();
    messageInput.value = '';
    messageInput.focus();
}

function addMessage(content, role, images) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${role}`;
    if (role === 'assistant') {
        messageDiv.innerHTML = `<div class="msg-avatar avatar-wrap"><img src="/assets/images/avatar-iA.gif" alt="IA"></div><div class="message-content">${escapeHtml(content)}</div>`;
    } else if (role === 'user') {
        const imgList = Array.isArray(images) ? images : (images ? [images] : []);
        const imgsHtml = imgList.length
            ? `<div class="msg-images">${imgList.map(img => `<img class="msg-image" src="${img}" alt="Imagen adjunta">`).join('')}</div>`
            : '';
        const userAv = currentUser ? avatarFor(currentUser.id) : null;
        const userAvatarHtml = userAv
            ? `<div class="msg-avatar user-avatar photo"><img src="${userAv}" alt="Avatar"></div>`
            : `<div class="msg-avatar user-avatar">${currentUser ? initials(currentUser) : ''}</div>`;
        messageDiv.innerHTML = `<div class="message-content">${imgsHtml}${escapeHtml(content)}</div>${userAvatarHtml}`;
    } else {
        messageDiv.innerHTML = `<div class="message-content">${escapeHtml(content)}</div>`;
    }
    chatContainer.appendChild(messageDiv);
    chatContainer.scrollTop = chatContainer.scrollHeight;

    conversationHistory.push({ role, content, image: Array.isArray(images) ? images[0] : (images || null) });
    if (conversationHistory.length > 12) {
        conversationHistory = conversationHistory.slice(-12);
    }
}

function renderMessages(messages) {
    chatContainer.innerHTML = '';
    conversationHistory = [];
    messages.forEach(m => addMessage(m.content, m.role, m.image));
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

function showTyping() {
    const typingDiv = document.createElement('div');
    typingDiv.className = 'message assistant';
    typingDiv.id = 'typingIndicator';
    typingDiv.innerHTML = `
        <div class="msg-avatar avatar-wrap"><img src="/assets/images/avatar-iA.gif" alt="IA"></div>
        <div class="typing-indicator">
            <span class="dot"></span>
            <span class="dot"></span>
            <span class="dot"></span>
        </div>
    `;
    chatContainer.appendChild(typingDiv);
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

function hideTyping() {
    const typing = document.getElementById('typingIndicator');
    if (typing) typing.remove();
}

async function sendMessage(message) {
    const images = pendingImages.slice();
    if (!message.trim() && images.length === 0) return;
    if (!message.trim() && images.length) message = 'Describe estas imágenes';

    showChat();
    addMessage(message, 'user', images);

    sendButton.disabled = true;
    chatSendBtn.disabled = true;
    messageInput.disabled = true;
    chatInput.disabled = true;

    showTyping();

    try {
        const payload = {
            message,
            history: conversationHistory.slice(0, -1).map(m => ({ role: m.role, content: m.content }))
        };
        if (images.length) payload.images = images;

        const data = await apiRequest('/api/chat', {
            method: 'POST',
            body: JSON.stringify(payload)
        });

        hideTyping();

        if (data.success) {
            addMessage(data.response, 'assistant');
            pendingImages = [];
            renderAttachment();
        } else {
            addMessage('Lo siento, ocurrió un error. Por favor intenta de nuevo.', 'assistant');
        }
    } catch (error) {
        hideTyping();
        if (error.message === 'Sesión expirada') {
            addMessage('Tu sesión ha expirado. Por favor inicia sesión de nuevo.', 'assistant');
            setTimeout(() => clearAuth(), 1500);
        } else {
            addMessage('Error de conexión. Por favor verifica tu conexión a internet.', 'assistant');
        }
    } finally {
        sendButton.disabled = false;
        chatSendBtn.disabled = false;
        messageInput.disabled = false;
        chatInput.disabled = false;
        chatInput.value = '';
        chatInput.focus();
    }
}

// ---------------- Historial (localStorage) ----------------
function historyKey() {
    return HISTORY_KEY_PREFIX + currentUser.id;
}

function loadHistory() {
    try {
        return JSON.parse(localStorage.getItem(historyKey()) || '[]');
    } catch (e) {
        return [];
    }
}

function saveHistory(list) {
    localStorage.setItem(historyKey(), JSON.stringify(list));
}

function persistCurrentConversation() {
    if (!currentUser || conversationHistory.length === 0) return;
    const first = conversationHistory.find(m => m.role === 'user');
    if (!first) return;

    const list = loadHistory();
    const entry = {
        id: activeConvId || Date.now(),
        title: first.content.length > 56 ? first.content.slice(0, 56) + '…' : first.content,
        date: new Date().toISOString(),
        messages: conversationHistory.slice().map(m => m.image ? { role: m.role, content: m.content } : m)
    };

    const idx = list.findIndex(c => String(c.id) === String(entry.id));
    if (idx !== -1) {
        list[idx] = entry;
    } else {
        list.unshift(entry);
        if (list.length > 50) list.length = 50;
    }
    activeConvId = entry.id;
    saveHistory(list);
}

function openHistory() {
    persistCurrentConversation();
    renderHistory();
    openOverlay(historyPanel);
}

function renderHistory() {
    historyList.innerHTML = '';
    const list = loadHistory();
    if (list.length === 0) {
        historyMsg.textContent = 'Aún no tienes conversaciones guardadas.';
        historyMsg.classList.remove('error');
        return;
    }
    historyMsg.textContent = '';

    list.forEach(conv => {
        const item = document.createElement('div');
        item.className = 'history-item' + (String(conv.id) === String(activeConvId) ? ' active' : '');
        item.innerHTML = `
            <div class="history-item-main">
                <span class="history-item-title">${escapeHtml(conv.title)}</span>
                <span class="history-item-date">${formatDate(conv.date)} · ${conv.messages.filter(m => m.role === 'user').length} consultas</span>
            </div>
            <button class="icon-btn history-del" title="Eliminar">🗑</button>
        `;

        item.querySelector('.history-item-main').addEventListener('click', () => {
            loadConversation(conv);
        });

        item.querySelector('.history-del').addEventListener('click', (e) => {
            e.stopPropagation();
            if (!confirm(`¿Eliminar la conversación "${conv.title}"?`)) return;
            const list2 = loadHistory().filter(c => String(c.id) !== String(conv.id));
            saveHistory(list2);
            if (String(activeConvId) === String(conv.id)) {
                activeConvId = null;
            }
            renderHistory();
        });

        historyList.appendChild(item);
    });
}

function loadConversation(conv) {
    closeOverlay(historyPanel);
    showChat();
    renderMessages(conv.messages);
    activeConvId = conv.id;
}

historyBtn.addEventListener('click', openHistory);
historyCloseBtn.addEventListener('click', () => closeOverlay(historyPanel));

newChatBtn.addEventListener('click', () => {
    persistCurrentConversation();
    showHero();
});

// ---------------- Notificaciones ----------------
const NOTIF_SETTINGS_KEY = 'ia_notif_settings';
const sessionStartTs = Date.now();

let notifications = [];
let unreadCount = 0;
let notifPollTimer = null;
let notifiedIds = new Set();
let expandedNotifId = null;

function loadNotifSettings() {
    try {
        const s = JSON.parse(localStorage.getItem(NOTIF_SETTINGS_KEY) || '{}');
        return { enabled: s.enabled !== false, sound: s.sound !== false };
    } catch (e) {
        return { enabled: true, sound: true };
    }
}

let notifSettings = loadNotifSettings();

function saveNotifSettings() {
    localStorage.setItem(NOTIF_SETTINGS_KEY, JSON.stringify(notifSettings));
}

let notifAudioCtx = null;

// Mantiene el contexto de audio listo tras la primera interacción del usuario
// (los navegadores bloquean el audio hasta que haya una interacción).
function unlockNotifAudio() {
    try {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        if (!notifAudioCtx) notifAudioCtx = new Ctx();
        if (notifAudioCtx.state === 'suspended') {
            notifAudioCtx.resume().catch(() => {});
        }
    } catch (e) {}
}
if (typeof document !== 'undefined') {
    ['pointerdown', 'keydown', 'touchstart', 'click'].forEach(ev =>
        document.addEventListener(ev, unlockNotifAudio, { passive: true, once: true })
    );
}

function playNotifSound() {
    try {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        if (!notifAudioCtx) notifAudioCtx = new Ctx();
        const ctx = notifAudioCtx;
        if (ctx.state === 'suspended') ctx.resume().catch(() => {});
        const now = ctx.currentTime;
        [880, 1174].forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.value = freq;
            const t = now + i * 0.14;
            gain.gain.setValueAtTime(0.0001, t);
            gain.gain.exponentialRampToValueAtTime(0.16, t + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(t);
            osc.stop(t + 0.4);
        });
    } catch (e) {}
}

function bellItemPreview(message) {
    const plain = String(message || '').replace(/<!--.*?-->/g, '').replace(/[*#_`>]/g, '').replace(/\s+/g, ' ').trim();
    return plain.length > 140 ? plain.slice(0, 140) + '…' : plain;
}

function extractTaskFromNotification(n) {
    if (!n || !n.message) return null;
    const match = n.message.match(/<!--\s*task:(\d+)(?:,project:(\d+))?\s*-->/);
    if (match) {
        return { taskId: parseInt(match[1]), projectId: match[2] ? parseInt(match[2]) : null };
    }
    const isTaskTitle = n.title && n.title.toLowerCase().includes('tarea');
    if (isTaskTitle) {
        const titleMatch = n.message.match(/tarea\s+"([^"]+)"/i);
        if (titleMatch) {
            const taskTitle = titleMatch[1].trim().toLowerCase();
            for (const p of pmProjects) {
                const t = (p.tasks || []).find(x => x.title && x.title.trim().toLowerCase() === taskTitle);
                if (t) return { taskId: t.id, projectId: p.id };
            }
        }
    }
    return null;
}

function renderBellBadge() {
    bellBadge.textContent = unreadCount > 99 ? '99+' : unreadCount;
    bellBadge.classList.toggle('hidden', unreadCount <= 0);
    bellBtn.classList.toggle('has-unread', unreadCount > 0);
}

// silent = true → NO dispara toasts (carga inicial / al abrir el panel)
async function refreshNotifications({ silent = false } = {}) {
    if (!currentUser || !notifSettings.enabled) return;
    try {
        const data = await apiRequest('/api/notifications');
        if (!data.success) return;

        const fresh = (data.notifications || []).filter(n => {
            const t = new Date(n.createdAt).getTime();
            return t > sessionStartTs && !notifiedIds.has(n.id);
        });

        notifications = data.notifications || [];
        unreadCount = data.unreadCount || 0;
        notifications.forEach(n => notifiedIds.add(n.id));
        renderBellBadge();

        if (!silent) {
            fresh.forEach(n => showNotificationToast(n));
        }
    } catch (e) {
        // Silencioso: el polling no debe molestar al usuario
    }
}

function showNotificationToast(n) {
    if (!notifSettings.enabled) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    const cleanMsg = String(n.message || '').replace(/<!--.*?-->/g, '').trim();
    toast.innerHTML = `
        <div class="toast-title">${escapeHtml(n.title)}</div>
        <div class="toast-preview">${escapeHtml(bellItemPreview(cleanMsg))}</div>
    `;
    toast.addEventListener('click', () => {
        openNotificationDetail(n.id);
        dismissToast(toast);
    });
    toastContainer.appendChild(toast);
    if (notifSettings.sound) playNotifSound();
    setTimeout(() => dismissToast(toast), 6500);
}

function dismissToast(toast) {
    if (!toast.parentNode) return;
    toast.classList.add('out');
    setTimeout(() => toast.remove(), 320);
}

function renderBellList() {
    bellList.innerHTML = '';
    bellEmpty.classList.toggle('hidden', notifications.length > 0);
    bellMarkAll.style.display = unreadCount > 0 ? '' : 'none';

    notifications.forEach(n => {
        const item = document.createElement('div');
        item.className = 'bell-item' + (n.read ? ' read' : ' unread');
        const cleanMsg = String(n.message || '').replace(/<!--.*?-->/g, '').trim();
        const taskInfo = extractTaskFromNotification(n);

        item.innerHTML = `
            <div class="bell-item-head">
                <span class="bell-item-dot"></span>
                <span class="bell-item-title">${escapeHtml(n.title)}</span>
                <span class="bell-item-date">${formatDate(n.createdAt)}</span>
            </div>
            ${expandedNotifId === n.id
                ? `<div class="bell-item-detail">${escapeHtml(cleanMsg)}</div>`
                : `<div class="bell-item-preview">${escapeHtml(bellItemPreview(cleanMsg))}</div>`}
            ${taskInfo ? `<div class="bell-item-task-badge">${PM_SVG_ARROW_RIGHT} Abrir tarea asignada</div>` : ''}
        `;
        item.addEventListener('click', () => {
            openNotificationDetail(n.id);
        });
        bellList.appendChild(item);
    });
}

function openNotificationDetail(id) {
    const target = notifications.find(n => n.id === id);
    if (target && !target.read) {
        markNotifsRead([id]);
    }
    const taskInfo = extractTaskFromNotification(target);
    if (taskInfo && taskInfo.taskId) {
        closeOverlay(bellDropdown);
        if (canUsePM()) {
            openPM();
            if (taskInfo.projectId) {
                openProjectDetail(taskInfo.projectId);
            }
            openTaskDetail(taskInfo.taskId);
        }
        return;
    }
    if (expandedNotifId === id) {
        expandedNotifId = null;
    } else {
        expandedNotifId = id;
    }
    openOverlay(bellDropdown);
    renderBellList();
}

function toggleBell() {
    if (bellDropdown.classList.contains('hidden')) {
        openOverlay(bellDropdown);
        refreshNotifications({ silent: true }).then(() => renderBellList());
    } else {
        closeOverlay(bellDropdown);
    }
}

async function markNotifsRead(ids) {
    if (!ids || ids.length === 0) return;
    try {
        await apiRequest('/api/notifications/read', {
            method: 'POST',
            body: JSON.stringify({ ids })
        });
    } catch (e) {}
    ids.forEach(id => {
        const n = notifications.find(x => x.id === id);
        if (n && !n.read) {
            n.read = true;
            if (unreadCount > 0) unreadCount--;
        }
    });
    renderBellBadge();
    renderBellList();
}

bellBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleBell();
});

bellMarkAll.addEventListener('click', async () => {
    const unread = notifications.filter(n => !n.read).map(n => n.id);
    await markNotifsRead(unread);
});

document.addEventListener('click', (e) => {
    if (!bellDropdown.classList.contains('hidden') &&
        !bellDropdown.contains(e.target) &&
        !bellWrap.contains(e.target)) {
        closeOverlay(bellDropdown);
    }
});

document.addEventListener('visibilitychange', () => {
    if (!document.hidden && currentUser && notifSettings.enabled) {
        refreshNotifications({ silent: true });
    }
});

function startNotifications() {
    stopNotifications();
    if (!currentUser) return;
    bellWrap.classList.toggle('hidden', !notifSettings.enabled);
    renderBellBadge();
    if (!notifSettings.enabled) return;
    refreshNotifications({ silent: true });
    notifPollTimer = setInterval(() => refreshNotifications({ silent: false }), 30000);
}

function stopNotifications() {
    if (notifPollTimer) {
        clearInterval(notifPollTimer);
        notifPollTimer = null;
    }
    closeOverlay(bellDropdown);
    bellWrap.classList.add('hidden');
}

notifEnabledToggle.addEventListener('change', () => {
    notifSettings.enabled = notifEnabledToggle.checked;
    saveNotifSettings();
    if (notifSettings.enabled) {
        startNotifications();
    } else {
        stopNotifications();
    }
});

notifSoundToggle.addEventListener('change', () => {
    notifSettings.sound = notifSoundToggle.checked;
    saveNotifSettings();
    if (notifSoundToggle.checked) playNotifSound();
});

const christmasUserToggle = document.getElementById('christmasUserToggle');
const christmasGlobalToggle = document.getElementById('christmasGlobalToggle');
const christmasGlobalSettingRow = document.getElementById('christmasGlobalSettingRow');
const christmasUserSettingRow = document.getElementById('christmasUserSettingRow');
const christmasGlobalStatus = document.getElementById('christmasGlobalStatus');

if (christmasUserToggle) {
    christmasUserToggle.addEventListener('change', () => {
        if (window.ChristmasSkin) {
            window.ChristmasSkin.setUserEnabled(christmasUserToggle.checked);
        }
    });
}

if (christmasGlobalToggle) {
    christmasGlobalToggle.addEventListener('change', async () => {
        const desired = christmasGlobalToggle.checked;
        if (christmasGlobalStatus) christmasGlobalStatus.textContent = 'Guardando...';
        try {
            const data = await apiRequest('/api/admin/settings/theme', {
                method: 'PUT',
                body: JSON.stringify({ christmas_skin: desired })
            });
            const saved = data && typeof data.christmas_skin === 'boolean' ? data.christmas_skin : desired;
            if (window.ChristmasSkin) {
                window.ChristmasSkin.setGlobalEnabled(saved);
            }
            if (christmasUserSettingRow) {
                christmasUserSettingRow.classList.toggle('hidden', !saved);
            }
            if (christmasGlobalStatus) {
                christmasGlobalStatus.textContent = saved ? 'Activado para todos los usuarios' : 'Desactivado globalmente';
                setTimeout(() => { if (christmasGlobalStatus) christmasGlobalStatus.textContent = ''; }, 3000);
            }
        } catch (err) {
            christmasGlobalToggle.checked = !desired;
            if (christmasGlobalStatus) christmasGlobalStatus.textContent = err.message || 'Error al guardar';
        }
    });
}

function renderNotifSettings() {
    notifEnabledToggle.checked = notifSettings.enabled;
    notifSoundToggle.checked = notifSettings.sound;
    if (window.ChristmasSkin) {
        if (christmasUserToggle) christmasUserToggle.checked = window.ChristmasSkin.isUserEnabled();
        if (christmasGlobalToggle) christmasGlobalToggle.checked = window.ChristmasSkin.isGlobalEnabled();
        if (christmasUserSettingRow) {
            christmasUserSettingRow.classList.toggle('hidden', !window.ChristmasSkin.isGlobalEnabled());
        }
    }
    if (christmasGlobalSettingRow) {
        const adminFlag = currentUser && currentUser.role === 'admin';
        christmasGlobalSettingRow.classList.toggle('hidden', !adminFlag);
    }
}

// ---------------- Ventana de configuración (tabs) ----------------
const settingsTabs = document.querySelectorAll('.settings-tab');
const PANE_TABS = { notifications: 'paneNotifications', users: 'paneUsers', announcements: 'paneAnnouncements', knowledge: 'paneKnowledge', automations: 'paneAutomations' };

function setSettingsTab(tab) {
    const isAdmin = currentUser && currentUser.role === 'admin';
    settingsTabs.forEach(btn => {
        const t = btn.dataset.tab;
        const adminOnly = t !== 'notifications';
        btn.classList.toggle('hidden', adminOnly && !isAdmin);
        btn.classList.toggle('active', t === tab);
    });
    Object.keys(PANE_TABS).forEach(key => {
        const el = document.getElementById(PANE_TABS[key]);
        if (el) el.classList.toggle('active', key === tab);
    });
    renderNotifSettings();
    if (tab === 'users') loadUsers();
    if (tab === 'announcements') loadAnnouncements();
    if (tab === 'knowledge') loadKnowledge();
    if (tab === 'automations') loadPMSettings();
}

function openSettings(tab) {
    if (!currentUser) return;
    topbarTitle.textContent = 'Configuración';
    openOverlay(adminPanel);
    setSettingsTab(tab || 'notifications');
    loadPMSettings();
}

settingsTabs.forEach(btn => btn.addEventListener('click', () => setSettingsTab(btn.dataset.tab)));

// ---------------- Ventana de usuarios (admin) ----------------
adminCloseBtn.addEventListener('click', () => {
    setChatBrandTitle();
    closeOverlay(adminPanel);
});

settingsBtn.addEventListener('click', () => openSettings('notifications'));

async function loadUsers() {
    try {
        const data = await apiRequest('/api/auth/admin/users');
        if (data.success) {
            renderUsers(data.users);
        } else {
            usersMsg.textContent = data.error || 'Error al obtener usuarios';
            usersMsg.classList.add('error');
        }
    } catch (error) {
        usersMsg.textContent = error.message;
        usersMsg.classList.add('error');
    }
}

function renderUsers(users) {
    usersTableBody.innerHTML = '';
    users.forEach(user => {
        const tr = document.createElement('tr');
        tr.className = user.isActive ? '' : 'inactive';
        const isSelf = currentUser && user.id === currentUser.id;

        const tdUser = document.createElement('td');
        tdUser.innerHTML = `<strong>${escapeHtml(user.username)}</strong>`;
        if (user.email && !user.email.endsWith('@ia-consulta.local')) {
            tdUser.innerHTML += `<br><small>${escapeHtml(user.email)}</small>`;
        }

        const tdName = document.createElement('td');
        tdName.textContent = user.fullName || '—';

        const tdRole = document.createElement('td');
        const roleSelect = document.createElement('select');
        roleSelect.className = 'admin-select admin-role-select';
        Object.keys(ROLE_LABELS).forEach(role => {
            const opt = document.createElement('option');
            opt.value = role;
            opt.textContent = ROLE_LABELS[role];
            if (role === user.role) opt.selected = true;
            roleSelect.appendChild(opt);
        });
        if (isSelf) {
            roleSelect.disabled = true;
        }
        roleSelect.addEventListener('change', async () => {
            if (roleSelect.value === user.role) return;
            const data = await apiRequest(`/api/auth/admin/users/${user.id}`, {
                method: 'PUT',
                body: JSON.stringify({ role: roleSelect.value })
            });
            if (!data.success) {
                alert(data.error || 'Error al cambiar rol');
                roleSelect.value = user.role;
            } else {
                usersMsg.textContent = `Rol de "${user.username}" actualizado a ${roleLabel(roleSelect.value)}`;
                usersMsg.classList.remove('error');
            }
        });
        tdRole.appendChild(roleSelect);

        const tdStatus = document.createElement('td');
        const statusBadge = document.createElement('span');
        statusBadge.className = `status-badge ${user.isActive ? 'active' : 'inactive'}`;
        statusBadge.textContent = user.isActive ? 'Activo' : 'Inactivo';
        tdStatus.appendChild(statusBadge);

        const tdActions = document.createElement('td');
        tdActions.className = 'admin-actions';

        const editBtn = document.createElement('button');
        editBtn.className = 'admin-btn admin-btn-edit';
        editBtn.textContent = 'Editar';
        editBtn.addEventListener('click', () => openEditWindow(user));
        tdActions.appendChild(editBtn);

        const toggleBtn = document.createElement('button');
        toggleBtn.className = 'admin-btn';
        toggleBtn.textContent = user.isActive ? 'Desactivar' : 'Activar';
        toggleBtn.disabled = isSelf;
        toggleBtn.addEventListener('click', async () => {
            if (isSelf) return;
            const data = await apiRequest(`/api/auth/admin/users/${user.id}`, {
                method: 'PUT',
                body: JSON.stringify({ isActive: !user.isActive })
            });
            if (data.success) {
                loadUsers();
            } else {
                alert(data.error || 'Error al cambiar estado');
            }
        });
        tdActions.appendChild(toggleBtn);

        if (!isSelf) {
            const delBtn = document.createElement('button');
            delBtn.className = 'admin-btn admin-btn-danger';
            delBtn.textContent = 'Eliminar';
            delBtn.addEventListener('click', async () => {
                if (!confirm(`¿Eliminar al usuario "${user.username}"? Esta acción no se puede deshacer.`)) return;
                const data = await apiRequest(`/api/auth/admin/users/${user.id}`, {
                    method: 'DELETE'
                });
                if (data.success) {
                    loadUsers();
                } else {
                    alert(data.error || 'Error al eliminar usuario');
                }
            });
            tdActions.appendChild(delBtn);
        }

        tr.appendChild(tdUser);
        tr.appendChild(tdName);
        tr.appendChild(tdRole);
        tr.appendChild(tdStatus);
        tr.appendChild(tdActions);
        usersTableBody.appendChild(tr);
    });
}

// Editar usuario (nombre/email)
function openEditWindow(user) {
    editingUserId = user.id;
    editFullName.value = user.fullName || '';
    editEmail.value = user.email && !user.email.endsWith('@ia-consulta.local') ? user.email : '';
    editUserMsg.textContent = '';
    editUserMsg.classList.remove('error', 'success');
    openOverlay(editWindow);
    editFullName.focus();
}

editUserForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!editingUserId) return;
    editUserMsg.textContent = '';

    const payload = {};
    if (editFullName.value.trim()) payload.fullName = editFullName.value.trim();
    if (editEmail.value.trim()) payload.email = editEmail.value.trim();

    if (Object.keys(payload).length === 0) {
        editUserMsg.textContent = 'No hay cambios para guardar.';
        editUserMsg.classList.add('error');
        return;
    }

    try {
        const data = await apiRequest(`/api/auth/admin/users/${editingUserId}`, {
            method: 'PUT',
            body: JSON.stringify(payload)
        });
        if (data.success) {
            editUserMsg.textContent = 'Usuario actualizado.';
            editUserMsg.classList.add('success');
            const wasSelf = currentUser && currentUser.id === editingUserId;
            loadUsers();
            setTimeout(() => {
                closeOverlay(editWindow);
                if (wasSelf) {
                    setAuth(authToken, Object.assign({}, currentUser, data.user));
                }
            }, 800);
        } else {
            editUserMsg.textContent = data.error || 'Error al actualizar usuario';
            editUserMsg.classList.add('error');
        }
    } catch (error) {
        editUserMsg.textContent = error.message;
        editUserMsg.classList.add('error');
    }
});

const editClearSessionBtn = document.getElementById('editClearSessionBtn');
if (editClearSessionBtn) {
    editClearSessionBtn.addEventListener('click', async () => {
        if (!editingUserId) return;
        if (!confirm('¿Deseas cerrar la sesión activa de este usuario para que pueda volver a iniciar sesión?')) return;
        try {
            await apiRequest(`/api/auth/admin/users/${editingUserId}/clear-session`, { method: 'POST' });
            editUserMsg.textContent = 'Sesión activa liberada correctamente.';
            editUserMsg.className = 'admin-msg success';
        } catch (err) {
            editUserMsg.textContent = err.message || 'Error al liberar sesión.';
            editUserMsg.className = 'admin-msg error';
        }
    });
}

document.querySelectorAll('[data-close="editWindow"]').forEach(btn => {
    btn.addEventListener('click', () => closeOverlay(editWindow));
});

createUserForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    createUserMsg.textContent = '';
    createUserMsg.classList.remove('error', 'success');

    const payload = {
        username: document.getElementById('newUsername').value.trim(),
        password: document.getElementById('newPassword').value,
        fullName: document.getElementById('newFullName').value.trim() || null,
        email: document.getElementById('newEmail').value.trim() || null,
        role: document.getElementById('newRole').value
    };

    try {
        const data = await apiRequest('/api/auth/admin/users', {
            method: 'POST',
            body: JSON.stringify(payload)
        });

        if (data.success) {
            createUserMsg.textContent = `Usuario "${data.user.username}" creado con rol ${roleLabel(data.user.role)}`;
            createUserMsg.classList.add('success');
            createUserForm.reset();
            loadUsers();
        } else {
            createUserMsg.textContent = data.error || 'Error al crear usuario';
            createUserMsg.classList.add('error');
        }
    } catch (error) {
        createUserMsg.textContent = error.message;
        createUserMsg.classList.add('error');
    }
});

// ---------------- Anuncios (admin) ----------------
const announcementForm = document.getElementById('announcementForm');
const annTitle = document.getElementById('annTitle');
const annMessage = document.getElementById('annMessage');
const annMsg = document.getElementById('annMsg');
const annList = document.getElementById('annList');
const annListMsg = document.getElementById('annListMsg');

announcementForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = annTitle.value.trim();
    const message = annMessage.value.trim();

    annMsg.textContent = '';
    annMsg.classList.remove('error', 'success');

    if (!title || !message) {
        annMsg.textContent = 'Completa el título y el mensaje';
        annMsg.classList.add('error');
        return;
    }

    const targetRoles = Array.from(
        document.querySelectorAll('#annRolesCheck input:checked')
    ).map(c => c.value);

    try {
        const data = await apiRequest('/api/notifications', {
            method: 'POST',
            body: JSON.stringify({ title, message, targetRoles })
        });

        if (data.success) {
            annMsg.textContent = 'Anuncio publicado.';
            annMsg.classList.add('success');
            announcementForm.reset();
            refreshNotifications({ silent: true });
            loadAnnouncements();
        } else {
            annMsg.textContent = data.error || 'Error al publicar';
            annMsg.classList.add('error');
        }
    } catch (error) {
        annMsg.textContent = error.message;
        annMsg.classList.add('error');
    }
});

function targetLabel(roles) {
    if (!roles || roles.length === 0) return 'Todos';
    return roles.map(r => ROLE_LABELS[r] || r).join(', ');
}

async function loadAnnouncements() {
    if (!currentUser || currentUser.role !== 'admin') return;
    try {
        const data = await apiRequest('/api/notifications/admin');
        if (!data.success) {
            annListMsg.textContent = data.error || 'Error obteniendo anuncios';
            annListMsg.classList.add('error');
            return;
        }
        annListMsg.textContent = '';
        annListMsg.classList.remove('error');
        annList.innerHTML = '';

        const list = data.notifications || [];
        if (list.length === 0) {
            annListMsg.textContent = 'Aún no has publicado anuncios.';
            return;
        }

        list.forEach(n => {
            const all = !n.targetRoles || n.targetRoles.length === 0;
            const item = document.createElement('div');
            item.className = 'ann-item';
            item.innerHTML = `
                <div class="ann-item-title">
                    <strong>${escapeHtml(n.title)}</strong>
                    <span>${formatDate(n.createdAt)}</span>
                </div>
                <div class="ann-item-preview">${escapeHtml(bellItemPreview(n.message))}</div>
                <span class="ann-target ${all ? 'all' : ''}">${escapeHtml(targetLabel(n.targetRoles))}</span>
            `;
            annList.appendChild(item);
        });
    } catch (error) {
        annListMsg.textContent = error.message;
        annListMsg.classList.add('error');
    }
}

// ---------------- Aprendizaje (base de conocimiento) ----------------
let kbCategories = [];
let kbItems = [];

const kbCatForm = document.getElementById('kbCatForm');
const kbCatName = document.getElementById('kbCatName');
const kbCatIcon = document.getElementById('kbCatIcon');
const kbCatMsg = document.getElementById('kbCatMsg');
const kbCatList = document.getElementById('kbCatList');
const kbFormTitle = document.getElementById('kbFormTitle');
const kbForm = document.getElementById('kbForm');
const kbEditId = document.getElementById('kbEditId');
const kbCategory = document.getElementById('kbCategory');
const kbTitle = document.getElementById('kbTitle');
const kbContent = document.getElementById('kbContent');
const kbKeywords = document.getElementById('kbKeywords');
const kbPriority = document.getElementById('kbPriority');
const kbSubmitBtn = document.getElementById('kbSubmitBtn');
const kbCancelEdit = document.getElementById('kbCancelEdit');
const kbMsg = document.getElementById('kbMsg');
const kbFilter = document.getElementById('kbFilter');
const kbList = document.getElementById('kbList');
const kbListMsg = document.getElementById('kbListMsg');

function setKbMsg(el, text, isError) {
    el.textContent = text;
    el.classList.toggle('error', !!isError);
    el.classList.toggle('success', !isError && !!text);
}

function kbCategoryById(id) {
    return kbCategories.find(c => String(c.id) === String(id)) || {};
}

async function loadKnowledge() {
    if (!currentUser || currentUser.role !== 'admin') return;
    try {
        const catsData = await apiRequest('/api/knowledge/categories');
        kbCategories = catsData.categories || [];
        renderKbCategories();
        renderKbCategorySelect();
    } catch (e) {
        setKbMsg(kbCatMsg, e.message, true);
    }
    await loadKnowledgeItems();
}

function renderKbCategories() {
    kbCatList.innerHTML = '';
    if (kbCategories.length === 0) {
        kbCatList.innerHTML = '<p class="setting-desc">Aún no hay categorías.</p>';
        return;
    }
    kbCategories.forEach(cat => {
        const chip = document.createElement('span');
        chip.className = 'kb-cat-chip';
        chip.innerHTML = `${escapeHtml(cat.name)} <button class="cat-del" title="Eliminar">&times;</button>`;
        chip.querySelector('.cat-del').addEventListener('click', () => deleteKbCategory(cat));
        kbCatList.appendChild(chip);
    });
}

function renderKbCategorySelect() {
    kbCategory.innerHTML = '';
    if (kbCategories.length === 0) {
        kbCategory.innerHTML = '<option value="">-- Crea una categoría primero --</option>';
        kbCategory.disabled = true;
        return;
    }
    kbCategory.disabled = false;
    kbCategories.forEach(cat => {
        const opt = document.createElement('option');
        opt.value = cat.id;
        opt.textContent = cat.name;
        kbCategory.appendChild(opt);
    });
}

kbCatForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = kbCatName.value.trim();
    setKbMsg(kbCatMsg, '');
    if (!name) {
        setKbMsg(kbCatMsg, 'Escribe el nombre de la categoría', true);
        return;
    }
    try {
        const data = await apiRequest('/api/admin/knowledge/categories', {
            method: 'POST',
            body: JSON.stringify({ name, icon: kbCatIcon.value.trim() || '' })
        });
        if (data.success) {
            setKbMsg(kbCatMsg, `Categoría "${data.category.name}" creada.`);
            kbCatForm.reset();
            kbCatIcon.value = 'doc';
            await loadKnowledge();
        } else {
            setKbMsg(kbCatMsg, data.error, true);
        }
    } catch (err) {
        setKbMsg(kbCatMsg, err.message, true);
    }
});

async function deleteKbCategory(cat) {
    if (!confirm(`¿Eliminar la categoría "${cat.name}"?`)) return;
    try {
        const data = await apiRequest(`/api/admin/knowledge/categories/${cat.id}`, { method: 'DELETE' });
        if (data.success) {
            setKbMsg(kbCatMsg, 'Categoría eliminada.');
            if (String(kbCategory.value) === String(cat.id)) kbForm.reset();
            await loadKnowledge();
        } else {
            setKbMsg(kbCatMsg, data.error, true);
        }
    } catch (err) {
        setKbMsg(kbCatMsg, err.message, true);
    }
}

kbForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    setKbMsg(kbMsg, '');

    const category_id = kbCategory.value;
    const title = kbTitle.value.trim();
    const content = kbContent.value.trim();
    const keywords = kbKeywords.value.trim();
    const priority = parseInt(kbPriority.value) || 0;
    const id = kbEditId.value;

    if (!category_id) {
        setKbMsg(kbMsg, 'Selecciona una categoría', true);
        return;
    }
    if (!title || !content) {
        setKbMsg(kbMsg, 'Completa el título y el contenido', true);
        return;
    }

    const payload = { category: kbCategoryById(category_id).name, title, content, keywords, priority };

    try {
        let data;
        if (id) {
            data = await apiRequest(`/api/admin/knowledge/${id}`, {
                method: 'PUT',
                body: JSON.stringify(payload)
            });
        } else {
            data = await apiRequest('/api/admin/knowledge', {
                method: 'POST',
                body: JSON.stringify(payload)
            });
        }
        if (data.success) {
            setKbMsg(kbMsg, id ? 'Conocimiento actualizado.' : 'Conocimiento guardado. La IA ya puede usarlo en el chat.');
            resetKbForm();
            await loadKnowledgeItems();
        } else {
            setKbMsg(kbMsg, data.error || 'Error al guardar', true);
        }
    } catch (err) {
        setKbMsg(kbMsg, err.message, true);
    }
});

function resetKbForm() {
    kbForm.reset();
    kbEditId.value = '';
    kbSubmitBtn.textContent = 'Guardar conocimiento';
    kbFormTitle.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;margin-right:6px;"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="16"></line><line x1="8" y1="12" x2="16" y2="12"></line></svg> Añadir conocimiento';
    kbCancelEdit.classList.add('hidden');
    const firstCat = kbCategories[0];
    if (firstCat) kbCategory.value = firstCat.id;
}

kbCancelEdit.addEventListener('click', () => {
    resetKbForm();
    setKbMsg(kbMsg, '');
});

async function loadKnowledgeItems() {
    if (!currentUser || currentUser.role !== 'admin') return;
    try {
        const data = await apiRequest('/api/admin/knowledge');
        if (!data.success) {
            setKbMsg(kbListMsg, data.error || 'Error obteniendo la base de conocimiento', true);
            return;
        }
        kbItems = data.items || [];
        renderKbList();
    } catch (err) {
        setKbMsg(kbListMsg, err.message, true);
    }
}

function renderKbList() {
    kbList.innerHTML = '';
    setKbMsg(kbListMsg, '');

    const q = (kbFilter.value || '').trim().toLowerCase();
    const filtered = q
        ? kbItems.filter(it =>
            it.title.toLowerCase().includes(q) ||
            (it.keywords || '').toLowerCase().includes(q) ||
            (it.category || '').toLowerCase().includes(q) ||
            it.content.toLowerCase().includes(q))
        : kbItems;

    if (filtered.length === 0) {
        kbListMsg.textContent = kbItems.length === 0
            ? 'Todavía no hay conocimiento. Crea una categoría y añade el primer contenido.'
            : 'Sin resultados para tu búsqueda.';
        kbListMsg.classList.remove('error');
        return;
    }

    filtered.forEach(it => {
        const item = document.createElement('div');
        item.className = 'kb-item';
        item.innerHTML = `
            <div class="kb-item-head">
                <div>
                    <div class="kb-item-title">${escapeHtml(it.title)}</div>
                    <div class="kb-item-badges">
                        <span class="kb-badge">${escapeHtml(it.category || 'Sin categoría')}</span>
                        ${parseInt(it.priority) > 0 ? `<span class="kb-badge priority-2">Prioridad ${it.priority}</span>` : ''}
                        <span class="kb-badge"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-1px;margin-right:3px;"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path></svg> ${escapeHtml(formatDate(it.updated_at))}</span>
                    </div>
                </div>
                <div class="kb-item-actions">
                    <button class="kb-btn kb-btn-edit" data-id="${it.id}">Editar</button>
                    <button class="kb-btn kb-btn-del" data-id="${it.id}">Eliminar</button>
                </div>
            </div>
            <div class="kb-item-content">${escapeHtml(it.content)}</div>
        `;
        item.querySelector('.kb-btn-edit').addEventListener('click', () => editKnowledgeItem(it));
        item.querySelector('.kb-btn-del').addEventListener('click', () => deleteKnowledgeItem(it));
        kbList.appendChild(item);
    });
}

function editKnowledgeItem(it) {
    kbEditId.value = it.id;
    kbCategory.value = it.category_id;
    kbTitle.value = it.title;
    kbContent.value = it.content;
    kbKeywords.value = it.keywords || '';
    kbPriority.value = String(it.priority || 0);
    kbSubmitBtn.textContent = 'Actualizar conocimiento';
    kbFormTitle.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;margin-right:6px;"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path></svg> Editar conocimiento';
    kbCancelEdit.classList.remove('hidden');
    setKbMsg(kbMsg, '');
    kbForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function deleteKnowledgeItem(it) {
    if (!confirm(`¿Eliminar "${it.title}"?`)) return;
    try {
        const data = await apiRequest(`/api/admin/knowledge/${it.id}`, { method: 'DELETE' });
        if (data.success) {
            if (String(kbEditId.value) === String(it.id)) resetKbForm();
            await loadKnowledgeItems();
        } else {
            setKbMsg(kbListMsg, data.error || 'Error al eliminar', true);
        }
    } catch (err) {
        setKbMsg(kbListMsg, err.message, true);
    }
}

kbFilter.addEventListener('input', renderKbList);

// Check auth on load
async function checkAuth() {
    if (authToken) {
        try {
            const data = await apiRequest('/api/auth/me');
            if (data.success) {
                setAuth(authToken, data.user);
                showHero();
            } else {
                clearAuth();
            }
        } catch (error) {
            clearAuth();
        }
    } else {
        updateUIForAuth();
    }
}

// ---------------- Event listeners ----------------
sendButton.addEventListener('click', () => sendMessage(messageInput.value));
chatSendBtn.addEventListener('click', () => sendMessage(chatInput.value));

chatMicBtn.addEventListener('click', toggleMic);
heroMicBtn.addEventListener('click', toggleMic);

messageInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage(messageInput.value);
    }
});

chatInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage(chatInput.value);
    }
});

actionBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const query = btn.getAttribute('data-query');
        sendMessage(query);
    });
});

// ---------------- Initialize ----------------
checkAuth();