<?php
/**
 * Plugin Name: ADL Bridge (SSO & Maintenance)
 * Plugin URI: https://alejandrohr.com
 * Description: Conecta WordPress con IA Consulta para acceso 1 clic a wp-admin (SSO firmado) y control remoto de Modo Mantenimiento (compatible con Elementor y Elementor Pro). Desarrollado por Ing. Alejandro Huerta (alejandrohr.com).
 * Version: 1.1.0
 * Author: Ing. Alejandro Huerta
 * Author URI: https://alejandrohr.com
 */

if (!defined('ABSPATH')) {
    exit;
}

define('ADL_BRIDGE_VERSION', '1.1.0');
define('ADL_BRIDGE_OPT_MAINTENANCE', 'adl_bridge_maintenance');
if (!defined('ADL_BRIDGE_SECRET')) {
    define('ADL_BRIDGE_SECRET', 'REPLACE_WITH_WP_BRIDGE_SECRET');
}

/**
 * Obtiene el secreto compartido desde constante o variable de entorno.
 */
function adl_bridge_get_secret() {
    if (defined('ADL_BRIDGE_SECRET') && ADL_BRIDGE_SECRET && ADL_BRIDGE_SECRET !== 'REPLACE_WITH_WP_BRIDGE_SECRET') {
        return (string) ADL_BRIDGE_SECRET;
    }
    $env = getenv('ADL_BRIDGE_SECRET');
    return $env ? (string) $env : '';
}

/**
 * Verifica firma HMAC-SHA256 y vigencia del timestamp.
 */
function adl_bridge_verify($payload, $sig, $ts, $max_age = 60) {
    $secret = adl_bridge_get_secret();
    if (!$secret || !is_numeric($ts) || empty($sig)) {
        return false;
    }
    if (abs(time() - (int) $ts) > (int) $max_age) {
        return false;
    }
    $expected = hash_hmac('sha256', (string) $payload, $secret);
    return hash_equals($expected, (string) $sig);
}

/**
 * Purga cachés comunes para reflejar de inmediato el modo mantenimiento.
 */
function adl_bridge_purge_caches() {
    if (function_exists('wp_cache_flush')) {
        wp_cache_flush();
    }

    // Breeze local cache & Cloudways Varnish
    if (class_exists('Breeze_PurgeCache') && method_exists('Breeze_PurgeCache', 'breeze_cache_flush')) {
        try {
            Breeze_PurgeCache::breeze_cache_flush();
        } catch (Throwable $e) {
        }
    }
    if (class_exists('Breeze_Admin')) {
        try {
            $breeze_admin = new Breeze_Admin();
            if (method_exists($breeze_admin, 'breeze_clear_all_cache')) {
                $breeze_admin->breeze_clear_all_cache();
            }
            if (method_exists($breeze_admin, 'breeze_clear_varnish')) {
                $breeze_admin->breeze_clear_varnish();
            }
        } catch (Throwable $e) {
        }
    }
    do_action('breeze_clear_all_cache');
    do_action('breeze_clear_varnish');

    // Purga directa HTTP PURGE a Cloudways Varnish (independiente de is_admin)
    $home = function_exists('home_url') ? home_url('/') : '';
    $parsed = $home ? parse_url($home) : [];
    $host = !empty($parsed['host']) ? $parsed['host'] : (isset($_SERVER['HTTP_HOST']) ? $_SERVER['HTTP_HOST'] : '');
    if ($host) {
        $varnish_ip = '127.0.0.1';
        if (class_exists('Breeze_Options_Reader') && method_exists('Breeze_Options_Reader', 'get_option_value')) {
            try {
                $v = Breeze_Options_Reader::get_option_value('breeze-varnish-server-ip');
                if (!empty($v) && is_string($v)) {
                    $varnish_ip = trim($v);
                }
            } catch (Throwable $e) {
            }
        }
        $hosts = [$host];
        if (stripos($host, 'www.') === 0) {
            $hosts[] = substr($host, 4);
        } else {
            $hosts[] = 'www.' . $host;
        }
        foreach (array_unique($hosts) as $h) {
            foreach (['http://', 'https://'] as $scheme) {
                wp_remote_request($scheme . $varnish_ip . '/.*', [
                    'method'    => 'PURGE',
                    'timeout'   => 3,
                    'sslverify' => false,
                    'headers'   => [
                        'Host'       => $h,
                        'User-Agent' => 'ADL-Bridge/1.0',
                    ],
                ]);
            }
        }
    }

    do_action('litespeed_purge_all');
    if (class_exists('\Elementor\Plugin')) {
        try {
            $el = \Elementor\Plugin::$instance;
            if ($el && isset($el->files_manager) && method_exists($el->files_manager, 'clear_cache')) {
                $el->files_manager->clear_cache();
            }
        } catch (Throwable $e) {
        }
    }
    if (function_exists('rocket_clean_domain')) {
        rocket_clean_domain();
    }
    if (function_exists('wp_cache_clear_cache')) {
        wp_cache_clear_cache();
    }
    if (function_exists('w3tc_flush_all')) {
        w3tc_flush_all();
    }
}

/**
 * Lee el estado actual del Modo Mantenimiento nativo de Elementor / Elementor Pro.
 */
function adl_bridge_get_elementor_state() {
    $mode   = (string) get_option('elementor_maintenance_mode_mode', '');
    $tpl_id = (int) get_option('elementor_maintenance_mode_template_id', 0);
    $active = in_array($mode, ['maintenance', 'coming_soon'], true);
    $has_tpl = ($tpl_id > 0 && get_post_status($tpl_id) === 'publish');
    return [
        'active'       => $active,
        'mode'         => $mode,
        'template_id'  => $tpl_id,
        'has_template' => $has_tpl,
    ];
}

/**
 * Lee parámetros de entrada en POST (soporta JSON y form-urlencoded).
 */
function adl_bridge_read_body() {
    $raw = file_get_contents('php://input');
    if ($raw && is_string($raw)) {
        $decoded = json_decode($raw, true);
        if (is_array($decoded)) {
            return $decoded;
        }
    }
    return $_POST;
}

/**
 * Busca el usuario objetivo o el primer administrador disponible.
 */
function adl_bridge_resolve_admin($target = '') {
    $target = sanitize_text_field((string) $target);
    if ($target !== '') {
        $u = get_user_by('login', $target);
        if (!$u && strpos($target, '@') !== false) {
            $u = get_user_by('email', $target);
        }
        if ($u && user_can($u, 'manage_options')) {
            return $u;
        }
    }
    $admins = get_users([
        'role'    => 'administrator',
        'number'  => 1,
        'orderby' => 'ID',
        'order'   => 'ASC',
    ]);
    if (!empty($admins)) {
        return $admins[0];
    }
    if ($target !== '') {
        $fallback = get_user_by('login', $target) ?: get_user_by('email', $target);
        if ($fallback) {
            return $fallback;
        }
    }
    return null;
}

/**
 * Ejecuta acción ?adl_bridge=status|maintenance|sso.
 */
function adl_bridge_dispatch($action, $params = []) {
    if ($action === 'status') {
        $ts  = isset($params['ts']) ? $params['ts'] : '';
        $sig = isset($params['sig']) ? $params['sig'] : '';
        if (!adl_bridge_verify('status|' . $ts, $sig, $ts, 60)) {
            status_header(403);
            nocache_headers();
            wp_send_json(['ok' => false, 'error' => 'invalid_signature']);
        }
        $opt       = get_option(ADL_BRIDGE_OPT_MAINTENANCE, ['enabled' => false, 'reason' => '']);
        $bridge_on = !empty($opt['enabled']);
        $el        = adl_bridge_get_elementor_state();
        $is_maint  = ($bridge_on || $el['active']);
        $source    = $el['active'] ? ('elementor_' . $el['mode']) : ($bridge_on ? 'adl_bridge' : 'none');

        nocache_headers();
        wp_send_json([
            'ok'          => true,
            'maintenance' => $is_maint,
            'source'      => $source,
            'reason'      => isset($opt['reason']) ? (string) $opt['reason'] : '',
            'version'     => ADL_BRIDGE_VERSION,
            'site'        => home_url(),
        ]);
    }

    if ($action === 'maintenance') {
        $enabled_raw = isset($params['enabled']) ? (string) $params['enabled'] : '';
        $enabled     = ($enabled_raw === '1' || $enabled_raw === 'true');
        $flag        = $enabled ? '1' : '0';
        $ts          = isset($params['ts']) ? $params['ts'] : '';
        $sig         = isset($params['sig']) ? $params['sig'] : '';
        $reason      = isset($params['reason']) ? sanitize_text_field((string) $params['reason']) : '';

        if (!adl_bridge_verify('maintenance|' . $flag . '|' . $ts, $sig, $ts, 60)) {
            status_header(403);
            nocache_headers();
            wp_send_json(['ok' => false, 'error' => 'invalid_signature']);
        }

        $prev_opt = get_option(ADL_BRIDGE_OPT_MAINTENANCE, []);
        if (!is_array($prev_opt)) {
            $prev_opt = [];
        }
        $el = adl_bridge_get_elementor_state();
        $source = 'none';

        if (!$enabled) {
            // Desactivar tanto Elementor Maintenance/Coming Soon como ADL Bridge
            if ($el['active']) {
                $prev_opt['prev_elementor_mode'] = $el['mode'];
                update_option('elementor_maintenance_mode_mode', '');
            }
            $state = array_merge($prev_opt, [
                'enabled'    => false,
                'reason'     => $reason,
                'updated_at' => gmdate('c'),
            ]);
            update_option(ADL_BRIDGE_OPT_MAINTENANCE, $state, true);
        } else {
            // Activar: si Elementor está activo y tiene plantilla publicada, usar Elementor Maintenance Mode (503)
            $has_elementor = defined('ELEMENTOR_VERSION') || class_exists('\Elementor\Plugin');
            if ($has_elementor && $el['has_template']) {
                update_option('elementor_maintenance_mode_mode', 'maintenance');
                if (get_option('elementor_maintenance_mode_exclude_mode', '') === '') {
                    update_option('elementor_maintenance_mode_exclude_mode', 'logged_in');
                }
                $state = array_merge($prev_opt, [
                    'enabled'    => false,
                    'reason'     => $reason,
                    'updated_at' => gmdate('c'),
                ]);
                update_option(ADL_BRIDGE_OPT_MAINTENANCE, $state, true);
                $source = 'elementor_maintenance';
            } else {
                $state = array_merge($prev_opt, [
                    'enabled'    => true,
                    'reason'     => $reason,
                    'updated_at' => gmdate('c'),
                ]);
                update_option(ADL_BRIDGE_OPT_MAINTENANCE, $state, true);
                $source = 'adl_bridge';
            }
        }

        adl_bridge_purge_caches();

        nocache_headers();
        wp_send_json([
            'ok'          => true,
            'maintenance' => $enabled,
            'source'      => $source,
            'version'     => ADL_BRIDGE_VERSION,
            'reason'      => $reason,
            'site'        => home_url(),
        ]);
    }

    if ($action === 'sso') {
        $user  = isset($params['user']) ? (string) $params['user'] : '';
        $ts    = isset($params['ts']) ? $params['ts'] : '';
        $nonce = isset($params['nonce']) ? preg_replace('/[^a-zA-Z0-9_-]/', '', (string) $params['nonce']) : '';
        $sig   = isset($params['sig']) ? $params['sig'] : '';

        if (strlen($nonce) < 8 || !adl_bridge_verify('sso|' . $user . '|' . $ts . '|' . $nonce, $sig, $ts, 30)) {
            status_header(403);
            nocache_headers();
            wp_die('Enlace SSO inválido o expirado. Vuelve a intentarlo desde Project Manager.', 'Acceso denegado', ['response' => 403]);
        }

        $transient_key = 'adl_sso_used_' . $nonce;
        if (get_transient($transient_key)) {
            status_header(403);
            nocache_headers();
            wp_die('Este enlace de acceso ya fue utilizado.', 'Enlace expirado', ['response' => 403]);
        }
        set_transient($transient_key, 1, 120);

        $wp_user = adl_bridge_resolve_admin($user);
        if (!$wp_user) {
            wp_die('No se encontró un usuario administrador disponible en este sitio.', 'Error SSO', ['response' => 404]);
        }

        wp_set_current_user($wp_user->ID, $wp_user->user_login);
        wp_set_auth_cookie($wp_user->ID, true, is_ssl());
        do_action('wp_login', $wp_user->user_login, $wp_user);

        nocache_headers();
        wp_safe_redirect(admin_url());
        exit;
    }
}

/**
 * Hook temprano en init (?adl_bridge=status|maintenance|sso).
 */
add_action('init', function () {
    if (!isset($_GET['adl_bridge'])) {
        return;
    }
    $action = sanitize_key((string) $_GET['adl_bridge']);
    if (!in_array($action, ['status', 'maintenance', 'sso'], true)) {
        return;
    }

    if ($action === 'maintenance') {
        if (strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
            status_header(405);
            wp_send_json(['ok' => false, 'error' => 'method_not_allowed']);
        }
        $body = adl_bridge_read_body();
        adl_bridge_dispatch('maintenance', $body);
    }

    adl_bridge_dispatch($action, $_GET);
}, 1);

/**
 * Endpoints REST opcionales (/wp-json/adl-bridge/v1/...).
 */
add_action('rest_api_init', function () {
    register_rest_route('adl-bridge/v1', '/status', [
        'methods'             => 'GET',
        'permission_callback' => '__return_true',
        'callback'            => function ($request) {
            adl_bridge_dispatch('status', $request->get_params());
        },
    ]);
    register_rest_route('adl-bridge/v1', '/maintenance', [
        'methods'             => 'POST',
        'permission_callback' => '__return_true',
        'callback'            => function ($request) {
            adl_bridge_dispatch('maintenance', $request->get_params());
        },
    ]);
});

/**
 * Renderiza la pantalla pública de Modo Mantenimiento (HTTP 503).
 */
add_action('template_redirect', function () {
    $opt = get_option(ADL_BRIDGE_OPT_MAINTENANCE, ['enabled' => false, 'reason' => '']);
    if (empty($opt['enabled'])) {
        return;
    }

    if (
        is_admin() ||
        current_user_can('manage_options') ||
        (function_exists('wp_doing_ajax') && wp_doing_ajax()) ||
        (defined('REST_REQUEST') && REST_REQUEST) ||
        isset($_REQUEST['adl_bridge'])
    ) {
        return;
    }

    $script = isset($_SERVER['SCRIPT_NAME']) ? basename((string) $_SERVER['SCRIPT_NAME']) : '';
    $uri    = isset($_SERVER['REQUEST_URI']) ? (string) $_SERVER['REQUEST_URI'] : '';
    if ($script === 'wp-login.php' || strpos($uri, 'wp-login.php') !== false) {
        return;
    }

    $site_name = get_bloginfo('name') ?: 'Our Website';
    $reason    = !empty($opt['reason'])
        ? (string) $opt['reason']
        : "We are currently performing scheduled maintenance. We'll be back shortly.";

    if (!defined('DONOTCACHEPAGE')) {
        define('DONOTCACHEPAGE', true);
    }
    if (!defined('DONOTCACHEOBJECT')) {
        define('DONOTCACHEOBJECT', true);
    }
    if (!defined('LSCACHE_NO_CACHE')) {
        define('LSCACHE_NO_CACHE', true);
    }

    status_header(503);
    header('Retry-After: 3600');
    header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
    header('Pragma: no-cache');
    header('Content-Type: text/html; charset=utf-8');
    ?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="robots" content="noindex, nofollow">
    <title><?php echo esc_html($site_name); ?> — Scheduled Maintenance</title>
    <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 24px;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            background: linear-gradient(135deg, #0b1120 0%, #111827 55%, #1e293b 100%);
            color: #f8fafc;
        }
        .card {
            max-width: 520px;
            width: 100%;
            background: rgba(255, 255, 255, 0.04);
            border: 1px solid rgba(255, 255, 255, 0.12);
            border-radius: 18px;
            padding: 40px 32px;
            text-align: center;
            box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);
            backdrop-filter: blur(14px);
        }
        .icon-wrap {
            width: 64px;
            height: 64px;
            margin: 0 auto 22px;
            border-radius: 16px;
            display: flex;
            align-items: center;
            justify-content: center;
            background: rgba(56, 189, 248, 0.12);
            border: 1px solid rgba(56, 189, 248, 0.35);
            color: #38bdf8;
        }
        .badge {
            display: inline-block;
            font-size: 11px;
            font-weight: 700;
            letter-spacing: 1.4px;
            text-transform: uppercase;
            color: #38bdf8;
            background: rgba(56, 189, 248, 0.1);
            border: 1px solid rgba(56, 189, 248, 0.25);
            padding: 4px 12px;
            border-radius: 999px;
            margin-bottom: 16px;
        }
        h1 {
            font-size: 26px;
            font-weight: 700;
            margin-bottom: 12px;
            color: #ffffff;
        }
        p {
            font-size: 15px;
            line-height: 1.65;
            color: #cbd5e1;
        }
        .site-footer {
            margin-top: 28px;
            padding-top: 18px;
            border-top: 1px solid rgba(255, 255, 255, 0.08);
            font-size: 13px;
            color: #94a3b8;
        }
    </style>
</head>
<body>
    <main class="card">
        <div class="icon-wrap" aria-hidden="true">
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"></path>
            </svg>
        </div>
        <div class="badge">Maintenance Mode</div>
        <h1>We'll be back soon</h1>
        <p><?php echo esc_html($reason); ?></p>
        <div class="site-footer"><?php echo esc_html($site_name); ?></div>
    </main>
</body>
</html>
    <?php
    exit;
}, 1);
