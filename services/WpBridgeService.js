// Desarrollado por: Ing. Alejandro Huerta — https://alejandrohr.com
import crypto from 'node:crypto';

function normalizeSiteUrl(rawUrl) {
  let url = String(rawUrl || '').trim();
  if (!url) return '';
  if (!/^https?:\/\//i.test(url)) {
    url = 'https://' + url;
  }
  return url
    .replace(/\/+$/, '')
    .replace(/\/(wp-admin|wp-login\.php).*$/i, '');
}

function getSecret() {
  return (process.env.WP_BRIDGE_SECRET || '').trim();
}

function isConfigured() {
  return Boolean(getSecret());
}

function sign(payload) {
  const secret = getSecret();
  if (!secret) throw new Error('WP_BRIDGE_SECRET no configurado');
  return crypto.createHmac('sha256', secret).update(String(payload)).digest('hex');
}

function buildSsoUrl(siteUrl, wpUser = '') {
  const base = normalizeSiteUrl(siteUrl);
  if (!base) throw new Error('URL del sitio inválida');
  const user = String(wpUser || '').trim();
  const ts = Math.floor(Date.now() / 1000);
  const nonce = crypto.randomBytes(12).toString('hex');
  const sig = sign(`sso|${user}|${ts}|${nonce}`);
  return `${base}/?adl_bridge=sso&user=${encodeURIComponent(user)}&ts=${ts}&nonce=${nonce}&sig=${sig}`;
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 4500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal
    });
  } finally {
    clearTimeout(timer);
  }
}

async function checkStatus(siteUrl, timeoutMs = 4500) {
  const base = normalizeSiteUrl(siteUrl);
  if (!base) return { available: false, reason: 'invalid_url' };
  if (!isConfigured()) return { available: false, reason: 'not_configured' };

  const ts = Math.floor(Date.now() / 1000);
  const sig = sign(`status|${ts}`);
  const target = `${base}/?adl_bridge=status&ts=${ts}&sig=${sig}`;

  try {
    const res = await fetchWithTimeout(target, {
      method: 'GET',
      headers: { Accept: 'application/json' }
    }, timeoutMs);

    const text = await res.text();
    let data = null;
    try {
      data = JSON.parse(text);
    } catch (e) {
      data = null;
    }

    if (res.ok && data && data.ok === true) {
      return {
        available: true,
        maintenance: Boolean(data.maintenance),
        reason: data.reason || '',
        version: data.version || '1.0.0',
        site: data.site || base
      };
    }

    if (res.status === 403 && data && data.error === 'invalid_signature') {
      return { available: false, reason: 'invalid_secret' };
    }
    return { available: false, reason: `http_${res.status || 0}` };
  } catch (err) {
    return {
      available: false,
      reason: err && err.name === 'AbortError' ? 'timeout' : 'network_error',
      error: err && err.message
    };
  }
}

async function setMaintenance(siteUrl, enabled, reason = '', timeoutMs = 8000) {
  const base = normalizeSiteUrl(siteUrl);
  if (!base) {
    return { ok: false, error: 'URL del sitio inválida.' };
  }
  if (!isConfigured()) {
    return {
      ok: false,
      notConfigured: true,
      error: 'WP_BRIDGE_SECRET no está configurado en el servidor.'
    };
  }

  const ts = Math.floor(Date.now() / 1000);
  const enabledFlag = enabled ? '1' : '0';
  const sig = sign(`maintenance|${enabledFlag}|${ts}`);
  const body = new URLSearchParams({
    enabled: enabledFlag,
    reason: String(reason || '').trim(),
    ts: String(ts),
    sig
  }).toString();

  try {
    const res = await fetchWithTimeout(`${base}/?adl_bridge=maintenance`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Accept: 'application/json'
      },
      body
    }, timeoutMs);

    const text = await res.text();
    let data = null;
    try {
      data = JSON.parse(text);
    } catch (e) {
      data = null;
    }

    if (res.ok && data && data.ok === true) {
      return {
        ok: true,
        maintenance: Boolean(data.maintenance),
        reason: data.reason || '',
        site: data.site || base
      };
    }

    if (res.status === 403 && data && data.error === 'invalid_signature') {
      return {
        ok: false,
        invalidSecret: true,
        error: 'Firma rechazada por el sitio WordPress (verifica que ADL_BRIDGE_SECRET coincida con WP_BRIDGE_SECRET).'
      };
    }

    return {
      ok: false,
      pluginMissing: true,
      error: 'El plugin ADL Bridge no respondió en este sitio (verifica que esté instalado y con la misma clave).'
    };
  } catch (err) {
    return {
      ok: false,
      pluginMissing: true,
      error: `No se pudo conectar con ${base}: ${err && err.message ? err.message : 'error de red'}`
    };
  }
}

export const wpBridgeService = {
  normalizeSiteUrl,
  isConfigured,
  buildSsoUrl,
  checkStatus,
  setMaintenance
};
