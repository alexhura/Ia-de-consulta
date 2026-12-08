/* ============================================================
   IA Consulta — Controlador del Skin de Navidad / Invierno
   Aislado para no interferir con la lógica principal del sistema.
   ============================================================ */
(function () {
    'use strict';

    const STORAGE_KEY = 'ia_christmas_skin_user';

    let globalEnabled = true;
    let userEnabled = true;
    try {
        userEnabled = localStorage.getItem(STORAGE_KEY) !== 'off';
    } catch (e) {
        userEnabled = true;
    }

    let canvas = null;
    let ctx = null;
    let lightsBar = null;
    let rafId = null;
    let particles = [];
    let burstParticles = [];
    let reducedMotion = false;

    try {
        reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (e) {}

    const SVG_SNOWFLAKE = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="2" y1="12" x2="22" y2="12"></line><line x1="12" y1="2" x2="12" y2="22"></line><path d="m20 16-4-4 4-4"></path><path d="m4 8 4 4-4 4"></path><path d="m16 4-4 4-4-4"></path><path d="m8 20 4-4 4 4"></path></svg>';
    const SVG_CLOSE = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>';

    const BURST_SVGS = [
        // Copo clásico de 6 puntas
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><line x1="2" y1="12" x2="22" y2="12"></line><line x1="12" y1="2" x2="12" y2="22"></line><path d="m20 16-4-4 4-4"></path><path d="m4 8 4 4-4 4"></path><path d="m16 4-4 4-4-4"></path><path d="m8 20 4-4 4 4"></path></svg>',
        // Cristal estrella
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><line x1="12" y1="2" x2="12" y2="22"></line><line x1="3.34" y1="7" x2="20.66" y2="17"></line><line x1="20.66" y1="7" x2="3.34" y2="17"></line><circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none"></circle></svg>',
        // Destello de escarcha
        '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 1.5 14.3 9.7 22.5 12 14.3 14.3 12 22.5 9.7 14.3 1.5 12 9.7 9.7Z"></path></svg>'
    ];

    function isActive() {
        return globalEnabled && userEnabled;
    }

    function ensureElements() {
        if (!document.body) return;
        if (!canvas) {
            canvas = document.getElementById('christmasSnowCanvas');
            if (!canvas) {
                canvas = document.createElement('canvas');
                canvas.id = 'christmasSnowCanvas';
                canvas.setAttribute('aria-hidden', 'true');
                document.body.appendChild(canvas);
            }
            ctx = canvas.getContext('2d');
        }
        if (!lightsBar) {
            lightsBar = document.getElementById('christmasLightsBar');
            if (!lightsBar) {
                lightsBar = document.createElement('div');
                lightsBar.id = 'christmasLightsBar';
                lightsBar.setAttribute('aria-hidden', 'true');
                const variants = ['gold', 'ice', 'red', 'green'];
                for (let i = 0; i < 18; i++) {
                    const bulb = document.createElement('span');
                    bulb.className = 'xmas-bulb xmas-bulb--' + variants[i % variants.length];
                    bulb.style.setProperty('--xmas-delay', ((i * 0.35) % 2.8).toFixed(2) + 's');
                    lightsBar.appendChild(bulb);
                }
                document.body.appendChild(lightsBar);
            }
        }
    }

    function resizeCanvas() {
        if (!canvas) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = window.innerWidth;
        const h = window.innerHeight;
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
        if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function createFlake(randomY) {
        const w = window.innerWidth || 1280;
        const h = window.innerHeight || 720;
        const speedScale = reducedMotion ? 0.45 : 1;
        return {
            x: Math.random() * w,
            y: randomY ? Math.random() * h : -10 - Math.random() * 40,
            r: 1.1 + Math.random() * 2.5,
            vy: (0.45 + Math.random() * 0.95) * speedScale,
            vx: ((Math.random() - 0.5) * 0.35) * speedScale,
            phase: Math.random() * Math.PI * 2,
            alpha: 0.25 + Math.random() * 0.55,
            crystal: Math.random() < 0.16
        };
    }

    function initParticles() {
        const count = reducedMotion ? 20 : 55;
        particles = [];
        for (let i = 0; i < count; i++) {
            particles.push(createFlake(true));
        }
    }

    function drawCrystal(x, y, r, alpha) {
        ctx.save();
        ctx.translate(x, y);
        ctx.strokeStyle = 'rgba(224, 242, 254, ' + alpha.toFixed(2) + ')';
        ctx.lineWidth = 0.9;
        for (let i = 0; i < 3; i++) {
            ctx.beginPath();
            ctx.moveTo(-r * 1.4, 0);
            ctx.lineTo(r * 1.4, 0);
            ctx.stroke();
            ctx.rotate(Math.PI / 3);
        }
        ctx.restore();
    }

    function renderLoop() {
        if (!isActive() || document.hidden || !ctx) {
            stopSnow();
            return;
        }
        const w = window.innerWidth;
        const h = window.innerHeight;
        ctx.clearRect(0, 0, w, h);

        for (let i = 0; i < particles.length; i++) {
            const p = particles[i];
            p.phase += 0.015;
            p.x += p.vx + Math.sin(p.phase) * 0.25;
            p.y += p.vy;

            if (p.y > h + 12) {
                particles[i] = createFlake(false);
                continue;
            }
            if (p.x < -10) p.x = w + 10;
            if (p.x > w + 10) p.x = -10;

            if (p.crystal) {
                drawCrystal(p.x, p.y, p.r + 1.2, p.alpha);
            } else {
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(240, 249, 255, ' + p.alpha.toFixed(2) + ')';
                ctx.fill();
            }
        }

        // Partículas temporales de ráfaga (celebraciones)
        for (let i = burstParticles.length - 1; i >= 0; i--) {
            const bp = burstParticles[i];
            bp.x += bp.vx;
            bp.y += bp.vy;
            bp.vy += 0.04;
            bp.life -= 0.012;
            if (bp.life <= 0 || bp.y > h + 20) {
                burstParticles.splice(i, 1);
                continue;
            }
            if (bp.crystal) {
                drawCrystal(bp.x, bp.y, bp.r + 1.5, bp.life * 0.9);
            } else {
                ctx.beginPath();
                ctx.arc(bp.x, bp.y, bp.r, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(224, 242, 254, ' + (bp.life * 0.85).toFixed(2) + ')';
                ctx.fill();
            }
        }

        rafId = window.requestAnimationFrame(renderLoop);
    }

    function startSnow() {
        if (!isActive() || document.hidden) return;
        ensureElements();
        resizeCanvas();
        if (particles.length === 0) initParticles();
        if (!rafId) {
            rafId = window.requestAnimationFrame(renderLoop);
        }
    }

    function stopSnow() {
        if (rafId) {
            window.cancelAnimationFrame(rafId);
            rafId = null;
        }
        burstParticles = [];
        if (ctx && canvas) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    }

    function updateControlsUI() {
        const pillBtn = document.getElementById('christmasToggleBtn');
        if (pillBtn) {
            pillBtn.classList.toggle('hidden', !globalEnabled);
            if (userEnabled) {
                pillBtn.classList.remove('is-off');
                pillBtn.innerHTML = '<span>Ocultar nieve</span>' + SVG_CLOSE;
                pillBtn.title = 'Ocultar skin navideño en tu pantalla';
            } else {
                pillBtn.classList.add('is-off');
                pillBtn.innerHTML = SVG_SNOWFLAKE + '<span>Navidad</span>';
                pillBtn.title = 'Activar skin navideño en tu pantalla';
            }
        }

        const userToggle = document.getElementById('christmasUserToggle');
        if (userToggle) userToggle.checked = userEnabled;

        const userRow = document.getElementById('christmasUserSettingRow');
        if (userRow) userRow.classList.toggle('hidden', !globalEnabled);

        const globalToggle = document.getElementById('christmasGlobalToggle');
        if (globalToggle) globalToggle.checked = globalEnabled;
    }

    function applyTheme() {
        if (!document.body) return;
        ensureElements();
        const active = isActive();
        document.body.classList.toggle('theme-christmas', active);
        if (active) {
            startSnow();
        } else {
            stopSnow();
        }
        updateControlsUI();
    }

    function setUserEnabled(val) {
        userEnabled = Boolean(val);
        try {
            localStorage.setItem(STORAGE_KEY, userEnabled ? 'on' : 'off');
        } catch (e) {}
        applyTheme();
    }

    function setGlobalEnabled(val) {
        globalEnabled = Boolean(val);
        applyTheme();
    }

    async function syncFromServer() {
        try {
            const res = await fetch('/api/settings/theme', { cache: 'no-store' });
            if (!res.ok) return;
            const data = await res.json();
            if (data && typeof data.christmas_skin === 'boolean') {
                setGlobalEnabled(data.christmas_skin);
            }
        } catch (e) {
            // Silencioso: conserva el estado actual sin afectar la app
        }
    }

    function burstSnow(count) {
        if (!isActive()) return;
        ensureElements();
        const total = Math.min(Math.max(Number(count) || 25, 5), 60);
        const w = window.innerWidth || 1280;
        const h = window.innerHeight || 720;
        for (let i = 0; i < total; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 1.2 + Math.random() * 3.5;
            burstParticles.push({
                x: w * (0.35 + Math.random() * 0.3),
                y: h * (0.35 + Math.random() * 0.2),
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 1.5,
                r: 1.5 + Math.random() * 2.5,
                life: 1,
                crystal: Math.random() < 0.45
            });
        }
        startSnow();
    }

    function renderRevisionSnowflakes(overlay, msgEl) {
        if (!overlay || !msgEl) return;
        overlay.classList.add('christmas');

        msgEl.innerHTML =
            '<span class="pm-revision-snow-icon">' + SVG_SNOWFLAKE.replace(/width="14" height="14"/, 'width="28" height="28"') + '</span>' +
            '<span>¡Estás a un paso de concluir tu tarea!</span>' +
            '<span class="pm-revision-snow-icon">' + SVG_SNOWFLAKE.replace(/width="14" height="14"/, 'width="28" height="28"') + '</span>';

        const colors = ['#ffffff', '#e0f2fe', '#bae6fd', '#7dd3fc', '#fde68a'];
        const total = reducedMotion ? 24 : 65;

        for (let i = 0; i < total; i++) {
            const flake = document.createElement('div');
            flake.className = 'pm-snowflake-burst';
            const size = 12 + Math.random() * 18;
            const tx = (Math.random() - 0.5) * 76;
            const ty = -10 - Math.random() * 48;
            const rot = (Math.random() > 0.5 ? 1 : -1) * (140 + Math.random() * 240);
            const dur = (2.3 + Math.random() * 0.9).toFixed(2);
            const delay = (Math.random() * 0.35).toFixed(2);

            flake.style.width = size.toFixed(0) + 'px';
            flake.style.height = size.toFixed(0) + 'px';
            flake.style.color = colors[Math.floor(Math.random() * colors.length)];
            flake.style.setProperty('--tx', tx.toFixed(1) + 'vw');
            flake.style.setProperty('--ty', ty.toFixed(1) + 'vh');
            flake.style.setProperty('--rot', rot.toFixed(0) + 'deg');
            flake.style.setProperty('--dur', dur + 's');
            flake.style.animationDelay = delay + 's';
            flake.innerHTML = BURST_SVGS[i % BURST_SVGS.length];

            overlay.appendChild(flake);
        }
    }

    function init() {
        applyTheme();
        const pillBtn = document.getElementById('christmasToggleBtn');
        if (pillBtn) {
            pillBtn.addEventListener('click', function () {
                setUserEnabled(!userEnabled);
            });
        }
        window.addEventListener('resize', resizeCanvas, { passive: true });
        document.addEventListener('visibilitychange', function () {
            if (document.hidden) {
                stopSnow();
            } else if (isActive()) {
                startSnow();
            }
        });
        syncFromServer();
    }

    window.ChristmasSkin = {
        isActive,
        isGlobalEnabled: () => globalEnabled,
        isUserEnabled: () => userEnabled,
        setUserEnabled,
        setGlobalEnabled,
        syncFromServer,
        burstSnow,
        renderRevisionSnowflakes,
        updateControlsUI
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
