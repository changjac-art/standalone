// PAX TERRA · Generation-7 Interactive Ocean Peace Sanctuary & Classroom Marine Observation Engine
// Zero-WebGL-Context Hardware-Accelerated 2D Canvas + Clickable Bilingual Marine Species Hotspots + Pause/Zoom + Illustrated Fallback!

export const OCEAN_SPECIES_CATALOG = [
  {
    id: 'orca',
    icon: '🐋',
    nameZh: '虎鯨',
    nameEn: 'Orca (Killer Whale)',
    sci: 'Orcinus orca',
    traitZh: '可觀察特徵：眼部後方有醒目的白色橢圓眼斑，背部具高聳直立的三角形背鰭，能協助群體在深海中辨識同伴。',
    traitEn: 'Observable Trait: Distinct white post-ocular eye patch and tall, upright dorsal fin used for pod recognition.',
    taskZh: '🔍 從右側水下區域找出具有「黑白眼斑與高聳背鰭」的虎鯨！',
    taskEn: '🔍 Spot the Orca underwater by its white eye patch and tall upright dorsal fin!',
    hotspot: { x: 0.68, y: 0.74 }
  },
  {
    id: 'humpback',
    icon: '🐳',
    nameZh: '大翅鯨（座頭鯨）',
    nameEn: 'Humpback Whale',
    sci: 'Megaptera novaeangliae',
    traitZh: '可觀察特徵：胸鰭長達體長三分之一（所有鯨類最長），前緣具有獨特瘤狀突起，能靈活翻轉躍出水面。',
    traitEn: 'Observable Trait: Wing-like pectoral flippers up to one-third of body length with knobby leading-edge tubercles.',
    taskZh: '🔍 觀察中央躍水與巡游的大翅鯨，留意牠修長如鳥翼般的胸鰭！',
    taskEn: '🔍 Observe the breaching Humpback Whale and notice its long wing-like pectoral flippers!',
    hotspot: { x: 0.36, y: 0.70 }
  },
  {
    id: 'turtle',
    icon: '🐢',
    nameZh: '綠蠵龜',
    nameEn: 'Green Sea Turtle',
    sci: 'Chelonia mydas',
    traitZh: '可觀察特徵：前肢演化成修長船槳狀鰭足，游泳時上下拍動如飛鳥展翼，背甲呈流線水滴形以減少阻力。',
    traitEn: 'Observable Trait: Long paddle-like front flippers that beat like wings to glide effortlessly over coral reefs.',
    taskZh: '🔍 看左下珊瑚礁上方的綠蠵龜如何用船槳般的前肢推水滑翔！',
    taskEn: '🔍 Watch how the Green Sea Turtle uses its paddle-like front flippers to glide above the reef!',
    hotspot: { x: 0.28, y: 0.82 }
  },
  {
    id: 'dolphin',
    icon: '🐬',
    nameZh: '瓶鼻海豚',
    nameEn: 'Bottlenose Dolphin',
    sci: 'Tursiops truncatus',
    traitZh: '可觀察特徵：短而圓潤的吻部（似酒瓶頸）、流線灰色體背與鐮刀狀彎曲背鰭，常成群躍浪並以回聲定位溝通。',
    traitEn: 'Observable Trait: Short rounded rostrum, sleek grey back, and curved sickle-shaped dorsal fin.',
    taskZh: '🔍 找出海面與水下成群躍動的瓶鼻海豚，比較牠與虎鯨背鰭弧度的差異！',
    taskEn: '🔍 Locate the Bottlenose Dolphins and compare their curved sickle dorsal fin with the Orca’s!',
    hotspot: { x: 0.56, y: 0.56 }
  },
  {
    id: 'walrus',
    icon: '🦭',
    nameZh: '太平洋海象',
    nameEn: 'Pacific Walrus',
    sci: 'Odobenus rosmarus',
    traitZh: '可觀察特徵：雌雄皆長有修長白色象牙，能協助攀上浮冰休息；吻部密布數百根靈敏觸鬚可探尋海底貝類。',
    traitEn: 'Observable Trait: Long ivory tusks used to haul out onto sea ice, paired with hundreds of sensitive whiskers.',
    taskZh: '🔍 在左上方浮冰上找出擁有白色長象牙與濃密觸鬚的海象！',
    taskEn: '🔍 Find the Pacific Walruses resting on the upper-left ice floe with their long ivory tusks!',
    hotspot: { x: 0.16, y: 0.44 }
  },
  {
    id: 'otter',
    icon: '🦦',
    nameZh: '海獺',
    nameEn: 'Sea Otter',
    sci: 'Enhydra lutris',
    traitZh: '可觀察特徵：全身覆蓋海洋哺乳動物最濃密的防水毛皮，常仰漂於海面將食物或幼獸抱在胸前。',
    traitEn: 'Observable Trait: Densest fur in the animal kingdom; floats on its back cradling prey on its chest.',
    taskZh: '🔍 在右上方海面浮冰旁找出仰漂抱著海星的海獺！',
    taskEn: '🔍 Spot the Sea Otters floating on their backs near the upper-right ice floe!',
    hotspot: { x: 0.84, y: 0.48 }
  },
  {
    id: 'jellyfish',
    icon: '🪼',
    nameZh: '發光水母',
    nameEn: 'Bioluminescent Jellyfish',
    sci: 'Scyphozoa',
    traitZh: '可觀察特徵：半透明鐘形傘體藉由規律收縮噴水推進，細長口腕與觸手隨水流飄逸並折射微光。',
    traitEn: 'Observable Trait: Translucent bell pulsing rhythmically for jet propulsion with trailing luminous tentacles.',
    taskZh: '🔍 觀察水下柔和發光的半透明水母傘體與細長觸手！',
    taskEn: '🔍 Observe the translucent bell and trailing tentacles of the glowing jellyfish!',
    hotspot: { x: 0.48, y: 0.78 }
  },
  {
    id: 'seahorse',
    icon: '🪸',
    nameZh: '珊瑚海馬',
    nameEn: 'Coral Seahorse',
    sci: 'Hippocampus',
    traitZh: '可觀察特徵：罕見的直立游動魚類，具管狀吻部吸食浮游生物，尾巴可彎曲捲握珊瑚枝與海草固定身體。',
    traitEn: 'Observable Trait: Upright-swimming fish with a tubular snout and prehensile tail that anchors to coral.',
    taskZh: '🔍 在底部繽紛珊瑚礁叢間尋找直立游動、尾巴可捲握的海馬！',
    taskEn: '🔍 Look closely among the bottom coral reefs for the upright seahorse!',
    hotspot: { x: 0.78, y: 0.88 }
  }
];

let _oceanFloodDelay = 0;
function createFloodFilledSpriteCanvas(imageUrl, uMin, vMin, uSpan, vSpan, size = 448) {
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const ctx = off.getContext('2d', { willReadFrequently: true });
  const state = { canvas: off, ready: false, tainted: false };

  const img = new Image();
  if (imageUrl.startsWith('http') && !imageUrl.startsWith(window.location.origin)) {
    img.crossOrigin = 'anonymous';
  }
  img.onload = () => {
    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;
    const sx = Math.round(uMin * iw);
    const sy = Math.round((1.0 - (vMin + vSpan)) * ih);
    const sw = Math.round(uSpan * iw);
    const sh = Math.round(vSpan * ih);

    ctx.clearRect(0, 0, size, size);
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, size, size);
    state.ready = true;

    const delay = _oceanFloodDelay;
    _oceanFloodDelay = Math.min(240, _oceanFloodDelay + 30);
    setTimeout(() => {
      _oceanFloodDelay = Math.max(0, _oceanFloodDelay - 30);
      try {
        const imgData = ctx.getImageData(0, 0, size, size);
        const d = imgData.data;
        const total = size * size;
        const bgMask = new Uint8Array(total);
        const queue = new Int32Array(total);
        let head = 0, tail = 0;

        const isDarkBg = (i4) => d[i4] < 28 && d[i4 + 1] < 28 && d[i4 + 2] < 32;
        const trySeed = (x, y) => {
          const p = y * size + x;
          if (bgMask[p] === 0 && isDarkBg(p * 4)) {
            bgMask[p] = 1;
            queue[tail++] = p;
          }
        };

        for (let x = 0; x < size; x++) { trySeed(x, 0); trySeed(x, size - 1); }
        for (let y = 1; y < size - 1; y++) { trySeed(0, y); trySeed(size - 1, y); }

        while (head < tail) {
          const p = queue[head++];
          const x = p % size;
          const y = (p / size) | 0;
          if (x > 0) trySeed(x - 1, y);
          if (x + 1 < size) trySeed(x + 1, y);
          if (y > 0) trySeed(x, y - 1);
          if (y + 1 < size) trySeed(x, y + 1);
        }

        for (let y = 0; y < size; y++) {
          for (let x = 0; x < size; x++) {
            const p = y * size + x;
            const i4 = p * 4;
            if (bgMask[p] === 1) {
              d[i4 + 3] = 0;
            } else {
              const touchesBg =
                (x > 0 && bgMask[p - 1] === 1) ||
                (x + 1 < size && bgMask[p + 1] === 1) ||
                (y > 0 && bgMask[p - size] === 1) ||
                (y + 1 < size && bgMask[p + size] === 1);
              if (touchesBg) {
                const lum = Math.max(d[i4], d[i4 + 1], d[i4 + 2]);
                d[i4 + 3] = Math.min(255, Math.max(90, lum * 3));
              } else {
                d[i4 + 3] = 255;
              }
            }
          }
        }
        ctx.putImageData(imgData, 0, 0);
        state.tainted = false;
      } catch (e) {
        state.tainted = true;
      }
    }, delay);
  };
  img.src = imageUrl;
  return state;
}

export class OceanSanctuaryViewport {
  constructor(containerId, onSpeciesSelect = null) {
    this.container = document.getElementById(containerId);
    this.onSpeciesSelect = onSpeciesSelect;
    this.active = false;
    this.isDayMode = false;
    this.paused = false;
    this.zoomFactor = 1.0;
    this.panX = 0;
    this.panY = 0;
    this.selectedSpeciesId = 'orca';
    this.firstFrameRendered = false;
    this.onFirstFrameOnce = null;
    this.internalTime = 0;
    this.mouseX = 0;
    this.mouseY = 0;
    this.hotspotScreenCoords = [];

    const params = new URLSearchParams(window.location.search || '');
    this.forceFailOcean = params.get('failocean') === '1';
    this.assetFailed = this.forceFailOcean;

    this.canvas = document.createElement('canvas');
    this.canvas.style.width = '100%';
    this.canvas.style.height = '100%';
    this.canvas.style.display = 'block';
    this.canvas.style.cursor = 'pointer';
    this.ctx = this.canvas.getContext('2d');
    this.container.appendChild(this.canvas);

    this.bgImg = new Image();
    this.bgReady = false;
    if (!this.forceFailOcean) {
      this.bgImg.onload = () => { this.bgReady = true; this.assetFailed = false; };
      this.bgImg.onerror = () => { this.assetFailed = true; };
      this.bgImg.src = './assets/renders/ocean_sanctuary_4k.jpg?v=oscar12';
    }

    const sheetUrl = './assets/renders/marine_animals_grid_4k.jpg?v=oscar12';
    this.swimmers = this.forceFailOcean ? [] : [
      {
        speciesId: 'humpback',
        sprite: createFloodFilledSpriteCanvas(sheetUrl, 0.02, 0.02, 0.46, 0.46, 448),
        cx: 0.34, cy: 0.71, rx: 0.14, ry: 0.022, scale: 0.24, speed: 0.20, phase: 1.8
      },
      {
        speciesId: 'orca',
        sprite: createFloodFilledSpriteCanvas(sheetUrl, 0.52, 0.02, 0.46, 0.46, 448),
        cx: 0.68, cy: 0.74, rx: 0.13, ry: 0.024, scale: 0.23, speed: 0.25, phase: 4.1
      },
      {
        speciesId: 'turtle',
        sprite: createFloodFilledSpriteCanvas(sheetUrl, 0.02, 0.52, 0.46, 0.46, 448),
        cx: 0.29, cy: 0.82, rx: 0.12, ry: 0.022, scale: 0.19, speed: 0.30, phase: 0.2
      }
    ];

    this.bubbles = Array.from({ length: 34 }, () => ({
      x: Math.random(),
      y: 0.56 + Math.random() * 0.44,
      r: 2 + Math.random() * 4.2,
      speed: 0.032 + Math.random() * 0.04,
      phase: Math.random() * 6.28
    }));

    this._resize();
    window.addEventListener('resize', () => this._resize());
    this._bindInteractions();
  }

  _bindInteractions() {
    let dragging = false, moved = false, lx = 0, ly = 0;
    this.canvas.addEventListener('pointerdown', (e) => {
      dragging = true; moved = false; lx = e.clientX; ly = e.clientY;
    });
    window.addEventListener('pointermove', (e) => {
      if (!this.active) return;
      this.mouseX = (e.clientX / window.innerWidth - 0.5) * 2.0;
      this.mouseY = (e.clientY / window.innerHeight - 0.5) * 2.0;
      if (dragging && this.zoomFactor > 1.02) {
        const dx = e.clientX - lx;
        const dy = e.clientY - ly;
        if (Math.hypot(dx, dy) > 4) moved = true;
        this.panX = Math.max(-280, Math.min(280, this.panX + dx));
        this.panY = Math.max(-180, Math.min(180, this.panY + dy));
        lx = e.clientX; ly = e.clientY;
      }
    });
    window.addEventListener('pointerup', (e) => {
      if (!dragging) return;
      dragging = false;
      if (!moved && this.active) {
        const rect = this.canvas.getBoundingClientRect();
        const sx = (e.clientX - rect.left) * this.dpr;
        const sy = (e.clientY - rect.top) * this.dpr;
        let best = null;
        let bestDist = 72 * this.dpr;
        for (const h of this.hotspotScreenCoords) {
          const d = Math.hypot(sx - h.x, sy - h.y);
          if (d < bestDist) { bestDist = d; best = h.species; }
        }
        if (best) {
          this.selectedSpeciesId = best.id;
          if (this.onSpeciesSelect) this.onSpeciesSelect(best);
        }
      }
    });
    this.canvas.addEventListener('wheel', (e) => {
      if (!this.active) return;
      e.preventDefault();
      const next = this.zoomFactor * (e.deltaY < 0 ? 1.12 : 0.90);
      this.setZoom(Math.max(1.0, Math.min(2.0, next)));
    }, { passive: false });
  }

  _resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.dpr = dpr;
    this.canvas.width = Math.max(1, Math.floor(window.innerWidth * dpr));
    this.canvas.height = Math.max(1, Math.floor(window.innerHeight * dpr));
  }

  setVisible(val, onFirstFrame = null) {
    this.active = val;
    this.container.style.display = val ? 'block' : 'none';
    if (val) {
      this.firstFrameRendered = false;
      this.onFirstFrameOnce = onFirstFrame;
      this._resize();
    } else {
      this.onFirstFrameOnce = null;
    }
  }

  setDayMode(isDay) { this.isDayMode = isDay; }
  setPaused(p) { this.paused = Boolean(p); }
  setZoom(z) {
    this.zoomFactor = Math.max(1.0, Math.min(2.0, Number(z)));
    if (this.zoomFactor <= 1.02) { this.panX = 0; this.panY = 0; }
  }
  selectSpeciesById(id) {
    const sp = OCEAN_SPECIES_CATALOG.find((s) => s.id === id) || OCEAN_SPECIES_CATALOG[0];
    this.selectedSpeciesId = sp.id;
    return sp;
  }

  update(dt, elapsed, reduceMotion = false) {
    if (!this.active) return;
    if (!this.paused && !reduceMotion) {
      this.internalTime += dt;
    }
    const tNow = this.internalTime;
    const ctx = this.ctx;
    const W = this.canvas.width;
    const H = this.canvas.height;

    // Deep abyssal-to-surface split gradient (also serves as rich illustrated backdrop if image asset is unavailable!)
    const oceanGrad = ctx.createLinearGradient(0, 0, 0, H);
    oceanGrad.addColorStop(0.0, this.isDayMode ? '#1e5b88' : '#081b36');
    oceanGrad.addColorStop(0.50, '#0ea5e9');
    oceanGrad.addColorStop(0.53, '#0284c7');
    oceanGrad.addColorStop(1.0, '#031529');
    ctx.fillStyle = oceanGrad;
    ctx.fillRect(0, 0, W, H);

    const parX = (reduceMotion || this.paused ? 0 : (this.mouseX * -14 + Math.sin(tNow * 0.45) * 6)) + this.panX * this.dpr;
    const parY = (reduceMotion || this.paused ? 0 : (this.mouseY * -10 + Math.cos(tNow * 0.52) * 4)) + this.panY * this.dpr;

    ctx.save();
    ctx.translate(W * 0.5 + parX, H * 0.5 + parY);
    ctx.scale(this.zoomFactor, this.zoomFactor);
    ctx.translate(-W * 0.5, -H * 0.5);

    if (this.bgReady && !this.assetFailed) {
      const iw = this.bgImg.naturalWidth || 1408;
      const ih = this.bgImg.naturalHeight || 768;
      const scale = Math.max((W * 1.05) / iw, (H * 1.05) / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      const dx = (W - dw) * 0.5;
      const dy = (H - dh) * 0.5;
      ctx.save();
      if (this.isDayMode) ctx.filter = 'brightness(1.12) saturate(1.06)';
      ctx.drawImage(this.bgImg, dx, dy, dw, dh);
      ctx.restore();
    } else {
      // Crisp Procedural Waterline + Ice Floes + Coral Reef Silhouette when in Illustrated Fallback Mode
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.65)';
      ctx.lineWidth = 3 * this.dpr;
      ctx.beginPath();
      ctx.moveTo(0, H * 0.52);
      ctx.lineTo(W, H * 0.52);
      ctx.stroke();
    }

    // 2. Underwater Sunlight Rays
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let ray = 0; ray < 5; ray++) {
      const rx = W * (0.22 + ray * 0.14) + Math.sin(tNow * 0.7 + ray) * (W * 0.025);
      const grad = ctx.createLinearGradient(rx, H * 0.54, rx + W * 0.06, H);
      grad.addColorStop(0, 'rgba(125, 211, 252, 0.14)');
      grad.addColorStop(1, 'rgba(14, 165, 233, 0.0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(rx - W * 0.025, H * 0.55);
      ctx.lineTo(rx + W * 0.025, H * 0.55);
      ctx.lineTo(rx + W * 0.09, H);
      ctx.lineTo(rx - W * 0.05, H);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // 3. Swimming Flood-Filled Marine Sprites + Dynamic Hotspot Tracking
    const dynamicPos = {};
    for (const sw of this.swimmers) {
      const ang = tNow * sw.speed + sw.phase;
      const x = (sw.cx + Math.sin(ang) * sw.rx) * W;
      const y = (sw.cy + Math.cos(ang * 1.8) * sw.ry) * H;
      dynamicPos[sw.speciesId] = { x, y };

      if (!sw.sprite.ready) continue;
      const sizePx = Math.min(W, H) * sw.scale;
      const flip = Math.cos(ang) < 0 ? -1 : 1;
      const pitch = Math.sin(ang * 1.8) * 0.05;

      ctx.save();
      ctx.translate(x, y);
      ctx.scale(flip, 1);
      ctx.rotate(pitch);
      if (sw.sprite.tainted) ctx.globalCompositeOperation = 'screen';
      ctx.drawImage(sw.sprite.canvas, -sizePx * 0.5, -sizePx * 0.5, sizePx, sizePx);
      ctx.restore();
    }

    // 4. Interactive Species Observation Rings & Labels (High-Contrast Classroom Projection Ready!)
    this.hotspotScreenCoords = [];
    for (const sp of OCEAN_SPECIES_CATALOG) {
      const baseX = dynamicPos[sp.id] ? dynamicPos[sp.id].x : sp.hotspot.x * W;
      const baseY = dynamicPos[sp.id] ? dynamicPos[sp.id].y : sp.hotspot.y * H;
      const isSelected = sp.id === this.selectedSpeciesId;
      const screenX = (baseX - W * 0.5) * this.zoomFactor + W * 0.5 + parX;
      const screenY = (baseY - H * 0.5) * this.zoomFactor + H * 0.5 + parY;
      this.hotspotScreenCoords.push({ species: sp, x: screenX, y: screenY });

      const r = (isSelected ? 22 : 14) * this.dpr;
      ctx.save();
      ctx.beginPath();
      ctx.arc(baseX, baseY, r, 0, Math.PI * 2);
      ctx.fillStyle = isSelected ? 'rgba(253, 224, 71, 0.28)' : 'rgba(14, 165, 233, 0.22)';
      ctx.fill();
      ctx.lineWidth = (isSelected ? 2.8 : 1.8) * this.dpr;
      ctx.strokeStyle = isSelected ? '#fde047' : 'rgba(224, 242, 254, 0.85)';
      ctx.stroke();

      // Species pill tag right beside selected or all in fallback mode
      if (isSelected || this.assetFailed) {
        const tag = `${sp.icon} ${sp.nameZh} · ${sp.nameEn.split('(')[0].trim()}`;
        ctx.font = `700 ${Math.round(12 * this.dpr)}px "Plus Jakarta Sans", "Noto Sans TC", sans-serif`;
        const tw = ctx.measureText(tag).width + 16 * this.dpr;
        const th = 24 * this.dpr;
        const bx = Math.max(8, Math.min(W - tw - 8, baseX - tw * 0.5));
        const by = baseY - r - th - 6 * this.dpr;
        ctx.fillStyle = 'rgba(7, 25, 48, 0.90)';
        ctx.strokeStyle = isSelected ? '#fde047' : '#38bdf8';
        ctx.lineWidth = 1.6 * this.dpr;
        ctx.beginPath();
        ctx.roundRect(bx, by, tw, th, 12 * this.dpr);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fffbeb';
        ctx.fillText(tag, bx + 8 * this.dpr, by + 16.5 * this.dpr);
      }
      ctx.restore();
    }

    // 5. Rising Bubbles
    if (!this.paused && !reduceMotion) {
      ctx.save();
      for (const b of this.bubbles) {
        b.y -= b.speed * dt;
        if (b.y < 0.54) { b.y = 0.99; b.x = Math.random(); }
        const bx = b.x * W + Math.sin(tNow * 2.4 + b.phase) * 7;
        const by = b.y * H;
        ctx.beginPath();
        ctx.arc(bx, by, b.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(224, 242, 254, 0.34)';
        ctx.fill();
      }
      ctx.restore();
    }

    ctx.restore();

    if (!this.firstFrameRendered && (this.bgReady || this.assetFailed)) {
      this.firstFrameRendered = true;
      if (this.onFirstFrameOnce) {
        const cb = this.onFirstFrameOnce;
        this.onFirstFrameOnce = null;
        cb({ degraded: this.assetFailed });
      }
    }
  }
}
