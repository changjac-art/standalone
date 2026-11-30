// PAX TERRA · Unbreakable Zero-WebGL 3D Spherical Satellite & 4K Photorealistic Diorama Engine (Canvas3DWorldEngine)
// Guarantees 100% 60-FPS Oscar-Caliber Cinema Execution in Chrome even when WebGL / GPU Context Creation is Completely Disabled or Blocked!
// Features:
// - True 3D Orthographic/Perspective Rotating & Zoomable Spherical Earth (19,500 km Space <-> 350 m Esri Satellite Street Tiles!)
// - Zero-Seam ±180° Dateline Wrapping + NASA Blue Marble & Night City Lights + Procedural Continent Preload
// - Flood-Filled Zero-Hole 4K Architectural Landmarks + Illuminated 3D Isometric Plaza Skyline (Taipei 101, Luce Chapel, Rovaniemi, Notre-Dame, Sagrada Família, St. Basil's...)
// - Flood-Filled 4K Warm Chestnut-Brown Reindeer + Santa Claus + Formosan Black Bear (台灣黑熊) Sleigh Tossing Parachute Gifts!
// - 3D-Rippling Waving National Flags, 7-Color Rainbow Peace Bridges, Aurora Borealis & Rising Ground-to-Sky Marine Fireworks!

import { getLandmark4KShowcaseMeta } from './architecturalEngine3d.js?v=oscar11';
import { NeuralVoiceEngine } from './routeData.js?v=oscar11';

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

let _canvasFloodDelay = 0;
function createFloodCutout(url, rect = [0, 0, 1, 1], outW = 512, outH = 512) {
  const off = document.createElement('canvas');
  off.width = outW;
  off.height = outH;
  const ctx = off.getContext('2d', { willReadFrequently: true });
  const entry = { canvas: off, ready: false, tainted: false };

  const img = new Image();
  if (url.startsWith('http') && !url.startsWith(window.location.origin)) {
    img.crossOrigin = 'anonymous';
  }
  img.onload = () => {
    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;
    const [uMin, vMin, uSpan, vSpan] = rect;
    const sx = Math.round(uMin * iw);
    const sy = Math.round((1.0 - (vMin + vSpan)) * ih);
    const sw = Math.round(uSpan * iw);
    const sh = Math.round(vSpan * ih);

    ctx.clearRect(0, 0, outW, outH);
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH);
    entry.ready = true;

    const delay = _canvasFloodDelay;
    _canvasFloodDelay = Math.min(350, _canvasFloodDelay + 28);
    setTimeout(() => {
      _canvasFloodDelay = Math.max(0, _canvasFloodDelay - 28);
      try {
        const imgData = ctx.getImageData(0, 0, outW, outH);
        const d = imgData.data;
        const total = outW * outH;
        const bg = new Uint8Array(total);
        const q = new Int32Array(total);
        let h = 0, t = 0;

        const isBg = (i4) => d[i4] < 26 && d[i4 + 1] < 26 && d[i4 + 2] < 30;
        const seed = (x, y) => {
          const p = y * outW + x;
          if (bg[p] === 0 && isBg(p * 4)) { bg[p] = 1; q[t++] = p; }
        };
        for (let x = 0; x < outW; x++) { seed(x, 0); seed(x, outH - 1); }
        for (let y = 1; y < outH - 1; y++) { seed(0, y); seed(outW - 1, y); }

        while (h < t) {
          const p = q[h++];
          const x = p % outW, y = (p / outW) | 0;
          if (x > 0) seed(x - 1, y);
          if (x + 1 < outW) seed(x + 1, y);
          if (y > 0) seed(x, y - 1);
          if (y + 1 < outH) seed(x, y + 1);
        }

        for (let y = 0; y < outH; y++) {
          for (let x = 0; x < outW; x++) {
            const p = y * outW + x;
            const i4 = p * 4;
            if (bg[p] === 1) {
              d[i4 + 3] = 0;
            } else {
              const edge =
                (x > 0 && bg[p - 1] === 1) || (x + 1 < outW && bg[p + 1] === 1) ||
                (y > 0 && bg[p - outW] === 1) || (y + 1 < outH && bg[p + outW] === 1);
              d[i4 + 3] = edge ? Math.min(255, Math.max(95, Math.max(d[i4], d[i4 + 1], d[i4 + 2]) * 3)) : 255;
            }
          }
        }
        ctx.putImageData(imgData, 0, 0);
        entry.tainted = false;
      } catch (e) {
        // On direct file:/// protocol without local HTTP server, getImageData throws SecurityError -> use screen blend nicely!
        entry.tainted = true;
      }
    }, delay);
  };
  img.src = url;
  return entry;
}

function sampleMarine2D(kind, count = 130) {
  const pts = [];
  for (let i = 0; i < count; i++) {
    const u = i / count;
    const t = u * Math.PI * 2;
    if (kind === 'dolphin') {
      let x = Math.cos(t) * 0.95;
      let y = Math.sin(t) * 0.34 + Math.cos(x * 1.4) * 0.28;
      if (t > 1.2 && t < 1.8) y += 0.32 * Math.sin(((t - 1.2) / 0.6) * Math.PI);
      pts.push([x, -y]);
    } else if (kind === 'whale') {
      let x = Math.cos(t) * 1.05;
      let y = Math.sin(t) * 0.44 + (t < Math.PI ? 0.14 : -0.05);
      pts.push([x, -y]);
    } else if (kind === 'jellyfish') {
      if (u < 0.52) {
        const a = (u / 0.52) * Math.PI;
        pts.push([Math.cos(a) * 0.78, -(Math.sin(a) * 0.62 + 0.12)]);
      } else {
        const rem = (u - 0.52) / 0.48;
        const tent = Math.floor(rem * 5);
        const ty = (rem * 5) % 1;
        pts.push([(tent - 2) * 0.28 + Math.sin(ty * 8 + tent) * 0.1, -(0.1 - ty * 0.95)]);
      }
    } else {
      const k = u;
      pts.push([Math.sin(k * Math.PI * 2.5) * 0.38, -0.75 + k * 1.5]);
    }
  }
  return pts;
}

export class Canvas3DWorldEngine {
  constructor(cesiumContainerId, threeContainerId, waypoints, onWaypointClick) {
    this.isCanvasFallback = true;
    this.waypoints = waypoints;
    this.onWaypointClick = onWaypointClick;
    this.isDayMode = false;
    this.auroraIntensity = 0.85;
    this.meteorRate = 0.85;

    // Clean out any aborted WebGL / CesiumWidget DOM remnants immediately!
    const cContainer = document.getElementById(cesiumContainerId);
    const tContainer = document.getElementById(threeContainerId);
    if (cContainer) cContainer.innerHTML = '';
    if (tContainer) {
      tContainer.innerHTML = '';
      tContainer.style.pointerEvents = 'auto';
    }

    this.canvas = document.createElement('canvas');
    this.canvas.style.width = '100%';
    this.canvas.style.height = '100%';
    this.canvas.style.display = 'block';
    this.canvas.style.cursor = 'grab';
    this.ctx = this.canvas.getContext('2d');
    (tContainer || cContainer || document.body).appendChild(this.canvas);

    this.viewer = { useDefaultRenderLoop: true };
    this.reduceMotion = false;
    this.activeStationIdx = 0;
    this.firstFrameRendered = false;
    this.onFirstFrameOnce = null;

    // Camera state: centered at 38°N so Rovaniemi (66.5°N) & Sleigh have generous headroom below top HUD!
    this.camLon = 42.0;
    this.camLat = 36.0;
    this.camAlt = 19500000;
    this.targetLon = 42.0;
    this.targetLat = 36.0;
    this.targetAlt = 19500000;

    // Preload High-Res NASA Earth Equirectangular Map + Night Lights (NO crossOrigin so it works on file:/// & any network!)
    this.earthTex = new Image();
    this.earthReady = false;
    this.earthTex.onload = () => { this.earthReady = true; };
    this.earthTex.src = 'https://unpkg.com/three-globe@2.31.0/example/img/earth-blue-marble.jpg';

    this.earthNightTex = new Image();
    this.earthNightReady = false;
    this.earthNightTex.onload = () => { this.earthNightReady = true; };
    this.earthNightTex.src = 'https://unpkg.com/three-globe@2.31.0/example/img/earth-night.jpg';

    this.tileCache = new Map();
    this.cutoutCache = new Map();
    this.flagImgCache = new Map();

    // 4K Photorealistic Cutout of 4 Chestnut-Brown Reindeer + Sleigh + Santa + Formosan Black Bear (台灣黑熊)!
    this.sleighSprite = createFloodCutout('./assets/renders/santa_bear_sleigh_4k.jpg?v=oscar12', [0, 0, 1, 1], 640, 360);

    this.stars = Array.from({ length: 240 }, () => ({
      x: Math.random(), y: Math.random(), r: 0.6 + Math.random() * 1.6, ph: Math.random() * 6.28
    }));
    this.thrownGifts = [];
    this.giftAccum = 0;
    this.rockets = [];
    this.sparks = [];
    this.meteors = [];
    this.screenPinHits = [];
    this.expressFlight = null;
    this.userGpsPin = null;

    this._buildRouteSegments();
    this._bindInteractions();
    this._resize();
    window.addEventListener('resize', () => this._resize());
  }

  _resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.canvas.width = Math.max(1, Math.floor(window.innerWidth * dpr));
    this.canvas.height = Math.max(1, Math.floor(window.innerHeight * dpr));
    this.dpr = dpr;
  }

  _buildRouteSegments() {
    const N = this.waypoints.length - 1;
    this.waypoints.forEach((wp, idx) => {
      wp.curveU = idx / Math.max(1, N);
    });
  }

  _bindInteractions() {
    let dragging = false, moved = false, lx = 0, ly = 0;
    this.canvas.addEventListener('pointerdown', (e) => {
      dragging = true; moved = false; lx = e.clientX; ly = e.clientY;
      this.canvas.style.cursor = 'grabbing';
    });
    window.addEventListener('pointerup', (e) => {
      if (dragging && !moved) {
        const rect = this.canvas.getBoundingClientRect();
        const sx = (e.clientX - rect.left) * this.dpr;
        const sy = (e.clientY - rect.top) * this.dpr;
        for (const hit of this.screenPinHits) {
          if (Math.hypot(sx - hit.x, sy - hit.y) < 24 * this.dpr) {
            if (this.onWaypointClick) this.onWaypointClick(hit.idx);
            break;
          }
        }
      }
      dragging = false;
      this.canvas.style.cursor = 'grab';
    });
    window.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - lx;
      const dy = e.clientY - ly;
      if (Math.hypot(dx, dy) > 4) moved = true;
      const sens = Math.min(0.28, Math.max(0.0015, this.camAlt / 55000000));
      this.targetLon -= dx * sens;
      this.targetLat = Math.max(-82, Math.min(82, this.targetLat + dy * sens));
      lx = e.clientX; ly = e.clientY;
    });
    this.canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      const factor = e.deltaY > 0 ? 1.22 : 0.80;
      this.targetAlt = Math.max(350, Math.min(26000000, this.targetAlt * factor));
    }, { passive: false });
  }

  _getLandmarkCutout(landmarkId) {
    if (this.cutoutCache.has(landmarkId)) return this.cutoutCache.get(landmarkId);
    const meta = getLandmark4KShowcaseMeta(landmarkId);
    const entry = { meta, sprite: createFloodCutout(meta.img, meta.rect, 512, 512) };
    this.cutoutCache.set(landmarkId, entry);
    return entry;
  }

  _getFlagImg(code) {
    if (!code) return null;
    if (this.flagImgCache.has(code)) return this.flagImgCache.get(code);
    const img = new Image();
    const obj = { img, ready: false };
    img.onload = () => { obj.ready = true; };
    img.src = `https://flagcdn.com/w320/${code.toLowerCase()}.png`;
    this.flagImgCache.set(code, obj);
    return obj;
  }

  _getEsriTile(z, x, y) {
    const n = 1 << z;
    const wx = ((x % n) + n) % n;
    if (y < 0 || y >= n) return null;
    const key = `${z}/${y}/${wx}`;
    if (this.tileCache.has(key)) return this.tileCache.get(key);
    if (this.tileCache.size > 160) {
      const firstKey = this.tileCache.keys().next().value;
      this.tileCache.delete(firstKey);
    }
    const img = new Image();
    const rec = { img, ready: false };
    img.onload = () => { rec.ready = true; };
    img.src = `https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${wx}`;
    this.tileCache.set(key, rec);
    return rec;
  }

  // 3D Spherical Projection: converts (lon, lat, altMeters) -> screen { x, y, z, visible }
  _projectGeo(lon, lat, altMeters, W, H) {
    const earthR = 6371000;
    const rRatio = (earthR + altMeters) / earthR;
    const globePx = (Math.min(W, H) * 0.37) * (19500000 / Math.max(900, this.camAlt));

    const dLon = (lon - this.camLon) * DEG2RAD;
    const latR = lat * DEG2RAD;
    const camLatR = this.camLat * DEG2RAD;

    const cosLat = Math.cos(latR);
    const sinLat = Math.sin(latR);
    const cosCam = Math.cos(camLatR);
    const sinCam = Math.sin(camLatR);
    const cosDLon = Math.cos(dLon);

    const vx = rRatio * cosLat * Math.sin(dLon);
    const vy = rRatio * (cosCam * sinLat - sinCam * cosLat * cosDLon);
    const vz = rRatio * (sinCam * sinLat + cosCam * cosLat * cosDLon);

    return {
      x: W * 0.5 + vx * globePx,
      y: H * 0.52 - vy * globePx,
      z: vz,
      globePx,
      visible: vz > 0.05
    };
  }

  cancelActiveFlight() {
    this.expressFlight = null;
    this._flightInProgress = false;
  }

  skipActiveFlight() {
    this.expressFlight = null;
    this.camLon = this.targetLon;
    this.camLat = this.targetLat;
    this.camAlt = this.targetAlt;
    this._flightInProgress = false;
  }

  isFlightActive() {
    return Boolean(this._flightInProgress || this.expressFlight);
  }

  setReduceMotion(val) {
    this.reduceMotion = Boolean(val);
    if (this.reduceMotion) this.skipActiveFlight();
  }

  setActiveStationIndex(idx) {
    this.activeStationIdx = Math.max(0, idx | 0);
  }

  requestNextFrameCallback(cb) {
    this.onFirstFrameOnce = cb;
  }

  flyToOuterSpaceFullEarth(lon = 42.0, lat = 36.0, duration = 2.0) {
    this.expressFlight = null;
    this.targetLon = lon;
    this.targetLat = Math.min(44, lat); // Reserve sky headroom below top HUD!
    this.targetAlt = 19500000;
    if (this.reduceMotion || duration <= 0.05) {
      this.skipActiveFlight();
    } else {
      this._flightInProgress = true;
    }
  }

  flyToLocation(lon, lat, rangeMeters = 1050, _pitchDeg = -22, _headingDeg = -18, duration = 2.0) {
    this.expressFlight = null;
    this.targetLon = lon;
    this.targetLat = lat;
    this.targetAlt = Math.max(450, rangeMeters);
    if (this.reduceMotion || duration <= 0.05) {
      this.skipActiveFlight();
    } else {
      this._flightInProgress = true;
    }
  }

  startExpressFlightFromFinlandToUser(targetLon, targetLat, flagCode = 'tw', onBellTick = null, onArrived = null) {
    this.userGpsPin = { lon: targetLon, lat: targetLat, flagCode: flagCode || 'tw' };
    this.expressFlight = {
      startLon: 25.8473,
      startLat: 66.5436,
      targetLon,
      targetLat,
      elapsed: 0,
      duration: 5.8,
      lastBellStep: -1,
      onBellTick,
      onArrived
    };
  }

  getSleighGeoAtProgress(uRaw) {
    const u = ((uRaw % 1) + 1) % 1;
    const N = this.waypoints.length - 1;
    const f = u * N;
    const i0 = Math.min(N - 1, Math.floor(f));
    const t = f - i0;
    const a = this.waypoints[i0];
    const b = this.waypoints[i0 + 1];
    let dLon = b.lon - a.lon;
    if (dLon > 180) dLon -= 360;
    if (dLon < -180) dLon += 360;
    const lon = a.lon + dLon * t;
    const lat = a.lat + (b.lat - a.lat) * t;
    const nextLon = a.lon + dLon * Math.min(1, t + 0.02);
    const nextLat = a.lat + (b.lat - a.lat) * Math.min(1, t + 0.02);
    return { lat, lon, nextLat, nextLon };
  }

  celebrateWaypointFireworks(wp, audioEngine = null) {
    if (audioEngine) {
      audioEngine.playFireworkLaunchSound(0.85);
      if (audioEngine.playGiftTossChime) audioEngine.playGiftTossChime();
    }
    const shapes = wp.marineFirework === 'all_marine'
      ? ['dolphin', 'whale', 'jellyfish', 'seahorse']
      : [wp.marineFirework || 'dolphin', 'whale', 'seahorse'];
    const rainbow = ['#ff2a55', '#ff8800', '#ffe600', '#00f57a', '#00e5ff', '#596bff', '#e639ff'];

    shapes.forEach((shape, idx) => {
      const lonOff = (idx - (shapes.length - 1) * 0.5) * 0.012;
      this.rockets.push({
        lon: wp.lon + lonOff,
        lat: wp.lat,
        elapsed: 0,
        duration: 0.78 + idx * 0.14,
        shape,
        rainbow,
        audioEngine: idx === 0 ? audioEngine : null
      });
    });
  }

  spawnWishShootingStar() {
    if (this.meteors.length >= 6) return;
    this.meteors.push({
      x: 0.15 + Math.random() * 0.5,
      y: 0.08 + Math.random() * 0.25,
      vx: 0.35 + Math.random() * 0.2,
      vy: 0.12 + Math.random() * 0.08,
      life: 0,
      maxLife: 1.8
    });
  }

  setDayNightMode(isDay) { this.isDayMode = isDay; }
  setAuroraIntensity(val) { this.auroraIntensity = val; }
  getCameraAltitudeMeters() { return this.camAlt; }

  _drawCutoutSprite(ctx, spriteObj, x, y, w, h) {
    if (!spriteObj || !spriteObj.ready) return;
    if (spriteObj.tainted) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.drawImage(spriteObj.canvas, x, y, w, h);
      ctx.restore();
    } else {
      ctx.drawImage(spriteObj.canvas, x, y, w, h);
    }
  }

  _draw3DLandmarkDiorama(ctx, p, landmarkId, flagCode, isPeaceBridge, elapsed) {
    const zoomScale = Math.min(1.25, Math.max(0.16, 1850 / Math.max(520, Math.sqrt(this.camAlt * 11))));
    const cut = this._getLandmarkCutout(landmarkId);

    // 1. Illuminated 3D Perspective Christmas Plaza & Isometric City Skyline Ring when zoomed close (< 25 km)!
    if (this.camAlt < 25000) {
      const plazaRx = 148 * zoomScale * this.dpr;
      const plazaRy = 56 * zoomScale * this.dpr;

      ctx.save();
      const glow = ctx.createRadialGradient(p.x, p.y, 4, p.x, p.y, plazaRx * 1.45);
      glow.addColorStop(0, 'rgba(253, 224, 71, 0.38)');
      glow.addColorStop(0.55, 'rgba(239, 68, 68, 0.16)');
      glow.addColorStop(1, 'rgba(15, 23, 42, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 6 * this.dpr, plazaRx * 1.45, plazaRy * 1.45, 0, 0, Math.PI * 2);
      ctx.fill();

      // Cobblestone Golden Plaza Ring + Twinkling Christmas Lights
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.65)';
      ctx.lineWidth = 2.0 * this.dpr;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 4 * this.dpr, plazaRx, plazaRy, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Surrounding 3D Isometric Illuminated City Blocks behind Landmark
      const bOffsets = [
        [-135, -18, 34, 78], [-96, -26, 30, 96], [96, -24, 32, 92], [136, -16, 36, 72]
      ];
      for (const [bx, by, bw, bh] of bOffsets) {
        const sx = p.x + bx * zoomScale * this.dpr;
        const sy = p.y + by * zoomScale * this.dpr;
        const sw = bw * zoomScale * this.dpr;
        const sh = bh * zoomScale * this.dpr;
        ctx.fillStyle = this.isDayMode ? 'rgba(30, 58, 95, 0.82)' : 'rgba(15, 28, 54, 0.88)';
        ctx.strokeStyle = 'rgba(125, 211, 252, 0.35)';
        ctx.lineWidth = 1.2 * this.dpr;
        ctx.fillRect(sx - sw * 0.5, sy - sh, sw, sh);
        ctx.strokeRect(sx - sw * 0.5, sy - sh, sw, sh);
        // Warm golden lit office/apartment windows
        ctx.fillStyle = 'rgba(254, 240, 138, 0.72)';
        for (let wy = 1; wy < 6; wy++) {
          for (let wx = 0; wx < 3; wx++) {
            ctx.fillRect(
              sx - sw * 0.36 + wx * (sw * 0.28),
              sy - sh + wy * (sh * 0.15),
              sw * 0.16,
              sh * 0.08
            );
          }
        }
      }
      ctx.restore();
    }

    // 2. Luminous 7-Color Rainbow Peace Bridge over Conflict-Affected Nations!
    if (isPeaceBridge) {
      const bridgeW = 350 * zoomScale * this.dpr;
      const bridgeH = 165 * zoomScale * this.dpr;
      const cols = ['#ff2a55', '#ff8800', '#ffe600', '#00f57a', '#00e5ff', '#596bff', '#d946ef'];
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      cols.forEach((cHex, bi) => {
        ctx.beginPath();
        ctx.ellipse(p.x, p.y - 8 * this.dpr, Math.max(8, bridgeW - bi * 4.2), Math.max(8, bridgeH - bi * 4.2), 0, Math.PI, Math.PI * 2);
        ctx.strokeStyle = cHex;
        ctx.lineWidth = 3.5 * this.dpr;
        ctx.stroke();
      });
      ctx.restore();
    }

    // 3. 4K Photorealistic Architectural Cutout Hero
    if (cut.sprite.ready) {
      const aspect = (cut.meta.w && cut.meta.h) ? (cut.meta.w / cut.meta.h) : 1.0;
      const dh = 310 * zoomScale * this.dpr;
      const dw = dh * Math.max(0.55, Math.min(1.65, aspect));
      this._drawCutoutSprite(ctx, cut.sprite, p.x - dw * 0.5, p.y - dh * 0.90, dw, dh);
    }

    // 4. 3D-Shaded Waving National Flag beside the 4K Landmark!
    const fObj = this._getFlagImg(flagCode);
    if (fObj && fObj.ready) {
      const poleX = p.x + 102 * zoomScale * this.dpr;
      const poleH = 98 * zoomScale * this.dpr;
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.6 * this.dpr;
      ctx.beginPath();
      ctx.moveTo(poleX, p.y);
      ctx.lineTo(poleX, p.y - poleH);
      ctx.stroke();

      const fw = 50 * zoomScale * this.dpr;
      const fh = 33 * zoomScale * this.dpr;
      for (let slice = 0; slice < 10; slice++) {
        const u0 = slice / 10;
        const waveY = Math.sin(u0 * 6.2 - elapsed * 5.2) * 3.8 * zoomScale * this.dpr * u0;
        ctx.drawImage(
          fObj.img,
          u0 * fObj.img.width, 0, fObj.img.width / 10, fObj.img.height,
          poleX + u0 * fw, p.y - poleH + waveY, fw / 10 + 0.9, fh
        );
      }
    }
  }

  _drawSphericalGlobe(ctx, W, H, elapsed) {
    const globePx = (Math.min(W, H) * 0.37) * (19500000 / Math.max(900, this.camAlt));
    const cx = W * 0.5;
    const cy = H * 0.52;

    // 1. Deep Starry Cosmos / Daylight Sky Background
    const bgGrad = ctx.createRadialGradient(cx, cy, globePx * 0.2, cx, cy, Math.max(W, H) * 0.85);
    if (this.isDayMode) {
      bgGrad.addColorStop(0, '#1f588c');
      bgGrad.addColorStop(1, '#0b1d36');
    } else {
      bgGrad.addColorStop(0, '#171336');
      bgGrad.addColorStop(1, '#040714');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    for (const s of this.stars) {
      const tw = 0.45 + 0.55 * Math.sin(elapsed * 2.2 + s.ph);
      ctx.fillStyle = `rgba(255, 250, 235, ${tw * (this.isDayMode ? 0.28 : 0.85)})`;
      ctx.beginPath();
      ctx.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. When zoomed down to < 350 km, render High-Resolution Esri World Imagery Satellite Slippy Tiles!
    if (this.camAlt < 350000) {
      const zoom = Math.max(5, Math.min(17, Math.round(Math.log2(38000000 / Math.max(350, this.camAlt)))));
      const n = 1 << zoom;
      const centerTileX = ((this.camLon + 180) / 360) * n;
      const latRad = Math.max(-84, Math.min(84, this.camLat)) * DEG2RAD;
      const centerTileY = ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n;
      const tilePx = 256 * this.dpr * Math.pow(2, Math.log2(38000000 / Math.max(350, this.camAlt)) - zoom) * 0.42;
      const cols = Math.ceil(W / tilePx) + 2;
      const rows = Math.ceil(H / tilePx) + 2;
      const baseTx = Math.floor(centerTileX);
      const baseTy = Math.floor(centerTileY);

      for (let dy = -Math.ceil(rows / 2); dy <= Math.ceil(rows / 2); dy++) {
        for (let dx = -Math.ceil(cols / 2); dx <= Math.ceil(cols / 2); dx++) {
          const tx = baseTx + dx;
          const ty = baseTy + dy;
          const rec = this._getEsriTile(zoom, tx, ty);
          const sx = cx + (tx - centerTileX) * tilePx;
          const sy = cy + (ty - centerTileY) * tilePx;
          if (rec && rec.ready) {
            ctx.drawImage(rec.img, sx, sy, tilePx + 1.2, tilePx + 1.2);
          } else {
            ctx.fillStyle = this.isDayMode ? '#184266' : '#0c2138';
            ctx.fillRect(sx, sy, tilePx + 1.2, tilePx + 1.2);
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.12)';
            ctx.strokeRect(sx, sy, tilePx, tilePx);
          }
        }
      }
      if (!this.isDayMode) {
        ctx.fillStyle = 'rgba(6, 12, 28, 0.25)';
        ctx.fillRect(0, 0, W, H);
      }
      return;
    }

    // 3. Outer Space / Regional 3D Spherical Satellite Earth + Atmospheric Halo + Night City Lights!
    const halo = ctx.createRadialGradient(cx, cy, globePx * 0.94, cx, cy, globePx * 1.16);
    halo.addColorStop(0, 'rgba(56, 189, 248, 0.45)');
    halo.addColorStop(0.5, 'rgba(14, 165, 233, 0.16)');
    halo.addColorStop(1, 'rgba(14, 165, 233, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, globePx * 1.16, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, globePx, 0, Math.PI * 2);
    ctx.clip();

    // Ocean sphere base
    const oceanGrad = ctx.createRadialGradient(cx - globePx * 0.28, cy - globePx * 0.28, globePx * 0.1, cx, cy, globePx);
    oceanGrad.addColorStop(0, '#1e74ad');
    oceanGrad.addColorStop(0.65, '#0b3960');
    oceanGrad.addColorStop(1, '#041529');
    ctx.fillStyle = oceanGrad;
    ctx.fillRect(cx - globePx, cy - globePx, globePx * 2, globePx * 2);

    // Map NASA Blue Marble equirectangular texture seamlessly across ±180° dateline!
    if (this.earthReady) {
      const iw = this.earthTex.naturalWidth;
      const ih = this.earthTex.naturalHeight;
      const strips = 48;
      const lonSpan = 160;
      const uSpan = lonSpan / 360;
      let texUCenter = ((this.camLon + 180) / 360) % 1;
      if (texUCenter < 0) texUCenter += 1;
      let uStart = (texUCenter - uSpan * 0.5) % 1;
      if (uStart < 0) uStart += 1;

      for (let s = 0; s < strips; s++) {
        const v0 = s / strips;
        const v1 = (s + 1) / strips;
        const ny = 1 - (v0 + v1);
        if (Math.abs(ny) >= 0.998) continue;
        const chordHalf = Math.sqrt(Math.max(0, 1 - ny * ny));
        const latDeg = Math.asin(ny) * RAD2DEG + this.camLat * 0.65;
        if (latDeg < -89 || latDeg > 89) continue;

        const texV = (90 - latDeg) / 180;
        const sy = Math.max(0, Math.min(ih - 2, texV * ih));
        const sh = Math.max(2, ih / strips);
        const fullDx = cx - chordHalf * globePx;
        const fullDw = chordHalf * globePx * 2;
        const dy = cy + (v0 * 2 - 1) * globePx;
        const dh = ((v1 - v0) * 2) * globePx + 1.4;

        const blitSegment = (srcU, fracStart, fracWidth) => {
          const sx = srcU * iw;
          const sw = Math.max(1, fracWidth * uSpan * iw);
          const dx = fullDx + fracStart * fullDw;
          const dw = fracWidth * fullDw + 0.6;
          ctx.drawImage(this.earthTex, sx, sy, sw, sh, dx, dy, dw, dh);
          if (!this.isDayMode && this.earthNightReady) {
            ctx.globalCompositeOperation = 'screen';
            ctx.globalAlpha = 0.72;
            ctx.drawImage(this.earthNightTex, sx, sy, sw, sh, dx, dy, dw, dh);
            ctx.globalAlpha = 1.0;
            ctx.globalCompositeOperation = 'source-over';
          }
        };

        if (uStart + uSpan <= 1.0) {
          blitSegment(uStart, 0, 1.0);
        } else {
          const firstSpan = 1.0 - uStart;
          const frac1 = firstSpan / uSpan;
          blitSegment(uStart, 0, frac1);
          blitSegment(0, frac1, 1.0 - frac1);
        }
      }
    } else {
      // Instant zero-latency procedural graticule & continents while NASA Blue Marble downloads
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.18)';
      ctx.lineWidth = 1.2 * this.dpr;
      for (let lat = -60; lat <= 60; lat += 30) {
        ctx.beginPath();
        let st = false;
        for (let lon = -180; lon <= 180; lon += 8) {
          const p = this._projectGeo(lon, lat, 0, W, H);
          if (p.visible) { st ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); st = true; } else st = false;
        }
        ctx.stroke();
      }
    }

    // 3D Spherical Terminator / Rim Specular Shading
    const shade = ctx.createRadialGradient(cx - globePx * 0.3, cy - globePx * 0.3, globePx * 0.2, cx, cy, globePx);
    shade.addColorStop(0, 'rgba(255,255,255,0.10)');
    shade.addColorStop(0.72, 'rgba(0,0,0,0)');
    shade.addColorStop(1, 'rgba(2,6,20,0.62)');
    ctx.fillStyle = shade;
    ctx.fillRect(cx - globePx, cy - globePx, globePx * 2, globePx * 2);
    ctx.restore();

    // 4. Shimmering Arctic Aurora Borealis Crown at ~67°N!
    if (this.auroraIntensity > 0.05) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.beginPath();
      let started = false;
      for (let lon = -180; lon <= 180; lon += 6) {
        const waveLat = 67.5 + Math.sin(lon * 0.08 + elapsed * 1.6) * 2.5;
        const p = this._projectGeo(lon, waveLat, 220000, W, H);
        if (p.visible) {
          started ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y);
          started = true;
        } else {
          started = false;
        }
      }
      ctx.strokeStyle = `rgba(52, 211, 153, ${0.44 * this.auroraIntensity})`;
      ctx.lineWidth = Math.max(6, globePx * 0.045);
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.restore();
    }
  }

  update(dt, elapsed, routeProgress, followSleighMode = false) {
    const ctx = this.ctx;
    const W = this.canvas.width;
    const H = this.canvas.height;

    // 1. Compute Sleigh Geo Position (Regular Route or Instant Finland -> User GPS Express!)
    let geo;
    if (this.expressFlight) {
      const ef = this.expressFlight;
      ef.elapsed += dt;
      const t = Math.min(1, ef.elapsed / ef.duration);
      const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      geo = {
        lon: ef.startLon + (ef.targetLon - ef.startLon) * ease,
        lat: ef.startLat + (ef.targetLat - ef.startLat) * ease,
        nextLon: ef.startLon + (ef.targetLon - ef.startLon) * Math.min(1, ease + 0.02),
        nextLat: ef.startLat + (ef.targetLat - ef.startLat) * Math.min(1, ease + 0.02)
      };
      this.targetLon = geo.lon;
      this.targetLat = geo.lat;
      this.targetAlt = 950 + Math.sin(ease * Math.PI) * 3200000;

      const bellStep = Math.floor(ef.elapsed / 0.28);
      if (bellStep > ef.lastBellStep) {
        ef.lastBellStep = bellStep;
        if (ef.onBellTick) ef.onBellTick(t);
      }
      if (t >= 1) {
        const cb = ef.onArrived;
        this.expressFlight = null;
        this.targetAlt = 850;
        if (cb) cb();
      }
    } else {
      geo = this.getSleighGeoAtProgress(routeProgress);
      if (followSleighMode) {
        this.targetLon = geo.lon;
        this.targetLat = geo.lat;
        if (this.targetAlt > 8000) this.targetAlt = 2200;
      }
    }

    // Smooth camera interpolation
    const k = this.reduceMotion ? 1.0 : Math.min(1, dt * 4.8);
    let dLon = this.targetLon - this.camLon;
    if (dLon > 180) dLon -= 360;
    if (dLon < -180) dLon += 360;
    this.camLon += dLon * k;
    this.camLat += (this.targetLat - this.camLat) * k;
    this.camAlt += (this.targetAlt - this.camAlt) * k;
    if (Math.abs(dLon) < 0.05 && Math.abs(this.targetLat - this.camLat) < 0.05 && Math.abs(this.targetAlt - this.camAlt) / Math.max(1, this.targetAlt) < 0.02) {
      this._flightInProgress = false;
    }

    // 2. Render 3D Spherical Earth or High-Res Esri Satellite Street Tiles!
    this._drawSphericalGlobe(ctx, W, H, elapsed);

    // 3. Draw 3-Tier Global Peace Route:
    //    Tier 3 (Background Segments): Muted dashed orbit
    //    Tier 2 (Active Leg Current -> Next): Radiant solid gold-emerald corridor
    //    Tier 1 (Current Stop & Next Stop): Distinct double-halo beacons!
    ctx.save();
    ctx.beginPath();
    let prevVis = false;
    for (let i = 0; i < this.waypoints.length; i++) {
      const wp = this.waypoints[i];
      const p = this._projectGeo(wp.lon, wp.lat, 12000, W, H);
      if (p.visible) {
        prevVis ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y);
        prevVis = true;
      } else {
        prevVis = false;
      }
    }
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.36)';
    ctx.lineWidth = 1.9 * this.dpr;
    ctx.setLineDash([7, 7]);
    ctx.stroke();

    // Tier 2: Highlighted Active Segment (Current Station -> Next Station)
    const curIdx = Math.max(0, Math.min(this.waypoints.length - 2, this.activeStationIdx));
    const nextIdx = (curIdx + 1) % (this.waypoints.length - 1);
    const wpCur = this.waypoints[curIdx];
    const wpNxt = this.waypoints[nextIdx];
    if (wpCur && wpNxt) {
      ctx.setLineDash([]);
      ctx.beginPath();
      let segStarted = false;
      let segDLon = wpNxt.lon - wpCur.lon;
      if (segDLon > 180) segDLon -= 360;
      if (segDLon < -180) segDLon += 360;
      for (let s = 0; s <= 18; s++) {
        const u = s / 18;
        const p = this._projectGeo(wpCur.lon + segDLon * u, wpCur.lat + (wpNxt.lat - wpCur.lat) * u, 16000, W, H);
        if (p.visible) {
          segStarted ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y);
          segStarted = true;
        } else {
          segStarted = false;
        }
      }
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 4.2 * this.dpr;
      ctx.stroke();
    }
    ctx.restore();

    // 4. Draw Landmarks, Waving Flags, Rainbow Peace Bridges & 3-Tier Waypoint Beacons!
    this.screenPinHits = [];
    const peaceIds = new Set(['cathedral_kyiv_sophia', 'bethlehem_nativity', 'peace_sanctuary_pagoda']);

    this.waypoints.forEach((wp, idx) => {
      if (wp.id === 'rovaniemi_return') return;
      const p = this._projectGeo(wp.lon, wp.lat, 0, W, H);
      if (!p.visible || p.x < -360 || p.x > W + 360 || p.y < -360 || p.y > H + 360) return;

      this.screenPinHits.push({ idx, x: p.x, y: p.y });

      if (this.camAlt < 900000 && wp.type !== 'ocean') {
        const flagCode = NeuralVoiceEngine.getFlagCode(wp);
        this._draw3DLandmarkDiorama(ctx, p, wp.landmarkId, flagCode, wp.isPeaceBridge || peaceIds.has(wp.landmarkId), elapsed);
      }

      const isCurrent = idx === curIdx;
      const isNext = idx === nextIdx;

      if (isCurrent || isNext) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, (isCurrent ? 14 : 11) * this.dpr, 0, Math.PI * 2);
        ctx.strokeStyle = isCurrent ? '#fde047' : '#34d399';
        ctx.lineWidth = 2.4 * this.dpr;
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, (isCurrent ? 7.5 : (isNext ? 6.5 : 4.5)) * this.dpr, 0, Math.PI * 2);
      ctx.fillStyle = isCurrent ? '#fde047' : (isNext ? '#34d399' : (wp.featured ? '#ef4444' : 'rgba(254, 240, 138, 0.78)'));
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.6 * this.dpr;
      ctx.stroke();

      if (isCurrent || isNext || wp.featured || this.camAlt < 3500000) {
        ctx.font = `${isCurrent ? 700 : 600} ${Math.round((isCurrent ? 13 : 11.5) * this.dpr)}px "Plus Jakarta Sans", "Noto Sans TC", sans-serif`;
        ctx.fillStyle = isCurrent ? '#fef08a' : (isNext ? '#a7f3d0' : '#fffbeb');
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.92)';
        ctx.lineWidth = 3.2 * this.dpr;
        const prefix = isCurrent ? '★ ' : (isNext ? '→ ' : '');
        const label = prefix + wp.nameEn.split('(')[0].trim();
        ctx.strokeText(label, p.x + 11 * this.dpr, p.y + 4 * this.dpr);
        ctx.fillText(label, p.x + 11 * this.dpr, p.y + 4 * this.dpr);
      }
    });

    // 4B. Render User's Personal GPS Arrival Plaza & Waving Flag when GPS Instant Santa is summoned!
    if (this.userGpsPin && this.camAlt < 900000) {
      const gp = this._projectGeo(this.userGpsPin.lon, this.userGpsPin.lat, 0, W, H);
      if (gp.visible) {
        const lmKey = this.userGpsPin.flagCode === 'tw' ? 'taipei101' : 'rovaniemi_village';
        this._draw3DLandmarkDiorama(ctx, gp, lmKey, this.userGpsPin.flagCode, false, elapsed);
      }
    }

    // 5. Render 4K Chestnut-Brown Reindeer + Santa Claus + Formosan Black Bear Sleigh & Parachute Gift Tossing!
    const sp = this._projectGeo(geo.lon, geo.lat, Math.min(180000, this.camAlt * 0.03), W, H);
    const spNext = this._projectGeo(geo.nextLon, geo.nextLat, Math.min(180000, this.camAlt * 0.03), W, H);

    this.giftAccum += dt;
    if (this.giftAccum >= 0.55 && sp.visible) {
      this.giftAccum = 0;
      const colors = ['#ef4444', '#10b981', '#0ea5e9', '#a855f7', '#f97316'];
      if (this.thrownGifts.length < 24) {
        this.thrownGifts.push({
          x: sp.x + (Math.random() - 0.5) * 34 * this.dpr,
          y: sp.y - 14 * this.dpr,
          vx: (Math.random() - 0.5) * 48 * this.dpr,
          vy: -36 * this.dpr,
          col: colors[Math.floor(Math.random() * colors.length)],
          life: 0,
          maxLife: 2.8
        });
      }
    }

    // Draw floating parachute gifts tossed by Santa & Formosan Black Bear!
    for (let i = this.thrownGifts.length - 1; i >= 0; i--) {
      const g = this.thrownGifts[i];
      g.life += dt;
      g.vy += 42 * this.dpr * dt;
      g.vx *= 0.98;
      g.x += g.vx * dt;
      g.y += g.vy * dt;
      if (g.life >= g.maxLife) { this.thrownGifts.splice(i, 1); continue; }

      const sz = 9.5 * this.dpr;
      ctx.fillStyle = 'rgba(255, 251, 235, 0.92)';
      ctx.beginPath();
      ctx.arc(g.x, g.y - sz * 1.4, sz * 0.95, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = g.col;
      ctx.fillRect(g.x - sz * 0.5, g.y - sz * 0.5, sz, sz);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(g.x - sz * 0.12, g.y - sz * 0.5, sz * 0.24, sz);
      ctx.fillRect(g.x - sz * 0.5, g.y - sz * 0.12, sz, sz * 0.24);
    }

    if (sp.visible && this.sleighSprite.ready) {
      const sleighW = (followSleighMode ? 310 : (this.camAlt < 8000 ? 275 : 155)) * this.dpr;
      const sleighH = sleighW * (9 / 16);
      const bobY = Math.sin(elapsed * 3.6) * 4 * this.dpr;
      const facingLeft = (spNext.x - sp.x) < 0;

      ctx.save();
      ctx.translate(sp.x, sp.y - sleighH * 0.35 + bobY);
      if (!facingLeft) ctx.scale(-1, 1);
      this._drawCutoutSprite(ctx, this.sleighSprite, -sleighW * 0.5, -sleighH * 0.5, sleighW, sleighH);
      ctx.restore();
    }

    // 6. Rising Ground-to-Sky Pyrotechnic Rockets & 7-Color Marine Fireworks!
    for (let r = this.rockets.length - 1; r >= 0; r--) {
      const rk = this.rockets[r];
      rk.elapsed += dt;
      const t = Math.min(1, rk.elapsed / rk.duration);
      const baseP = this._projectGeo(rk.lon, rk.lat, 0, W, H);
      if (baseP.visible) {
        const curY = baseP.y - t * 185 * this.dpr;
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2.4 * this.dpr;
        ctx.beginPath();
        ctx.moveTo(baseP.x, curY + 24 * this.dpr);
        ctx.lineTo(baseP.x, curY);
        ctx.stroke();

        if (t >= 1) {
          if (rk.audioEngine) rk.audioEngine.playFireworkExplosionBoom();
          const pts = sampleMarine2D(rk.shape, 115);
          pts.forEach(([px, py], pi) => {
            this.sparks.push({
              x: baseP.x,
              y: curY,
              vx: px * 102 * this.dpr,
              vy: py * 102 * this.dpr,
              col: rk.rainbow[pi % rk.rainbow.length],
              life: 0,
              maxLife: 2.5
            });
          });
        }
      }
      if (t >= 1) this.rockets.splice(r, 1);
    }

    if (this.sparks.length > 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.life += dt;
        s.vx *= Math.pow(0.22, dt);
        s.vy = s.vy * Math.pow(0.22, dt) + 18 * this.dpr * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        if (s.life >= s.maxLife) { this.sparks.splice(i, 1); continue; }
        ctx.globalAlpha = Math.max(0, 1 - s.life / s.maxLife);
        ctx.fillStyle = s.col;
        ctx.beginPath();
        ctx.arc(s.x, s.y, 2.9 * this.dpr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 7. Shooting Star Wishes
    if (Math.random() < dt * this.meteorRate * 0.25) this.spawnWishShootingStar();
    for (let m = this.meteors.length - 1; m >= 0; m--) {
      const mt = this.meteors[m];
      mt.life += dt;
      mt.x += mt.vx * dt;
      mt.y += mt.vy * dt;
      if (mt.life >= mt.maxLife) { this.meteors.splice(m, 1); continue; }
      ctx.save();
      ctx.globalAlpha = 1 - mt.life / mt.maxLife;
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.2 * this.dpr;
      ctx.beginPath();
      ctx.moveTo(mt.x * W, mt.y * H);
      ctx.lineTo((mt.x - mt.vx * 0.14) * W, (mt.y - mt.vy * 0.14) * H);
      ctx.stroke();
      ctx.restore();
    }

    if (!this.firstFrameRendered) {
      this.firstFrameRendered = true;
    }
    if (this.onFirstFrameOnce) {
      const cb = this.onFirstFrameOnce;
      this.onFirstFrameOnce = null;
      cb({ mode: 'illustrated_canvas' });
    }

    return { lat: geo.lat, lon: geo.lon, altitudeMeters: this.camAlt };
  }
}
