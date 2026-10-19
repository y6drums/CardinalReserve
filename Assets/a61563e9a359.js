/* =========================================================
   Cardinal Reserve — shared client app
   - Nav state (sticky / over-dark)
   - Tweaks panel (vanilla, localStorage-persisted across pages)
   ========================================================= */
(function () {
  'use strict';

  // ---------- Persisted tweak state ----------
  const KEY = 'cr.tweaks.v1';
  const DEFAULTS = {
    hero: 'fullbleed',      // fullbleed | split | mosaic
    accent: 'normal',       // soft | normal | bold
    listingsCols: 2,        // 2 | 3
    pattern: 'on',          // on | off
    heroMode: 'dark'        // dark | light
  };
  function loadTweaks() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return { ...DEFAULTS };
      return { ...DEFAULTS, ...JSON.parse(raw) };
    } catch (e) { return { ...DEFAULTS }; }
  }
  function saveTweaks(t) {
    try { localStorage.setItem(KEY, JSON.stringify(t)); } catch (e) {}
  }
  function applyTweaks(t) {
    const b = document.body;
    b.dataset.heroVariant = t.hero;
    b.dataset.accent = t.accent;
    b.dataset.listingsCols = t.listingsCols;
    b.dataset.pattern = t.pattern;
    b.dataset.heroMode = t.heroMode;

    // listings grid
    document.querySelectorAll('.listings-grid').forEach(el => {
      el.classList.remove('cols-2', 'cols-3');
      el.classList.add('cols-' + t.listingsCols);
    });

    // hero variant switching (Home only)
    document.querySelectorAll('[data-hero]').forEach(el => {
      el.style.display = (el.dataset.hero === t.hero) ? '' : 'none';
    });

    // dark/light hero sections — toggle class on .page-banner / .hero-*
    document.querySelectorAll('.page-banner, .hero-section').forEach(el => {
      el.classList.toggle('as-light', t.heroMode === 'light');
    });
  }

  window.CR = window.CR || {};
  window.CR.tweaks = loadTweaks();
  window.CR.applyTweaks = applyTweaks;
  window.CR.setTweak = function (key, val) {
    window.CR.tweaks[key] = val;
    saveTweaks(window.CR.tweaks);
    applyTweaks(window.CR.tweaks);
    refreshPanel();
  };

  // ---------- Nav behavior ----------
  function initNav() {
    const nav = document.querySelector('.nav');
    if (!nav) return;
    const overDarkInitial = nav.classList.contains('over-dark');
    // Inner pages (no over-dark hero) — always solid.
    if (!overDarkInitial) nav.classList.add('solid');
    function update() {
      if (!overDarkInitial) return; // already solid, nothing to toggle
      const y = window.scrollY;
      if (y > 24) {
        nav.classList.add('solid');
        nav.classList.remove('over-dark');
      } else {
        nav.classList.remove('solid');
        nav.classList.add('over-dark');
      }
    }
    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  // ---------- Tweaks panel ----------
  let panelEl = null;
  function refreshPanel() {
    if (!panelEl) return;
    const t = window.CR.tweaks;
    panelEl.querySelectorAll('[data-opt]').forEach(btn => {
      const [k, v] = btn.dataset.opt.split(':');
      btn.classList.toggle('on', String(t[k]) === v);
    });
  }
  function buildPanel() {
    const wrap = document.createElement('div');
    wrap.className = 'tweaks-panel';
    wrap.innerHTML = `
      <div class="tp-bar">
        <div class="tp-title">
          <span class="dot"></span>
          <span>Tweaks</span>
        </div>
        <button class="tp-close" aria-label="Close">×</button>
      </div>
      <div class="tp-body">
        <div class="tp-row">
          <label>Home hero</label>
          <div class="tp-group">
            <button data-opt="hero:fullbleed">Full-bleed</button>
            <button data-opt="hero:split">Split</button>
            <button data-opt="hero:mosaic">Mosaic</button>
          </div>
        </div>
        <div class="tp-row">
          <label>Cardinal intensity</label>
          <div class="tp-group">
            <button data-opt="accent:soft">Soft</button>
            <button data-opt="accent:normal">Default</button>
            <button data-opt="accent:bold">Bold</button>
          </div>
        </div>
        <div class="tp-row">
          <label>Listings grid</label>
          <div class="tp-group">
            <button data-opt="listingsCols:2">2-column</button>
            <button data-opt="listingsCols:3">3-column</button>
          </div>
        </div>
        <div class="tp-row">
          <label>Brand pattern</label>
          <div class="tp-group">
            <button data-opt="pattern:on">On</button>
            <button data-opt="pattern:off">Off</button>
          </div>
        </div>
        <div class="tp-row">
          <label>Hero treatment</label>
          <div class="tp-group">
            <button data-opt="heroMode:dark">Dark</button>
            <button data-opt="heroMode:light">Light</button>
          </div>
        </div>
        <button class="tp-reset">Reset to defaults</button>
      </div>
    `;
    document.body.appendChild(wrap);
    panelEl = wrap;

    wrap.querySelector('.tp-close').addEventListener('click', () => {
      hidePanel();
      try { window.parent.postMessage({ type: '__edit_mode_dismissed' }, '*'); } catch (e) {}
    });
    wrap.querySelector('.tp-reset').addEventListener('click', () => {
      window.CR.tweaks = { ...DEFAULTS };
      saveTweaks(window.CR.tweaks);
      applyTweaks(window.CR.tweaks);
      refreshPanel();
    });
    wrap.querySelectorAll('[data-opt]').forEach(btn => {
      btn.addEventListener('click', () => {
        const [k, v] = btn.dataset.opt.split(':');
        const val = isNaN(Number(v)) ? v : Number(v);
        window.CR.setTweak(k, val);
      });
    });
    refreshPanel();
  }
  function showPanel() {
    if (!panelEl) buildPanel();
    panelEl.classList.add('open');
    refreshPanel();
  }
  function hidePanel() {
    if (panelEl) panelEl.classList.remove('open');
  }

  // ---------- Edit-mode host protocol ----------
  window.addEventListener('message', (e) => {
    if (!e.data || typeof e.data !== 'object') return;
    if (e.data.type === '__activate_edit_mode') showPanel();
    if (e.data.type === '__deactivate_edit_mode') hidePanel();
  });
  // Defer announcement until DOM ready
  function announce() {
    try { window.parent.postMessage({ type: '__edit_mode_available' }, '*'); } catch (e) {}
  }

  // ---------- Init ----------
  function init() {
    applyTweaks(window.CR.tweaks);
    initNav();
    announce();
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
