// PAX TERRA · Main Application Controller (Build PAX-2026.11.29-R14)
// Architecture:
// 1. P0 Decoupled Startup: Core Route Data, Schedule, i18n & All UI Events initialize BEFORE any 3D/GPU context!
// 2. Layer-Isolated Rendering: Globe, 3D Overlay & Ocean Sanctuary handle errors independently + Illustrated Route Fallback.
// 3. P1 Scene State Machine: Single active transition token, Cancel support, First-Frame verification & Pre-Ocean Station Return.
// 4. P1/P2 Classroom UX: 320px–1920px Responsive HUD, Taipei 101 3-Stop Presets + Skip Flight, Ocean Species Tasks, WCAG Keyboard & Reduce Motion.

import { GLOBAL_WAYPOINTS, UI_I18N, NeuralVoiceEngine, CANVA_DESIGN_URL } from './routeData.js?v=oscar14';
import { buildFull365WorldSchedule, computeSevenDayForecast } from './world365Route.js?v=oscar14';
import { getLandmark4KShowcaseMeta } from './architecturalEngine3d.js?v=oscar14';
import { Canvas3DWorldEngine } from './canvasFallbackGlobe.js?v=oscar14';
import { CesiumThreeWorldEngine } from './cesiumThreeBridge.js?v=oscar14';
import { OceanSanctuaryViewport, OCEAN_SPECIES_CATALOG } from './oceanSanctuary3d.js?v=oscar14';
import { SacredCathedralAudio } from './sacredAudio.js?v=oscar14';

export const PAX_BUILD_VERSION = 'PAX-2026.11.29-R14';

function probeWebGLCapabilities(diagOut) {
  const params = new URLSearchParams(window.location.search || '');
  const forceNoWebGL = params.get('nowebgl') === '1' || Boolean(window.__FORCE_NO_WEBGL);
  const failGlobe = params.get('failglobe') === '1';
  const failOverlay = params.get('failoverlay') === '1';

  if (forceNoWebGL) {
    diagOut.lastError = 'Simulated WebGL disabled (nowebgl=1)';
    return { supported: false, dualContext: false, failGlobe, failOverlay };
  }

  try {
    const opts = { alpha: true, antialias: false, powerPreference: 'default', failIfMajorPerformanceCaveat: false };
    const c1 = document.createElement('canvas');
    c1.width = c1.height = 1;
    c1.addEventListener('webglcontextcreationerror', (e) => {
      diagOut.lastError = `webglcontextcreationerror: ${e.statusMessage || 'GPU disabled'}`;
    }, { once: true });

    const gl1 = c1.getContext('webgl2', opts) || c1.getContext('webgl', opts) || c1.getContext('experimental-webgl', opts);
    if (!gl1) {
      if (!diagOut.lastError) diagOut.lastError = 'WebGL context creation returned null';
      return { supported: false, dualContext: false, failGlobe, failOverlay };
    }

    const c2 = document.createElement('canvas');
    c2.width = c2.height = 1;
    const gl2 = c2.getContext('webgl2', opts) || c2.getContext('webgl', opts) || c2.getContext('experimental-webgl', opts);
    const hasDual = Boolean(gl2);

    try { gl2?.getExtension('WEBGL_lose_context')?.loseContext(); } catch (e) {}
    try { gl1?.getExtension('WEBGL_lose_context')?.loseContext(); } catch (e) {}

    return { supported: true, dualContext: hasDual, failGlobe, failOverlay };
  } catch (err) {
    diagOut.lastError = String(err?.message || err);
    return { supported: false, dualContext: false, failGlobe, failOverlay };
  }
}

class PaxTerraApp {
  constructor() {
    this.bootStartMs = performance.now();
    this.lang = 'en';
    this.cameraMode = 'globe';
    this.timeMode = 'showcase';
    this.isPlayingRoute = true;
    this.speedMultiplier = 1.0;
    this.reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches || false;
    this.focusMode = false;
    this.cardCollapsed = window.innerWidth <= 440; // Auto-compact on small portrait phones so map is clear!
    this.globalMuted = false;

    this.routeProgress = 0.0;
    this.orbitLap = 1;
    this.activeWaypointIndex = -1;
    this._preOceanWaypointIdx = 0;
    this._transitionSeq = 0;
    this._activeTransitionTimer = null;
    this._lastTriggerEl = null;
    this._retrying3D = false;

    this.scheduleFilter = 'all';
    this.full365Schedule = buildFull365WorldSchedule();
    this.frameIntervalsMs = [];

    // Structured Diagnostics (Zero precise user GPS stored!)
    this.diagnostics = {
      buildVersion: PAX_BUILD_VERSION,
      mode: 'booting',
      stages: {
        coreUI: 'pending',
        globe: 'pending',
        overlay3D: 'pending',
        ocean: 'ready',
        firstFrame: 'pending'
      },
      timingsMs: {
        coreUiReady: 0,
        firstSceneFrame: null,
        lastSceneSwitch: null
      },
      fps: 60,
      p95FrameMs: 16.7,
      lastError: null
    };
    window.__PAX_DIAGNOSTICS = this.diagnostics;

    // PHASE 1 (P0): Start GPU-Independent Core Data, Audio/Voice Controllers, UI Events & First Station Card FIRST!
    this.userLocation = this._inferInitialLocation();
    this.audio = new SacredCathedralAudio();
    this.voice = new NeuralVoiceEngine((isSpeaking) => {
      this.audio.setVoiceDucking(isSpeaking);
      document.getElementById('voiceWave')?.classList.toggle('speaking', isSpeaking);
    });

    this._initSnowOverlay();
    this._buildOceanSpeciesUI();
    this._bindUI();
    this._syncCardCollapseUI();
    this._syncReduceMotionUI();
    this.applyLanguage('en');
    this._activateWaypoint(0, false, true);
    this._updateClockAndProgress(0);

    this.diagnostics.stages.coreUI = 'ready';
    this.diagnostics.timingsMs.coreUiReady = Math.round(performance.now() - this.bootStartMs);

    // PHASE 2: Start Layer-Isolated Globe, 3D Overlay & Ocean Viewport (Failures isolated per layer!)
    this._initVisualEngines(false);

    this._lastTimeMs = performance.now();
    this._elapsedSec = 0;
    this._animate = this._animate.bind(this);
    requestAnimationFrame(this._animate);
  }

  _inferInitialLocation() {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (/Taipei/i.test(tz)) return { name: 'Taiwan (臺灣)', lat: 25.0339, lon: 121.5645 };
    if (/Tokyo/i.test(tz)) return { name: 'Tokyo, Japan', lat: 35.6586, lon: 139.7454 };
    if (/Helsinki/i.test(tz)) return { name: 'Finland', lat: 60.1699, lon: 24.9384 };
    return { name: 'Taiwan · Taipei', lat: 25.0339, lon: 121.5645 };
  }

  _onMapPinClicked(clickedIdx) {
    this._unlockSensoryOnFirstGesture();
    const wp = GLOBAL_WAYPOINTS[clickedIdx];
    if (!wp) return;
    this.routeProgress = wp.curveU ?? (clickedIdx / (GLOBAL_WAYPOINTS.length - 1));
    this._activateWaypoint(clickedIdx, true);
    if (wp.type === 'ocean') {
      this.setCameraMode('ocean');
    } else {
      this._flyToStationCloseUp(wp);
    }
  }

  _disposeCurrentWorld() {
    if (!this.world) return;
    try {
      if (this.world.renderer) {
        this.world.renderer.dispose();
        this.world.renderer.forceContextLoss?.();
      }
    } catch (e) {}
    try {
      if (this.world.viewer && !this.world.isFallbackGlobe && this.world.viewer.destroy && !this.world.viewer.isDestroyed?.()) {
        this.world.viewer.destroy();
      }
    } catch (e) {}
    const cDiv = document.getElementById('cesium-container');
    const tDiv = document.getElementById('three-overlay-container');
    if (cDiv) cDiv.innerHTML = '';
    if (tDiv) { tDiv.innerHTML = ''; tDiv.style.pointerEvents = 'none'; }
    this.world = null;
  }

  _activateIllustratedFallback(reason = '') {
    if (reason) this.diagnostics.lastError = reason;
    this._disposeCurrentWorld();
    this.world = new Canvas3DWorldEngine(
      'cesium-container',
      'three-overlay-container',
      GLOBAL_WAYPOINTS,
      (idx) => this._onMapPinClicked(idx)
    );
    this.world.setReduceMotion(this.reduceMotion);
    this.world.setActiveStationIndex(Math.max(0, this.activeWaypointIndex));
    this.diagnostics.mode = 'illustrated_route';
    this.diagnostics.stages.globe = 'illustrated_2d';
    this.diagnostics.stages.overlay3D = 'illustrated_2d';

    this.world.requestNextFrameCallback(() => {
      if (this.diagnostics.timingsMs.firstSceneFrame === null) {
        this.diagnostics.timingsMs.firstSceneFrame = Math.round(performance.now() - this.bootStartMs);
      }
      this.diagnostics.stages.firstFrame = 'ready';
      this._refreshEngineStatusUI();
    });

    // Preserve active station camera position on fallback!
    if (this.activeWaypointIndex > 0) {
      const wp = GLOBAL_WAYPOINTS[this.activeWaypointIndex];
      if (wp) this.world.flyToLocation(wp.lon, wp.lat, 1200, -20, -18, 0.0);
    }
    this._refreshEngineStatusUI();
  }

  _initVisualEngines(isManualRetry = false) {
    if (!this.oceanViewport) {
      this.oceanViewport = new OceanSanctuaryViewport('ocean-sanctuary-container', (sp) => {
        this._renderSelectedOceanSpecies(sp);
      });
    }

    const caps = probeWebGLCapabilities(this.diagnostics);
    if (!caps.supported && !isManualRetry) {
      this._activateIllustratedFallback(this.diagnostics.lastError || 'WebGL unavailable');
      return;
    }

    // If user clicked "Retry 3D", allow testing actual WebGL unless ?nowebgl=1 is still forced in URL
    const urlForcesNoWebGL = new URLSearchParams(window.location.search || '').get('nowebgl') === '1';
    if (urlForcesNoWebGL) {
      this._activateIllustratedFallback('WebGL disabled via URL parameter (nowebgl=1)');
      return;
    }

    this._disposeCurrentWorld();
    try {
      this.world = new CesiumThreeWorldEngine(
        'cesium-container',
        'three-overlay-container',
        GLOBAL_WAYPOINTS,
        (idx) => this._onMapPinClicked(idx),
        null,
        {
          allowDualWebGL: caps.dualContext,
          failGlobe: caps.failGlobe,
          failOverlay: caps.failOverlay
        }
      );
      this.world.setReduceMotion(this.reduceMotion);
      this.world.setActiveStationIndex(Math.max(0, this.activeWaypointIndex));

      this.diagnostics.stages.globe = this.world.isFallbackGlobe ? 'single_webgl_sphere' : 'cesium_satellite';
      this.diagnostics.stages.overlay3D = this.world.overlayAvailable ? 'three_3d_ready' : 'degraded_cesium_only';
      if (this.world.overlayError) this.diagnostics.lastError = this.world.overlayError;
      this.diagnostics.mode = this.world.overlayAvailable
        ? (this.world.isFallbackGlobe ? 'single_webgl_3d' : 'full_3d')
        : 'cesium_globe_only';

      this.world.requestNextFrameCallback(() => {
        if (this.diagnostics.timingsMs.firstSceneFrame === null) {
          this.diagnostics.timingsMs.firstSceneFrame = Math.round(performance.now() - this.bootStartMs);
        }
        this.diagnostics.stages.firstFrame = 'ready';
        this._refreshEngineStatusUI();
      });

      // Listen for runtime WebGL context loss & restoration without losing station/language/playback state!
      const glCanvas = this.world.renderer?.domElement || document.querySelector('#cesium-container canvas');
      if (glCanvas) {
        glCanvas.addEventListener('webglcontextlost', (e) => {
          e.preventDefault();
          const savedDay = this.world?.isDayMode || false;
          this._activateIllustratedFallback('Runtime webglcontextlost');
          this.world.setDayNightMode(savedDay);
        }, { once: true });
      }

      if (isManualRetry && this.activeWaypointIndex >= 0) {
        const wp = GLOBAL_WAYPOINTS[this.activeWaypointIndex];
        if (wp && wp.type !== 'ocean') this._flyToStationCloseUp(wp);
      }
      this._refreshEngineStatusUI();
    } catch (err) {
      this._activateIllustratedFallback(String(err?.message || err));
    }
  }

  _refreshEngineStatusUI() {
    const badge = document.getElementById('engineStatusBadge');
    const illusBanner = document.getElementById('illustratedModeBanner');
    const diagEl = document.getElementById('diagSummaryLine');
    const isZh = this.lang === 'zh-TW';

    const isIllustrated = this.diagnostics.mode === 'illustrated_route';
    illusBanner?.classList.toggle('hidden', !isIllustrated);

    if (badge) {
      if (this.cameraMode === 'ocean') {
        badge.textContent = this.oceanViewport?.assetFailed
          ? (isZh ? '▣ 海洋圖文' : '▣ Ocean Guide')
          : (isZh ? '● 海洋聖域' : '● Ocean');
      } else if (isIllustrated) {
        badge.textContent = isZh ? '▣ 圖文航線' : '▣ Illustrated';
      } else if (this.diagnostics.mode === 'cesium_globe_only') {
        badge.textContent = isZh ? '◐ 衛星地球' : '◐ Globe Only';
      } else {
        badge.textContent = isZh ? '● 3D 就緒' : '● 3D Ready';
      }
    }

    if (diagEl) {
      const tUi = this.diagnostics.timingsMs.coreUiReady;
      const t3d = this.diagnostics.timingsMs.firstSceneFrame ?? '—';
      const tSw = this.diagnostics.timingsMs.lastSceneSwitch ?? '—';
      diagEl.textContent =
        `Build: ${PAX_BUILD_VERSION} | Mode: ${this.diagnostics.mode} | Globe: ${this.diagnostics.stages.globe} | Overlay: ${this.diagnostics.stages.overlay3D} | UI: ${tUi}ms | 1stFrame: ${t3d}ms | Switch: ${tSw}ms | FPS: ${this.diagnostics.fps} (p95: ${this.diagnostics.p95FrameMs}ms)` +
        (this.diagnostics.lastError ? ` | Note: ${this.diagnostics.lastError}` : '');
    }
  }

  _initSnowOverlay() {
    this.snowCanvas = document.getElementById('snow-canvas');
    if (!this.snowCanvas) return;
    this.snowCanvas.width = window.innerWidth;
    this.snowCanvas.height = window.innerHeight;
    this.snowCtx = this.snowCanvas.getContext('2d');
    this.snowflakes = Array.from({ length: 52 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: 1.0 + Math.random() * 2.1,
      vy: 13 + Math.random() * 19,
      sway: Math.random() * Math.PI * 2,
      alpha: 0.20 + Math.random() * 0.38
    }));
    window.addEventListener('resize', () => {
      if (!this.snowCanvas) return;
      this.snowCanvas.width = window.innerWidth;
      this.snowCanvas.height = window.innerHeight;
    });
  }

  _updateSnowOverlay(dt, elapsed) {
    if (!this.snowCtx || !this.snowCanvas) return;
    const w = this.snowCanvas.width;
    const h = this.snowCanvas.height;
    this.snowCtx.clearRect(0, 0, w, h);
    if (this.reduceMotion) return;
    for (const f of this.snowflakes) {
      f.y += f.vy * dt;
      const sx = f.x + Math.sin(elapsed * 0.9 + f.sway) * 15;
      if (f.y > h + 8) { f.y = -8; f.x = Math.random() * w; }
      this.snowCtx.fillStyle = `rgba(255, 250, 240, ${f.alpha})`;
      this.snowCtx.beginPath();
      this.snowCtx.arc(sx, f.y, f.r, 0, Math.PI * 2);
      this.snowCtx.fill();
    }
  }

  _buildOceanSpeciesUI() {
    const chipsWrap = document.getElementById('oceanSpeciesChips');
    if (!chipsWrap) return;
    chipsWrap.innerHTML = '';
    OCEAN_SPECIES_CATALOG.forEach((sp, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `species-chip${idx === 0 ? ' active' : ''}`;
      btn.dataset.speciesId = sp.id;
      btn.textContent = `${sp.icon} ${this.lang === 'zh-TW' ? sp.nameZh : sp.nameEn.split('(')[0].trim()}`;
      btn.addEventListener('click', () => {
        const chosen = this.oceanViewport?.selectSpeciesById(sp.id) || sp;
        this._renderSelectedOceanSpecies(chosen);
      });
      chipsWrap.appendChild(btn);
    });
    this._renderSelectedOceanSpecies(OCEAN_SPECIES_CATALOG[0]);
  }

  _renderSelectedOceanSpecies(sp) {
    if (!sp) return;
    this._currentOceanSpecies = sp;
    const isZh = this.lang === 'zh-TW';
    document.querySelectorAll('.species-chip').forEach((c) => {
      const cat = OCEAN_SPECIES_CATALOG.find((x) => x.id === c.dataset.speciesId);
      if (cat) {
        c.textContent = `${cat.icon} ${isZh ? cat.nameZh : cat.nameEn.split('(')[0].trim()}`;
      }
      c.classList.toggle('active', c.dataset.speciesId === sp.id);
    });
    const nameEl = document.getElementById('oceanSpeciesName');
    const sciEl = document.getElementById('oceanSpeciesSci');
    const traitEl = document.getElementById('oceanSpeciesTrait');
    const taskEl = document.getElementById('oceanTaskPrompt');
    if (nameEl) nameEl.textContent = `${sp.icon} ${sp.nameZh} · ${sp.nameEn}`;
    if (sciEl) sciEl.textContent = sp.sci;
    if (traitEl) traitEl.textContent = isZh ? sp.traitZh : sp.traitEn;
    if (taskEl) taskEl.textContent = isZh ? sp.taskZh : sp.taskEn;
  }

  _unlockSensoryOnFirstGesture() {
    if (!this._audioUnlocked && !this.globalMuted) {
      this._audioUnlocked = true;
      this.audio.start();
      document.getElementById('btnAudioToggle')?.classList.add('active-toggle');
    }
  }

  _openPanelWithFocusReturn(panelEl, triggerEl) {
    if (!panelEl) return;
    this._lastTriggerEl = triggerEl || document.activeElement;
    panelEl.classList.remove('hidden');
    const closeBtn = panelEl.querySelector('button, input, select');
    closeBtn?.focus?.();
  }

  _closeAllFloatingPanels() {
    const panels = ['rightDrawer', 'settingsModal', 'studioModal'];
    let anyClosed = false;
    panels.forEach((id) => {
      const el = document.getElementById(id);
      if (el && !el.classList.contains('hidden')) {
        el.classList.add('hidden');
        anyClosed = true;
      }
    });
    if (anyClosed && this._lastTriggerEl?.focus) {
      this._lastTriggerEl.focus();
      this._lastTriggerEl = null;
    }
  }

  // Calibrated Full-Landmark Close-Up (Taipei 101 frames BOTH 508m spire tip & ground plaza base!)
  _flyToStationCloseUp(wp) {
    if (!this.world || !wp) return;
    if (wp.id === 'taiwan') {
      this.world.flyToLocation(wp.lon, wp.lat, 1320, -14, -18, 1.9, 225);
    } else if (wp.isPeaceBridge) {
      this.world.flyToLocation(wp.lon, wp.lat, 1180, -18, 0, 1.9, 120);
    } else {
      this.world.flyToLocation(wp.lon, wp.lat, 920, -22, -18, 1.9, 130);
    }
  }

  _syncCardCollapseUI() {
    const body = document.getElementById('wpCollapsibleBody');
    const btn = document.getElementById('btnToggleCardCollapse');
    const d = UI_I18N[this.lang] || UI_I18N.en;
    if (body) body.classList.toggle('hidden', this.cardCollapsed);
    if (btn) {
      btn.setAttribute('aria-expanded', String(!this.cardCollapsed));
      btn.innerHTML = `${this.cardCollapsed ? '▸' : '▾'} <span id="collapseCardLabel">${this.cardCollapsed ? d.expandCardBtn : d.collapseCardBtn}</span>`;
    }
  }

  _syncReduceMotionUI() {
    const btn = document.getElementById('btnReduceMotion');
    const d = UI_I18N[this.lang] || UI_I18N.en;
    if (btn) {
      btn.setAttribute('aria-pressed', String(this.reduceMotion));
      btn.classList.toggle('active-toggle', this.reduceMotion);
      btn.innerHTML = `🐢 <span>${this.reduceMotion ? d.reduceMotionOn : d.reduceMotionOff}</span>`;
    }
    this.world?.setReduceMotion?.(this.reduceMotion);
  }

  _syncZoomPresetLabels() {
    const d = UI_I18N[this.lang] || UI_I18N.en;
    const wp = GLOBAL_WAYPOINTS[Math.max(0, this.activeWaypointIndex)];
    const isTw = wp?.id === 'taiwan';
    const sEl = document.getElementById('lblZoomSpace');
    const rEl = document.getElementById('lblZoomRegion');
    const bEl = document.getElementById('lblZoomStreet');
    if (sEl) sEl.textContent = isTw ? d.zoomTwIsland : d.zoomSpace;
    if (rEl) rEl.textContent = isTw ? d.zoomTwMetro : d.zoomRegion;
    if (bEl) bEl.textContent = isTw ? d.zoomTwFull : d.zoomStreet;
  }

  _bindUI() {
    window.addEventListener('pointerdown', () => this._unlockSensoryOnFirstGesture(), { once: true });

    // Global Keyboard Escape Handler (WCAG 2.2: closes active drawer/modal & returns focus to trigger!)
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!document.getElementById('sceneTransitionBar')?.classList.contains('hidden')) {
          this._cancelPendingSceneTransition();
          return;
        }
        this._closeAllFloatingPanels();
      }
    });

    document.getElementById('langSelect')?.addEventListener('change', (e) => this.applyLanguage(e.target.value));

    // Collapsible Station Card
    document.getElementById('btnToggleCardCollapse')?.addEventListener('click', () => {
      this.cardCollapsed = !this.cardCollapsed;
      this._syncCardCollapseUI();
    });

    // Focus Presentation Mode
    document.getElementById('btnFocusMode')?.addEventListener('click', () => {
      this.focusMode = !this.focusMode;
      document.body.classList.toggle('focus-mode', this.focusMode);
      const d = UI_I18N[this.lang] || UI_I18N.en;
      const btn = document.getElementById('btnFocusMode');
      if (btn) {
        btn.classList.toggle('active-toggle', this.focusMode);
        btn.innerHTML = `🎯 <span class="hide-compact-laptop">${this.focusMode ? d.focusModeOn : d.focusModeOff}</span>`;
      }
    });

    // Quick Classroom Mute All
    document.getElementById('btnQuickMute')?.addEventListener('click', () => {
      this.globalMuted = !this.globalMuted;
      this.audio.setGlobalMuted(this.globalMuted);
      this.voice.setGlobalMuted(this.globalMuted);
      this._refreshDynamicButtons();
    });

    // Settings & Legend Modal
    document.getElementById('btnOpenSettings')?.addEventListener('click', (e) => {
      this._refreshEngineStatusUI();
      this._openPanelWithFocusReturn(document.getElementById('settingsModal'), e.currentTarget);
    });
    document.getElementById('btnCloseSettings')?.addEventListener('click', () => this._closeAllFloatingPanels());

    // Illustrated Mode Banner Actions ("選擇地點" & Idempotent "重新開啟 3D")
    document.getElementById('btnBannerSelectPlace')?.addEventListener('click', (e) => {
      this._toggleRightDrawer('schedule', e.currentTarget);
      setTimeout(() => document.getElementById('scheduleSearch')?.focus(), 60);
    });
    document.getElementById('btnBannerRetry3D')?.addEventListener('click', () => {
      if (this._retrying3D) return;
      this._retrying3D = true;
      const badge = document.getElementById('engineStatusBadge');
      if (badge) badge.textContent = '↻ Retrying…';
      setTimeout(() => {
        this._initVisualEngines(true);
        this._retrying3D = false;
      }, 40);
    });

    // Cancel Pending Scene Transition
    document.getElementById('btnCancelTransition')?.addEventListener('click', () => {
      this._cancelPendingSceneTransition();
    });

    // Reduce Motion Toggle
    document.getElementById('btnReduceMotion')?.addEventListener('click', () => {
      this.reduceMotion = !this.reduceMotion;
      this._syncReduceMotionUI();
    });

    // Independent Volume Sliders
    document.getElementById('sliderVolMusic')?.addEventListener('input', (e) => {
      const pct = Number(e.target.value);
      document.getElementById('volMusicVal').textContent = `${pct}%`;
      this.audio.setMusicVolume(pct / 100);
    });
    document.getElementById('sliderVolVoice')?.addEventListener('input', (e) => {
      const pct = Number(e.target.value);
      document.getElementById('volVoiceVal').textContent = `${pct}%`;
      this.voice.setVolume(pct / 100);
    });
    document.getElementById('sliderVolBells')?.addEventListener('input', (e) => {
      const pct = Number(e.target.value);
      document.getElementById('volBellsVal').textContent = `${pct}%`;
      this.audio.setBellsVolume(pct / 100);
    });

    // Day / Night Switch
    document.getElementById('btnDayNight')?.addEventListener('click', () => {
      this._unlockSensoryOnFirstGesture();
      const nextDay = !(this.world?.isDayMode);
      this.world?.setDayNightMode(nextDay);
      this.oceanViewport?.setDayMode(nextDay);
      this.audio.setDayMode(nextDay);
      document.body.classList.toggle('day-theme', nextDay);
      this._refreshDayNightLabel();
    });

    // Scene Camera Tabs
    document.querySelectorAll('.cam-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this._unlockSensoryOnFirstGesture();
        this.setCameraMode(btn.dataset.cam);
      });
    });

    // Ocean Return Buttons (Both Top Banner & Species Breadcrumb -> Return to Exact Pre-Ocean Station!)
    const returnFromOcean = () => {
      this._returnFromOceanToSavedStation();
    };
    document.getElementById('btnReturnGlobe')?.addEventListener('click', returnFromOcean);
    document.getElementById('btnOceanBackBreadcrumb')?.addEventListener('click', returnFromOcean);

    // Ocean Observation Controls (Pause & Zoom)
    document.getElementById('btnOceanPause')?.addEventListener('click', () => {
      if (!this.oceanViewport) return;
      const nextPaused = !this.oceanViewport.paused;
      this.oceanViewport.setPaused(nextPaused);
      const d = UI_I18N[this.lang] || UI_I18N.en;
      document.getElementById('btnOceanPause').textContent = nextPaused ? d.oceanResumeBtn : d.oceanPauseBtn;
    });
    document.getElementById('btnOceanZoom')?.addEventListener('click', () => {
      if (!this.oceanViewport) return;
      const zoomed = this.oceanViewport.zoomFactor > 1.15;
      this.oceanViewport.setZoom(zoomed ? 1.0 : 1.4);
      const d = UI_I18N[this.lang] || UI_I18N.en;
      document.getElementById('btnOceanZoom').textContent = zoomed ? d.oceanZoomInBtn : d.oceanZoomResetBtn;
    });

    // 3-Stop Calibrated Zoom Controls ("臺灣全景 → 臺北市區 → 建築全貌" + Skip Flight + Reset View)
    const markZoomBtn = (activeId) => {
      ['btnZoomSpace', 'btnZoomRegion', 'btnZoomStreet'].forEach((id) => {
        document.getElementById(id)?.classList.toggle('active', id === activeId);
      });
    };
    document.getElementById('btnZoomSpace')?.addEventListener('click', () => {
      const wp = GLOBAL_WAYPOINTS[Math.max(0, this.activeWaypointIndex)];
      if (this.cameraMode === 'ocean') this._returnFromOceanToSavedStation();
      this.cameraMode = 'globe';
      markZoomBtn('btnZoomSpace');
      if (wp.id === 'taiwan') {
        this.world?.flyToLocation(121.0, 23.7, 680000, -78, 0, 1.8, 0);
      } else {
        this.world?.flyToOuterSpaceFullEarth(wp.lon, wp.lat, 1.8);
      }
    });
    document.getElementById('btnZoomRegion')?.addEventListener('click', () => {
      const wp = GLOBAL_WAYPOINTS[Math.max(0, this.activeWaypointIndex)];
      if (this.cameraMode === 'ocean') this._returnFromOceanToSavedStation();
      this.cameraMode = 'globe';
      markZoomBtn('btnZoomRegion');
      const range = wp.id === 'taiwan' ? 13500 : 26000;
      this.world?.flyToLocation(wp.lon, wp.lat, range, -42, -12, 1.6, 0);
    });
    document.getElementById('btnZoomStreet')?.addEventListener('click', () => {
      const wp = GLOBAL_WAYPOINTS[Math.max(0, this.activeWaypointIndex)];
      if (this.cameraMode === 'ocean') this._returnFromOceanToSavedStation();
      this.cameraMode = 'globe';
      markZoomBtn('btnZoomStreet');
      this._flyToStationCloseUp(wp);
    });
    document.getElementById('btnResetView')?.addEventListener('click', () => {
      const wp = GLOBAL_WAYPOINTS[Math.max(0, this.activeWaypointIndex)];
      markZoomBtn('btnZoomStreet');
      this._flyToStationCloseUp(wp);
    });
    document.getElementById('btnSkipFlight')?.addEventListener('click', () => {
      this.world?.skipActiveFlight?.();
      document.getElementById('btnSkipFlight')?.classList.add('hidden');
    });

    // Audio / Bells / Voice / Fireworks Controls
    document.getElementById('btnSleighBells')?.addEventListener('click', () => {
      this._unlockSensoryOnFirstGesture();
      const on = this.audio.toggleSleighBells();
      document.getElementById('btnSleighBells')?.classList.toggle('active-toggle', on);
      this._refreshDynamicButtons();
    });
    document.getElementById('btnCathedralBellNow')?.addEventListener('click', () => {
      this._unlockSensoryOnFirstGesture();
      if (!this.globalMuted) this.audio.ringCathedralBell();
    });
    document.getElementById('btnRingBellNow')?.addEventListener('click', () => {
      this._unlockSensoryOnFirstGesture();
      this.audio.playSleighBellShake(6, 1.0);
    });
    document.getElementById('btnVoiceToggle')?.addEventListener('click', () => {
      const next = !this.voice.enabled;
      this.voice.setEnabled(next);
      document.getElementById('btnVoiceToggle')?.classList.toggle('active-toggle', next);
      this._refreshDynamicButtons();
      if (next && this.activeWaypointIndex >= 0) {
        this.voice.speakWaypoint(GLOBAL_WAYPOINTS[this.activeWaypointIndex], true);
      }
    });
    document.getElementById('btnAudioToggle')?.addEventListener('click', () => {
      this._audioUnlocked = true;
      const on = this.audio.toggle();
      document.getElementById('btnAudioToggle')?.classList.toggle('active-toggle', on);
    });
    document.getElementById('btnSpeakNow')?.addEventListener('click', () => {
      this._unlockSensoryOnFirstGesture();
      if (this.activeWaypointIndex >= 0) {
        this.globalMuted = false;
        this.audio.setGlobalMuted(false);
        this.voice.setGlobalMuted(false);
        this.voice.setEnabled(true);
        document.getElementById('btnVoiceToggle')?.classList.add('active-toggle');
        this._refreshDynamicButtons();
        this.voice.speakWaypoint(GLOBAL_WAYPOINTS[this.activeWaypointIndex], true);
      }
    });
    document.getElementById('btnFireworksNow')?.addEventListener('click', () => {
      this._unlockSensoryOnFirstGesture();
      const wp = GLOBAL_WAYPOINTS[Math.max(0, this.activeWaypointIndex)];
      this.world?.celebrateWaypointFireworks(wp, this.globalMuted ? null : this.audio);
    });

    // Right Drawer Open / Close
    document.getElementById('btnOpenForecast')?.addEventListener('click', (e) => {
      this._toggleRightDrawer('forecast', e.currentTarget);
    });
    document.getElementById('btnOpenSchedule')?.addEventListener('click', (e) => {
      this._toggleRightDrawer('schedule', e.currentTarget);
    });
    ['btnCloseDrawer', 'btnCloseForecastDrawer', 'btnCloseAuroraDrawer'].forEach((id) => {
      document.getElementById(id)?.addEventListener('click', () => this._closeAllFloatingPanels());
    });

    document.getElementById('auroraSlider')?.addEventListener('input', (e) => {
      const pct = Number(e.target.value);
      document.getElementById('auroraVal').textContent = `${pct}%`;
      this.world?.setAuroraIntensity(pct / 100);
    });
    document.getElementById('meteorSlider')?.addEventListener('input', (e) => {
      const pct = Number(e.target.value);
      document.getElementById('meteorVal').textContent = `${pct}%`;
      if (this.world) this.world.meteorRate = (pct / 100) * 1.5;
    });
    document.getElementById('btnSendWish')?.addEventListener('click', () => {
      this._unlockSensoryOnFirstGesture();
      const input = document.getElementById('wishInput');
      const text = (input.value || '').trim() || 'May gentle peace embrace every child, land, and ocean ✨';
      this.world?.spawnWishShootingStar();
      if (!this.globalMuted) this.audio.playSparkleChime();
      const feed = document.getElementById('wishFeed');
      const pill = document.createElement('div');
      pill.className = 'wish-pill';
      pill.textContent = `🌠 ${text}`;
      feed.prepend(pill);
      input.value = '';
    });

    document.getElementById('scheduleSearch')?.addEventListener('input', () => this._renderScheduleList());
    document.querySelectorAll('.filter-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        document.querySelectorAll('.filter-chip').forEach((c) => c.classList.remove('active'));
        chip.classList.add('active');
        this.scheduleFilter = chip.dataset.filter;
        this._renderScheduleList();
      });
    });

    // GPS Instant Santa Express
    document.getElementById('btnSummonSantaGPS')?.addEventListener('click', () => {
      this._unlockSensoryOnFirstGesture();
      if (this.cameraMode === 'ocean') this._returnFromOceanToSavedStation();
      const btn = document.getElementById('btnSummonSantaGPS');
      const d = UI_I18N[this.lang] || UI_I18N.en;
      btn.textContent = '🦌 Rovaniemi → GPS…';
      this._update4KShowcaseWindow(null, true);

      const launchExpressTo = (lat, lon, locName, flagCode) => {
        const cleanFlag = (flagCode || 'tw').toLowerCase();
        this.userLocation = { name: locName, lat, lon, flagCode: cleanFlag };
        this.world?.startExpressFlightFromFinlandToUser(
          lon,
          lat,
          cleanFlag,
          (progress01) => {
            const loudness = 0.35 + progress01 * 0.65;
            this.audio.playSleighBellShake(2, loudness);
          },
          () => {
            btn.innerHTML = `🎅 <span>${d.summonGpsBtn}</span>`;
            const isTw = (this.lang === 'zh-TW' || cleanFlag === 'tw');
            const arrivalWp = {
              id: isTw ? 'taiwan' : `gps_arrival_${Date.now()}`,
              lat,
              lon,
              landmarkId: isTw ? 'taipei101' : 'rovaniemi_village',
              nameEn: `${locName} · Santa & Formosan Bear Arrived!`,
              nameLocal: `${locName} · 聖誕老公公與台灣黑熊抵達發禮物！`,
              regionEn: '🎅 GPS Santa Express · From Rovaniemi',
              landmarkNameEn: `${locName} Christmas Plaza & Waving Flag`,
              greetingLocal: `🎄 聖誕快樂！聖誕老公公與台灣黑熊已駕著栗棕色麋鹿從芬蘭抵達 ${locName}！`,
              greetingEn: `Merry Christmas! Santa & the Formosan Black Bear rode from Finland to ${locName}!`,
              voiceText: isTw
                ? `台灣的朋友大家好，聖誕快樂！我是聖誕老公公，今天特別帶著可愛的台灣黑熊，一起來發禮物囉！`
                : `Ho ho ho! Merry Christmas! Santa and the Formosan Black Bear just rode from Rovaniemi straight to your location!`,
              voiceLang: isTw ? 'zh-TW' : 'en-US',
              marineFirework: 'all_marine'
            };
            document.getElementById('wpRegionBadge').textContent = arrivalWp.regionEn;
            document.getElementById('wpCountryTitle').textContent = arrivalWp.nameEn;
            document.getElementById('wpLocalSub').textContent = arrivalWp.nameLocal;
            document.getElementById('wpGreetingNative').textContent = arrivalWp.greetingLocal;
            document.getElementById('wpGreetingEn').textContent = arrivalWp.greetingEn;
            document.getElementById('wpLandmarkName').textContent = `🏛️ ${arrivalWp.landmarkNameEn}`;

            const flagImg = document.getElementById('wpFlagImg');
            if (flagImg) {
              flagImg.style.display = 'block';
              flagImg.src = `https://flagcdn.com/w160/${cleanFlag}.png`;
            }
            const voiceBadge = document.getElementById('voicePackBadge');
            if (voiceBadge) {
              voiceBadge.textContent = isTw ? '🎙️ 台灣人口音' : '🎙️ en-US';
            }

            this._update4KShowcaseWindow(arrivalWp, false);
            if (!this.globalMuted) this.audio.ringCathedralBell();
            this.world?.celebrateWaypointFireworks(arrivalWp, this.globalMuted ? null : this.audio);
            this.voice.speakWaypoint(arrivalWp, true);
          }
        );
      };

      if ('geolocation' in navigator) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const { latitude, longitude } = pos.coords;
            const nearest = this._findNearestWaypoint(latitude, longitude);
            const flag = NeuralVoiceEngine.getFlagCode(nearest.wp) || 'tw';
            launchExpressTo(latitude, longitude, nearest.wp.nameEn.split('·')[0].trim(), flag);
          },
          () => launchExpressTo(this.userLocation.lat, this.userLocation.lon, this.userLocation.name, 'tw'),
          { timeout: 3500 }
        );
      } else {
        launchExpressTo(this.userLocation.lat, this.userLocation.lon, this.userLocation.name, 'tw');
      }
    });

    // GPS Locate ETA (Gracefully falls back to manual selection if geolocation is denied!)
    document.getElementById('btnLocateGPS')?.addEventListener('click', (e) => {
      this._unlockSensoryOnFirstGesture();
      const btn = document.getElementById('btnLocateGPS');
      btn.textContent = '…';
      if ('geolocation' in navigator) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const { latitude, longitude } = pos.coords;
            const nearest = this._findNearestWaypoint(latitude, longitude);
            this.userLocation = { name: nearest.wp.nameEn.split('·')[0].trim(), lat: latitude, lon: longitude };
            this.world?.flyToLocation(longitude, latitude, 1100, -22, 0, 2.0);
            btn.textContent = '📍';
          },
          () => {
            btn.textContent = '📍';
            // If GPS permission denied, open destination schedule so user can hand-pick their city!
            this._toggleRightDrawer('schedule', e.currentTarget);
          },
          { timeout: 4500 }
        );
      } else {
        btn.textContent = '📍';
        this._toggleRightDrawer('schedule', e.currentTarget);
      }
    });

    // Timeline Controls
    document.getElementById('btnPlayPause')?.addEventListener('click', () => {
      this.isPlayingRoute = !this.isPlayingRoute;
      document.getElementById('btnPlayPause').textContent = this.isPlayingRoute ? '❚❚' : '▶';
    });
    document.getElementById('routeScrubber')?.addEventListener('input', (e) => {
      this.timeMode = 'showcase';
      this._syncTimeModeButtons();
      this.routeProgress = Number(e.target.value) / 1000;
    });
    document.querySelectorAll('.speed-btn').forEach((b) => {
      b.addEventListener('click', () => {
        document.querySelectorAll('.speed-btn').forEach((x) => x.classList.remove('active'));
        b.classList.add('active');
        this.speedMultiplier = Number(b.dataset.speed);
      });
    });

    document.getElementById('btnModeShowcase')?.addEventListener('click', () => {
      this.timeMode = 'showcase';
      this._syncTimeModeButtons();
    });
    document.getElementById('btnMode365')?.addEventListener('click', () => {
      this.timeMode = 'year365';
      this._syncTimeModeButtons();
    });
    document.getElementById('btnModeCalendar')?.addEventListener('click', () => {
      this.timeMode = 'calendar';
      this._syncTimeModeButtons();
    });

    // Custom Media Studio Modal
    document.getElementById('btnOpenStudio')?.addEventListener('click', (e) => {
      document.getElementById('settingsModal')?.classList.add('hidden');
      this._openPanelWithFocusReturn(document.getElementById('studioModal'), e.currentTarget);
    });
    document.getElementById('btnCloseStudio')?.addEventListener('click', () => this._closeAllFloatingPanels());

    ['day', 'night', 'ocean'].forEach((slot) => {
      document.getElementById(`sonoliFile_${slot}`)?.addEventListener('change', (e) => {
        const file = e.target.files?.[0];
        if (file) {
          this._unlockSensoryOnFirstGesture();
          const name = this.audio.loadCustomSonoliFile(slot, file);
          document.getElementById(`sonoliStatus_${slot}`).textContent = `✓ ${name}`;
        }
      });
    });
    document.getElementById('runwayVideoInput')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (file) {
        const vid = document.getElementById('runwayPipVideo');
        vid.src = URL.createObjectURL(file);
        vid.play().catch(() => {});
        document.getElementById('runwayPipBox')?.classList.remove('hidden');
        document.getElementById('runwayStatus').textContent = `✓ ${file.name}`;
      }
    });
    document.getElementById('btnClosePip')?.addEventListener('click', () => {
      document.getElementById('runwayPipBox')?.classList.add('hidden');
    });
  }

  _syncTimeModeButtons() {
    document.getElementById('btnModeShowcase')?.classList.toggle('active', this.timeMode === 'showcase');
    document.getElementById('btnMode365')?.classList.toggle('active', this.timeMode === 'year365');
    document.getElementById('btnModeCalendar')?.classList.toggle('active', this.timeMode === 'calendar');
    const d = UI_I18N[this.lang] || UI_I18N.en;
    const explainKey = this.timeMode === 'year365'
      ? 'modeExplain365'
      : (this.timeMode === 'calendar' ? 'modeExplainCalendar' : 'modeExplainShowcase');
    const explainStr = d[explainKey] || '';
    const btmEl = document.getElementById('timeModeExplain');
    const drwEl = document.getElementById('scheduleModeHint');
    if (btmEl) btmEl.textContent = explainStr;
    if (drwEl) drwEl.textContent = explainStr;
    this._renderScheduleList();
  }

  _toggleRightDrawer(section, triggerEl = null) {
    const drawer = document.getElementById('rightDrawer');
    if (!drawer) return;
    this._lastTriggerEl = triggerEl || document.activeElement;
    drawer.classList.remove('hidden');
    document.getElementById('drawerAuroraSection').style.display = section === 'aurora' ? 'block' : 'none';
    document.getElementById('drawerScheduleSection').style.display = section === 'schedule' ? 'block' : 'none';
    const fcSec = document.getElementById('drawerForecastSection');
    if (fcSec) fcSec.style.display = section === 'forecast' ? 'block' : 'none';
    if (section === 'schedule') this._renderScheduleList();
    if (section === 'forecast') this._renderSevenDayForecast();
  }

  _cancelPendingSceneTransition() {
    this._transitionSeq++;
    if (this._activeTransitionTimer) {
      clearTimeout(this._activeTransitionTimer);
      this._activeTransitionTimer = null;
    }
    document.getElementById('sceneTransitionBar')?.classList.add('hidden');

    // If user canceled while opening Ocean, stay cleanly on the pre-ocean Globe station!
    if (this.cameraMode === 'ocean') {
      this._returnFromOceanToSavedStation(true);
    }
    this._refreshEngineStatusUI();
  }

  _updateOceanBreadcrumbLabel() {
    const btn = document.getElementById('btnOceanBackBreadcrumb');
    if (!btn) return;
    const wp = GLOBAL_WAYPOINTS[Math.max(0, this._preOceanWaypointIdx)] || GLOBAL_WAYPOINTS[0];
    const isZh = this.lang === 'zh-TW';
    const shortName = isZh
      ? (wp.id === 'taiwan' ? '臺北 101' : wp.nameLocal.split('·')[0].trim())
      : wp.nameEn.split('·')[0].trim();
    btn.textContent = isZh
      ? `← 從「${shortName}」航線返回`
      : `← Return to ${shortName} Route`;
  }

  _returnFromOceanToSavedStation(skipCancelIncrement = false) {
    if (!skipCancelIncrement) this._transitionSeq++;
    const token = this._transitionSeq;
    const switchStart = performance.now();

    this.cameraMode = 'globe';
    const savedWp = GLOBAL_WAYPOINTS[Math.max(0, this._preOceanWaypointIdx)] || GLOBAL_WAYPOINTS[0];
    const activeTab = savedWp.id === 'taiwan' ? 'taiwan' : 'globe';
    document.querySelectorAll('.cam-btn').forEach((b) => b.classList.toggle('active', b.dataset.cam === activeTab));

    if (this.world?.viewer) this.world.viewer.useDefaultRenderLoop = true;
    this.oceanViewport?.setVisible(false);
    document.getElementById('oceanSanctuaryBanner')?.classList.add('hidden');
    document.getElementById('oceanContextCard')?.classList.add('hidden');
    document.getElementById('waypointCard')?.classList.remove('hidden');
    document.getElementById('sceneTransitionBar')?.classList.add('hidden');
    this.audio.setOceanMode(false);

    // Restore exact pre-ocean station & frame!
    this._activateWaypoint(this._preOceanWaypointIdx, false, true);
    if (savedWp.id === 'taiwan') {
      this._flyToStationCloseUp(savedWp);
    } else {
      this.world?.flyToLocation(savedWp.lon, savedWp.lat, 1250, -22, -18, 1.4, 130);
    }

    this.world?.requestNextFrameCallback?.(() => {
      if (token !== this._transitionSeq) return;
      this.diagnostics.timingsMs.lastSceneSwitch = Math.round(performance.now() - switchStart);
      this._refreshEngineStatusUI();
    });
    this._refreshEngineStatusUI();
  }

  setCameraMode(mode) {
    const token = ++this._transitionSeq;
    const switchStart = performance.now();
    if (this._activeTransitionTimer) {
      clearTimeout(this._activeTransitionTimer);
      this._activeTransitionTimer = null;
    }

    // Save current land station BEFORE entering Ocean so Return goes right back to it!
    if (mode === 'ocean' && this.cameraMode !== 'ocean') {
      const curWp = GLOBAL_WAYPOINTS[Math.max(0, this.activeWaypointIndex)];
      if (curWp && curWp.type !== 'ocean') {
        this._preOceanWaypointIdx = Math.max(0, this.activeWaypointIndex);
      }
    }

    this.cameraMode = mode;
    document.querySelectorAll('.cam-btn').forEach((b) => b.classList.toggle('active', b.dataset.cam === mode));

    const isOcean = mode === 'ocean';
    if (isOcean) {
      const d = UI_I18N[this.lang] || UI_I18N.en;
      const transBar = document.getElementById('sceneTransitionBar');
      const transTxt = document.getElementById('transitionStatusText');
      if (transTxt) transTxt.textContent = `◌ ${d.openingOceanText}`;
      transBar?.classList.remove('hidden');

      if (this.world?.viewer) this.world.viewer.useDefaultRenderLoop = false;
      document.getElementById('waypointCard')?.classList.add('hidden');
      document.getElementById('oceanContextCard')?.classList.remove('hidden');
      document.getElementById('oceanSanctuaryBanner')?.classList.remove('hidden');
      this._updateOceanBreadcrumbLabel();
      this.audio.setOceanMode(true);

      this.oceanViewport?.setVisible(true, ({ degraded }) => {
        if (token !== this._transitionSeq) return;
        if (this._activeTransitionTimer) { clearTimeout(this._activeTransitionTimer); this._activeTransitionTimer = null; }
        transBar?.classList.add('hidden');
        this.diagnostics.stages.ocean = degraded ? 'illustrated_species' : 'ready';
        this.diagnostics.timingsMs.lastSceneSwitch = Math.round(performance.now() - switchStart);
        this._refreshEngineStatusUI();
      });

      // 3.0s Timeout Guard: if Ocean image ever stalls, force Illustrated Species Mode so user is never stuck!
      this._activeTransitionTimer = setTimeout(() => {
        if (token !== this._transitionSeq) return;
        if (this.oceanViewport && !this.oceanViewport.firstFrameRendered) {
          this.oceanViewport.assetFailed = true;
        }
        transBar?.classList.add('hidden');
        this._refreshEngineStatusUI();
      }, 3000);
      return;
    }

    // Leaving Ocean -> Show Land Station Card & Hide Ocean UI
    if (this.world?.viewer) this.world.viewer.useDefaultRenderLoop = true;
    this.oceanViewport?.setVisible(false);
    document.getElementById('oceanSanctuaryBanner')?.classList.add('hidden');
    document.getElementById('oceanContextCard')?.classList.add('hidden');
    document.getElementById('waypointCard')?.classList.remove('hidden');
    document.getElementById('sceneTransitionBar')?.classList.add('hidden');
    this.audio.setOceanMode(false);

    if (mode === 'globe') {
      const geo = this.world?.getSleighGeoAtProgress(this.routeProgress) || { lon: 42, lat: 36 };
      this.world?.flyToOuterSpaceFullEarth(geo.lon, geo.lat, 1.8);
    } else if (mode === 'follow') {
      const geo = this.world?.getSleighGeoAtProgress(this.routeProgress) || { lon: 25.8, lat: 66.5 };
      if (this.world?.isCanvasFallback) {
        this.world.flyToLocation(geo.lon, geo.lat, 2100, -20, 0, 1.2);
      } else {
        this.world?.cancelActiveFlight?.();
      }
      this._update4KShowcaseWindow(null, true);
    } else if (mode === 'taiwan') {
      const twIdx = GLOBAL_WAYPOINTS.findIndex((w) => w.id === 'taiwan');
      if (twIdx >= 0) {
        this._preOceanWaypointIdx = twIdx;
        this.timeMode = 'showcase';
        this._syncTimeModeButtons();
        const wp = GLOBAL_WAYPOINTS[twIdx];
        this.routeProgress = wp.curveU ?? (twIdx / (GLOBAL_WAYPOINTS.length - 1));
        this._activateWaypoint(twIdx, true);
        this._flyToStationCloseUp(wp);
      }
    } else if (mode === 'peace_bridge') {
      this.scheduleFilter = 'peace_bridge';
      document.querySelectorAll('.filter-chip').forEach((c) => c.classList.toggle('active', c.dataset.filter === 'peace_bridge'));
      this._toggleRightDrawer('schedule');
      const pbIdx = GLOBAL_WAYPOINTS.findIndex((w, idx) => idx > this.activeWaypointIndex && w.isPeaceBridge);
      const targetIdx = pbIdx >= 0 ? pbIdx : GLOBAL_WAYPOINTS.findIndex((w) => w.isPeaceBridge);
      if (targetIdx >= 0) {
        const wp = GLOBAL_WAYPOINTS[targetIdx];
        this.routeProgress = wp.curveU ?? (targetIdx / (GLOBAL_WAYPOINTS.length - 1));
        this._activateWaypoint(targetIdx, true);
        this._flyToStationCloseUp(wp);
      }
    } else if (mode === 'cathedrals') {
      this.scheduleFilter = 'cathedral';
      document.querySelectorAll('.filter-chip').forEach((c) => c.classList.toggle('active', c.dataset.filter === 'cathedral'));
      this._toggleRightDrawer('schedule');
      const catIdx = GLOBAL_WAYPOINTS.findIndex((w, idx) => idx > this.activeWaypointIndex && w.type === 'cathedral');
      const targetIdx = catIdx >= 0 ? catIdx : GLOBAL_WAYPOINTS.findIndex((w) => w.type === 'cathedral');
      if (targetIdx >= 0) {
        const wp = GLOBAL_WAYPOINTS[targetIdx];
        this.routeProgress = wp.curveU ?? (targetIdx / (GLOBAL_WAYPOINTS.length - 1));
        this._activateWaypoint(targetIdx, true);
        this._flyToStationCloseUp(wp);
      }
    } else if (mode === 'aurora') {
      this._toggleRightDrawer('aurora');
      this.world?.flyToLocation(25.8473, 66.5436, 980, -16, 0, 2.0);
    }

    this.world?.requestNextFrameCallback?.(() => {
      if (token !== this._transitionSeq) return;
      this.diagnostics.timingsMs.lastSceneSwitch = Math.round(performance.now() - switchStart);
      this._refreshEngineStatusUI();
    });
    this._refreshEngineStatusUI();
  }

  _findNearestWaypoint(lat, lon) {
    let bestIdx = 0;
    let bestD = Infinity;
    GLOBAL_WAYPOINTS.forEach((wp, idx) => {
      if (wp.id === 'rovaniemi_return') return;
      const d = Math.hypot(wp.lat - lat, wp.lon - lon);
      if (d < bestD) { bestD = d; bestIdx = idx; }
    });
    return { wp: GLOBAL_WAYPOINTS[bestIdx], index: bestIdx };
  }

  _update4KShowcaseWindow(wp, forceSleighView = false) {
    const sprite = document.getElementById('wp4kShowcaseSprite');
    const caption = document.getElementById('wp4kCaption');
    if (!sprite) return;
    const isZh = this.lang === 'zh-TW';

    if (forceSleighView || this.cameraMode === 'follow' || !wp || wp.type === 'ocean') {
      sprite.style.backgroundImage = `url('./assets/renders/santa_bear_sleigh_4k.jpg')`;
      sprite.style.backgroundSize = 'contain';
      sprite.style.backgroundPosition = 'center center';
      if (caption) caption.textContent = isZh ? '🐻 聖誕老人、台灣黑熊與栗棕麋鹿 · 實景插畫' : '🐻 Santa, Formosan Bear & 4 Brown Reindeer';
      return;
    }

    const meta = getLandmark4KShowcaseMeta(wp.landmarkId);
    sprite.style.backgroundImage = `url('${meta.img}')`;
    const [uMin, vMin, uSpan] = meta.rect;
    if (uSpan < 0.9) {
      sprite.style.backgroundSize = '200% 200%';
      const xPct = uMin < 0.25 ? '0%' : '100%';
      const yPct = vMin > 0.25 ? '0%' : '100%';
      sprite.style.backgroundPosition = `${xPct} ${yPct}`;
    } else {
      sprite.style.backgroundSize = 'contain';
      sprite.style.backgroundPosition = 'center center';
    }
    if (caption) {
      const lmShort = wp.landmarkNameEn.split('(')[0].trim();
      caption.textContent = isZh ? `🏛️ ${lmShort} · 地標示意` : `🏛️ ${lmShort}`;
    }
  }

  _activateWaypoint(idx, forceCelebration = false, silentBoot = false) {
    if (this.activeWaypointIndex === idx && !forceCelebration) return;
    this.activeWaypointIndex = idx;
    const wp = GLOBAL_WAYPOINTS[idx];
    if (!wp) return;

    if (wp.type !== 'ocean') {
      this._preOceanWaypointIdx = idx;
    }
    this.world?.setActiveStationIndex?.(idx);

    document.getElementById('wpRegionBadge').textContent = wp.regionEn;
    document.getElementById('wpCountryTitle').textContent = wp.nameEn;
    document.getElementById('wpLocalSub').textContent = wp.nameLocal;
    document.getElementById('wpGreetingNative').textContent = wp.greetingLocal;
    document.getElementById('wpGreetingEn').textContent = wp.greetingEn;
    document.getElementById('wpLandmarkName').textContent = `🏛️ ${wp.landmarkNameEn}`;

    const flagCode = NeuralVoiceEngine.getFlagCode(wp);
    const flagImg = document.getElementById('wpFlagImg');
    if (flagImg) {
      if (flagCode) {
        flagImg.style.display = 'block';
        flagImg.src = `https://flagcdn.com/w160/${flagCode}.png`;
      } else {
        flagImg.style.display = 'none';
      }
    }

    const voiceBadge = document.getElementById('voicePackBadge');
    if (voiceBadge) {
      voiceBadge.textContent = (wp.voiceLang === 'zh-TW') ? '🎙️ 台灣人口音' : `🎙️ ${wp.voiceLang}`;
    }

    this._syncZoomPresetLabels();
    this._update4KShowcaseWindow(wp, false);

    if (!silentBoot) {
      this.world?.celebrateWaypointFireworks(wp, (this._audioUnlocked && !this.globalMuted) ? this.audio : null);
      if (this._audioUnlocked && !this.globalMuted) {
        if (wp.type === 'cathedral') {
          this.audio.ringCathedralBell();
        } else if (this.audio.sleighBellsEnabled) {
          this.audio.playSleighBellShake(4, 0.72);
        }
      }
      if (this._audioUnlocked || forceCelebration) {
        this.voice.speakWaypoint(wp, forceCelebration);
      }
    }
  }

  applyLanguage(lang) {
    this.lang = UI_I18N[lang] ? lang : 'en';
    document.documentElement.lang = this.lang;
    const d = { ...UI_I18N.en, ...(UI_I18N[this.lang] || {}) };

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const k = el.dataset.i18n;
      if (d[k]) el.textContent = d[k];
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const k = el.dataset.i18nPlaceholder;
      if (d[k]) el.placeholder = d[k];
    });
    const canvaLink = document.getElementById('canvaPosterLink');
    if (canvaLink) canvaLink.href = CANVA_DESIGN_URL;

    this._syncCardCollapseUI();
    this._syncReduceMotionUI();
    this._syncZoomPresetLabels();
    this._syncTimeModeButtons();
    this._refreshDayNightLabel();
    this._refreshDynamicButtons();
    this._updateOceanBreadcrumbLabel();
    this._renderSelectedOceanSpecies(this._currentOceanSpecies || OCEAN_SPECIES_CATALOG[0]);
    this._renderScheduleList();
    this._renderSevenDayForecast();
    this._refreshEngineStatusUI();
  }

  _refreshDayNightLabel() {
    const d = { ...UI_I18N.en, ...(UI_I18N[this.lang] || {}) };
    const btn = document.getElementById('btnDayNight');
    if (btn) {
      btn.textContent = this.world?.isDayMode ? `☀️ ${d.ambienceDay}` : `🌙 ${d.ambienceNight}`;
    }
  }

  _refreshDynamicButtons() {
    const d = { ...UI_I18N.en, ...(UI_I18N[this.lang] || {}) };
    const vBtn = document.getElementById('btnVoiceToggle');
    if (vBtn) vBtn.textContent = this.voice.enabled ? `🗣️ ${d.voiceOn}` : `🔇 ${d.voiceOff}`;

    const bellBtn = document.getElementById('btnSleighBells');
    if (bellBtn) {
      bellBtn.textContent = this.audio.sleighBellsEnabled ? `🔔 ${d.bellsOn}` : `🔕 ${d.bellsOff}`;
    }

    const muteBtn = document.getElementById('btnQuickMute');
    if (muteBtn) {
      muteBtn.setAttribute('aria-pressed', String(this.globalMuted));
      muteBtn.classList.toggle('active-toggle', this.globalMuted);
      muteBtn.innerHTML = `${this.globalMuted ? '🔇' : '🔊'} <span class="hide-compact-laptop">${this.globalMuted ? d.muteAllOn : d.muteAllOff}</span>`;
    }
  }

  // Formats schedule row time strictly according to the CURRENT active Time Mode (Section 七.5)!
  _formatModeSpecificScheduleMeta(wp, stopProg) {
    const isZh = this.lang === 'zh-TW';
    if (this.timeMode === 'year365') {
      const dayIdx = Math.min(365, Math.max(1, Math.round(1 + stopProg * 364)));
      const datePart = wp.monthDayStr || `Day ${dayIdx}`;
      return isZh ? `${datePart}（第 ${dayIdx} 天）` : `${datePart} · Day ${dayIdx}`;
    }
    if (this.timeMode === 'calendar') {
      const hrs = stopProg * 38.0;
      const h = Math.floor(hrs);
      const m = Math.floor((hrs - h) * 60);
      return isZh ? `聖誕航程 +${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m` : `Dec 24–25 +${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m`;
    }
    // Showcase Mode: Remaining countdown in minutes & seconds!
    let diff = stopProg - ((this.routeProgress % 1 + 1) % 1);
    if (diff < 0) diff += 1.0;
    const secRem = Math.round((diff * 960) / Math.max(0.1, this.speedMultiplier));
    const mm = Math.floor(secRem / 60);
    const ss = secRem % 60;
    return isZh ? `約 ${mm}分 ${String(ss).padStart(2, '0')}秒後` : `in ${mm}m ${String(ss).padStart(2, '0')}s`;
  }

  _renderSevenDayForecast() {
    const fcEl = document.getElementById('forecastList');
    if (!fcEl) return;
    fcEl.innerHTML = '';
    const isZh = this.lang === 'zh-TW';
    const days = computeSevenDayForecast(this.full365Schedule, this.routeProgress);
    days.forEach((item) => {
      const st = item.stop;
      const flag = st.flagCode || NeuralVoiceEngine.getFlagCode(st);
      const flagHtml = flag
        ? `<img src="https://flagcdn.com/w40/${flag}.png" style="width:20px;height:14px;border-radius:3px;vertical-align:middle;margin-right:5px;" alt="" />`
        : '🐋 ';
      const badge = item.dayOffset === 0 ? (isZh ? '今日站點' : 'TODAY') : (isZh ? `+${item.dayOffset} 天` : `Day +${item.dayOffset}`);
      const row = document.createElement('div');
      row.className = 'sched-item';
      row.tabIndex = 0;
      row.innerHTML = `
        <div>
          <div class="sched-name">${flagHtml}${st.nameEn}</div>
          <div class="sched-sub">${st.landmarkNameEn}</div>
        </div>
        <div class="sched-eta">${badge}<br/><span style="color:#bae6fd">${item.dateLabel}</span></div>
      `;
      const selectForecastRow = () => {
        this._unlockSensoryOnFirstGesture();
        this.timeMode = 'showcase';
        this._syncTimeModeButtons();
        this.routeProgress = st.progress365;
        if (st.type === 'ocean') {
          this.setCameraMode('ocean');
        } else {
          if (this.cameraMode === 'ocean') this._returnFromOceanToSavedStation();
          this.world?.flyToLocation(st.lon, st.lat, 1050, -22, -16, 1.8);
          this.world?.celebrateWaypointFireworks(st, this.globalMuted ? null : this.audio);
          this.voice.speakWaypoint(st, true);
        }
      };
      row.addEventListener('click', selectForecastRow);
      row.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectForecastRow(); } });
      fcEl.appendChild(row);
    });
  }

  _renderScheduleList() {
    const listEl = document.getElementById('scheduleList');
    if (!listEl) return;
    const q = (document.getElementById('scheduleSearch')?.value || '').toLowerCase().trim();
    listEl.innerHTML = '';

    const sourceList = this.scheduleFilter === 'all' ? this.full365Schedule : GLOBAL_WAYPOINTS;
    sourceList.forEach((wp, idx) => {
      if (this.scheduleFilter === 'peace_bridge' && !wp.isPeaceBridge) return;
      if (this.scheduleFilter === 'cathedral' && wp.type !== 'cathedral') return;
      if (this.scheduleFilter === 'ocean' && wp.type !== 'ocean') return;
      if (q) {
        const hay = `${wp.nameEn} ${wp.nameLocal} ${wp.landmarkNameEn} ${wp.greetingLocal}`.toLowerCase();
        if (!hay.includes(q)) return;
      }
      const stopProg = wp.progress365 ?? wp.curveU ?? (idx / Math.max(1, sourceList.length - 1));
      const etaStr = this._formatModeSpecificScheduleMeta(wp, stopProg);
      const row = document.createElement('div');
      row.className = 'sched-item';
      row.tabIndex = 0;
      const icon = wp.isPeaceBridge ? '🌈' : (wp.type === 'cathedral' ? '⛪' : (wp.type === 'ocean' ? '🐋' : (wp.featured ? '🇹🇼' : '🎄')));
      row.innerHTML = `
        <div>
          <div class="sched-name">${icon} ${wp.nameEn}</div>
          <div class="sched-sub">${wp.landmarkNameEn}</div>
        </div>
        <div class="sched-eta">${etaStr}</div>
      `;
      const activateRow = () => {
        this._unlockSensoryOnFirstGesture();
        this.timeMode = 'showcase';
        this._syncTimeModeButtons();
        this.routeProgress = stopProg;
        if (wp.isHero3D !== false) {
          const heroIdx = GLOBAL_WAYPOINTS.findIndex((h) => h.id === wp.id);
          if (heroIdx >= 0) this._activateWaypoint(heroIdx, true);
        } else {
          document.getElementById('wpRegionBadge').textContent = `${wp.monthDayStr || 'Global'} · World Tour`;
          document.getElementById('wpCountryTitle').textContent = wp.nameEn;
          document.getElementById('wpLocalSub').textContent = wp.nameLocal;
          document.getElementById('wpGreetingNative').textContent = wp.greetingLocal;
          document.getElementById('wpGreetingEn').textContent = wp.greetingEn;
          document.getElementById('wpLandmarkName').textContent = `🏛️ ${wp.landmarkNameEn}`;
          const fImg = document.getElementById('wpFlagImg');
          if (fImg && wp.flagCode) { fImg.style.display = 'block'; fImg.src = `https://flagcdn.com/w160/${wp.flagCode}.png`; }
          this.world?.celebrateWaypointFireworks(wp, this.globalMuted ? null : this.audio);
          this.voice.speakWaypoint(wp, true);
        }
        if (wp.type === 'ocean') {
          this.setCameraMode('ocean');
        } else {
          if (this.cameraMode === 'ocean') this._returnFromOceanToSavedStation();
          this.cameraMode = 'globe';
          this._flyToStationCloseUp(wp);
        }
      };
      row.addEventListener('click', activateRow);
      row.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activateRow(); } });
      listEl.appendChild(row);
    });
  }

  _updateClockAndProgress(dt) {
    if (this.timeMode === 'year365') {
      const now = new Date();
      const startOfYear = Date.UTC(now.getUTCFullYear(), 0, 1, 0, 0, 0);
      const endOfYear = Date.UTC(now.getUTCFullYear() + 1, 0, 1, 0, 0, 0);
      this.routeProgress = (now.getTime() - startOfYear) / (endOfYear - startOfYear);
    } else if (this.timeMode === 'calendar') {
      const now = new Date();
      const year = now.getUTCFullYear();
      const start = Date.UTC(year, 11, 24, 10, 0, 0);
      const end = Date.UTC(year, 11, 25, 22, 0, 0);
      const nowMs = now.getTime();
      if (nowMs >= start && nowMs <= end) {
        this.routeProgress = (nowMs - start) / (end - start);
      } else {
        const cycleMs = 24 * 60 * 1000;
        this.routeProgress = ((nowMs % cycleMs) + cycleMs) / cycleMs;
      }
    } else if (this.isPlayingRoute && dt > 0) {
      this.routeProgress += (dt / 960) * this.speedMultiplier;
      if (this.routeProgress >= 1.0) {
        this.routeProgress -= 1.0;
        this.orbitLap++;
      }
    }

    const curDayNum = Math.min(365, Math.max(1, Math.round(1 + ((this.routeProgress % 1 + 1) % 1) * 364)));
    const doyEl = document.getElementById('dayOfYearLabel');
    if (doyEl) {
      doyEl.textContent = this.lang === 'zh-TW'
        ? `第 ${curDayNum} / 365 站段`
        : `Step ${curDayNum} / 365`;
    }

    const scrubber = document.getElementById('routeScrubber');
    if (scrubber) scrubber.value = Math.round((this.routeProgress % 1) * 1000);

    const uNow = ((this.routeProgress % 1) + 1) % 1;
    let closestIdx = 0;
    let minUDiff = Infinity;
    for (let i = 0; i < GLOBAL_WAYPOINTS.length - 1; i++) {
      const wu = GLOBAL_WAYPOINTS[i].curveU ?? (i / (GLOBAL_WAYPOINTS.length - 1));
      let d = Math.abs(uNow - wu);
      if (d > 0.5) d = 1.0 - d;
      if (d < minUDiff) { minUDiff = d; closestIdx = i; }
    }
    if (closestIdx !== this.activeWaypointIndex && dt > 0) {
      this._activateWaypoint(closestIdx, false);
    }

    const nearest = this._findNearestWaypoint(this.userLocation.lat, this.userLocation.lon);
    const homeProg = nearest.wp.curveU ?? (nearest.index / (GLOBAL_WAYPOINTS.length - 1));
    let diff = homeProg - uNow;
    if (diff < 0) diff += 1.0;
    const secTotal = this.timeMode === 'showcase'
      ? Math.round((diff * 960) / Math.max(0.1, this.speedMultiplier))
      : Math.round(diff * 38 * 3600);
    const hh = Math.floor(secTotal / 3600);
    const mm = Math.floor((secTotal % 3600) / 60);
    const ss = secTotal % 60;
    const d = { ...UI_I18N.en, ...(UI_I18N[this.lang] || {}) };
    const gpsEl = document.getElementById('gpsReadout');
    if (gpsEl) {
      gpsEl.innerHTML = `📍 <strong>${this.userLocation.name}</strong> · ${d.gpsArrivingIn}: <span class="gps-countdown">${String(hh).padStart(2, '0')}h ${String(mm).padStart(2, '0')}m ${String(ss).padStart(2, '0')}s</span>`;
    }
  }

  _recordFrameTelemetry(rawDeltaMs) {
    this.frameIntervalsMs.push(rawDeltaMs);
    if (this.frameIntervalsMs.length > 120) this.frameIntervalsMs.shift();
    if (this.frameIntervalsMs.length % 30 === 0) {
      const avg = this.frameIntervalsMs.reduce((a, b) => a + b, 0) / this.frameIntervalsMs.length;
      const sorted = [...this.frameIntervalsMs].sort((a, b) => a - b);
      const p95 = sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95))];
      this.diagnostics.fps = Math.min(120, Math.max(1, Math.round(1000 / Math.max(1, avg))));
      this.diagnostics.p95FrameMs = Math.round(p95 * 10) / 10;
    }
  }

  _animate(nowMs = performance.now()) {
    requestAnimationFrame(this._animate);
    const rawDeltaMs = Math.max(1, nowMs - this._lastTimeMs);
    this._lastTimeMs = nowMs;
    this._recordFrameTelemetry(rawDeltaMs);

    const dt = Math.min(0.05, rawDeltaMs / 1000);
    this._elapsedSec += dt;
    const elapsed = this._elapsedSec;

    this._updateClockAndProgress(dt);
    this._updateSnowOverlay(dt, elapsed);

    const skipBtn = document.getElementById('btnSkipFlight');
    if (skipBtn) {
      const flying = Boolean(this.cameraMode !== 'ocean' && this.world?.isFlightActive?.());
      skipBtn.classList.toggle('hidden', !flying);
    }

    if (this.cameraMode === 'ocean') {
      this.oceanViewport?.update(dt, elapsed, this.reduceMotion);
    } else if (this.world) {
      const state = this.world.update(dt, elapsed, this.routeProgress, this.cameraMode === 'follow');
      const altEl = document.getElementById('altReadout');
      if (altEl && state) {
        const m = state.altitudeMeters;
        altEl.textContent = m >= 10000
          ? `Alt: ${Math.round(m / 1000).toLocaleString()} km`
          : `Alt: ${Math.round(m)} m`;
      }
    }
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.paxTerra = new PaxTerraApp();
});
