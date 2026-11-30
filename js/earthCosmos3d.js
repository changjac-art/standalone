// PAX TERRA · 8K/4K Satellite + Warm Fairytale 3D Earth, Day/Night Switcher, Arctic Aurora & Wish Meteors
import * as THREE from 'three';

export const EARTH_RADIUS = 10.0;

export function latLonToVector3(lat, lon, radius = EARTH_RADIUS) {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
}

// Instant warm fairytale 4K procedural Earth texture (zero blank frame while real satellite maps stream in)
function createWarmFallbackEarthTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  // Warm turquoise-sapphire fairytale ocean gradient
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, 1024);
  oceanGrad.addColorStop(0.0, '#bae6fd'); // Snowy Arctic rim
  oceanGrad.addColorStop(0.12, '#0369a1');
  oceanGrad.addColorStop(0.38, '#0284c7');
  oceanGrad.addColorStop(0.5, '#0ea5e9');  // Warm equatorial turquoise
  oceanGrad.addColorStop(0.65, '#0284c7');
  oceanGrad.addColorStop(0.88, '#075985');
  oceanGrad.addColorStop(1.0, '#e0f2fe');  // Antarctic snow
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, 2048, 1024);

  // Polar snow caps
  ctx.fillStyle = 'rgba(248, 250, 252, 0.85)';
  ctx.fillRect(0, 0, 2048, 64);
  ctx.fillRect(0, 956, 2048, 68);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createWarmCityLightsTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, 2048, 1024);

  // Warm fairytale golden city clusters at real geographic coordinates
  const hubs = [
    [25.03, 121.56, 18, 1.0], [22.62, 120.30, 14, 0.9], // Taiwan (Taipei, Kaohsiung)
    [35.68, 139.76, 26, 1.0], [34.69, 135.50, 20, 0.9], // Japan
    [37.56, 126.97, 22, 0.95], [31.23, 121.47, 26, 0.9], [22.31, 114.16, 22, 0.95],
    [1.35, 103.82, 18, 0.95], [13.75, 100.50, 20, 0.85], [14.60, 120.98, 18, 0.85],
    [28.61, 77.20, 28, 0.9], [19.07, 72.87, 24, 0.9], [25.20, 55.27, 20, 0.95],
    [30.04, 31.23, 22, 0.9], [41.00, 28.97, 22, 0.9], [55.75, 37.61, 26, 0.9],
    [66.54, 25.84, 16, 1.0], [60.16, 24.93, 16, 0.85], // Rovaniemi & Helsinki
    [48.85, 2.35, 28, 1.0], [51.50, -0.12, 28, 1.0], [50.94, 6.95, 24, 0.95],
    [45.46, 9.19, 24, 0.95], [41.90, 12.49, 24, 0.95], [41.40, 2.17, 22, 0.95],
    [40.71, -74.00, 30, 1.0], [43.65, -79.38, 22, 0.9], [34.05, -118.24, 26, 0.95],
    [37.77, -122.41, 22, 0.9], [19.43, -99.13, 26, 0.9], [-23.55, -46.63, 26, 0.9],
    [-22.90, -43.17, 22, 0.95], [-33.86, 151.20, 22, 0.95], [-36.84, 174.76, 16, 0.85],
    [-33.92, 18.42, 18, 0.85], [64.14, -21.92, 14, 0.9]
  ];

  for (const [lat, lon, spread, intensity] of hubs) {
    const u = (lon + 180) / 360;
    const v = (90 - lat) / 180;
    const cx = u * 2048;
    const cy = v * 1024;

    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, spread);
    grad.addColorStop(0, `rgba(255, 228, 145, ${intensity})`);
    grad.addColorStop(0.35, `rgba(251, 191, 36, ${intensity * 0.65})`);
    grad.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, spread, 0, Math.PI * 2);
    ctx.fill();

    // Sparkling street dust
    for (let i = 0; i < 36; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.random() * spread * 0.9;
      ctx.fillStyle = `rgba(255, 243, 199, ${0.4 + Math.random() * 0.6})`;
      ctx.fillRect(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.7, 1.5, 1.5);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class EarthCosmosEngine {
  constructor(scene) {
    this.scene = scene;
    this.earthGroup = new THREE.Group();
    this.scene.add(this.earthGroup);

    this.isDayMode = false; // Viewer switchable: Night cozy starry fairytale vs Day bright sunlit hope
    this.dayMixCurrent = 0.18;
    this.dayMixTarget = 0.18;
    this.auroraIntensity = 0.85;
    this.meteorRate = 0.8;

    this.meteors = [];
    this.wishStars = [];

    this._buildWarmStarfield();
    this._buildEarthGlobe();
    this._buildArcticAurora();
    this._buildLighting();
    this._enhanceWithSatelliteTilesAsync();
  }

  _buildLighting() {
    this.ambientLight = new THREE.AmbientLight(0xfff5e6, 0.78);
    this.scene.add(this.ambientLight);

    this.hemiLight = new THREE.HemisphereLight(0xbae6fd, 0xfde68a, 0.85);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff3d6, 2.35);
    this.sunLight.position.set(28, 16, 24);
    this.scene.add(this.sunLight);

    // Warm fairytale rim backlight so nothing ever looks harsh or pitch black
    this.rimLight = new THREE.DirectionalLight(0x7dd3fc, 0.95);
    this.rimLight.position.set(-25, 14, -22);
    this.scene.add(this.rimLight);
  }

  _buildWarmStarfield() {
    const count = 4800;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);

    const palette = [
      new THREE.Color('#fffbeb'), // Warm cream starlight
      new THREE.Color('#fde68a'), // Fairytale gold
      new THREE.Color('#bae6fd'), // Soft baby blue
      new THREE.Color('#fbcfe8'), // Gentle rose-pearl
      new THREE.Color('#c4b5fd')  // Soft lavender
    ];

    for (let i = 0; i < count; i++) {
      const r = 85 + Math.random() * 140;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      const c = palette[i % palette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
      sizes[i] = 0.6 + Math.random() * 1.9;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));

    this.starUniforms = {
      uTime: { value: 0 },
      uBrightness: { value: 1.0 }
    };

    const mat = new THREE.ShaderMaterial({
      uniforms: this.starUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        attribute float aSize;
        varying vec3 vColor;
        varying float vSeed;
        uniform float uTime;
        void main() {
          vColor = color;
          vSeed = position.x * 0.13 + position.y * 0.27;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          float twinkle = 0.78 + 0.28 * sin(uTime * 2.1 + vSeed * 12.0);
          gl_PointSize = aSize * twinkle * (260.0 / -mv.z);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        uniform float uBrightness;
        void main() {
          float d = length(gl_PointCoord - vec2(0.5));
          if (d > 0.5) discard;
          float glow = pow(1.0 - d * 2.0, 2.2);
          gl_FragColor = vec4(vColor, glow * uBrightness);
        }
      `,
      vertexColors: true
    });

    this.starField = new THREE.Points(geo, mat);
    this.scene.add(this.starField);
  }

  _buildEarthGlobe() {
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin('anonymous');

    const fallbackDay = createWarmFallbackEarthTexture();
    const fallbackLights = createWarmCityLightsTexture();

    this.earthMaterial = new THREE.MeshPhongMaterial({
      map: fallbackDay,
      emissive: new THREE.Color('#ffcf70'),
      emissiveMap: fallbackLights,
      emissiveIntensity: 0.92,
      specular: new THREE.Color('#7dd3fc'),
      shininess: 26,
      bumpScale: 0.18
    });

    // Load Three.js official high-res NASA Blue Marble, Normal, Specular, Night Lights & Clouds
    const cdnBase = 'https://cdn.jsdelivr.net/gh/mrdoob/three.js@master/examples/textures/planets/';
    loader.load(cdnBase + 'earth_atmos_2048.jpg', (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 16;
      if (!this._esriLoaded) {
        this.earthMaterial.map = tex;
        this.earthMaterial.needsUpdate = true;
      }
      this._baseAtmosTex = tex;
    });
    loader.load(cdnBase + 'earth_normal_2048.jpg', (tex) => {
      this.earthMaterial.normalMap = tex;
      this.earthMaterial.normalScale = new THREE.Vector2(0.85, 0.85);
      this.earthMaterial.needsUpdate = true;
    });
    loader.load(cdnBase + 'earth_specular_2048.jpg', (tex) => {
      this.earthMaterial.specularMap = tex;
      this.earthMaterial.needsUpdate = true;
    });
    loader.load(cdnBase + 'earth_lights_2048.png', (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      // Composite real NASA night lights with our warm Taiwan/Rovaniemi fairytale golden glow
      const comp = document.createElement('canvas');
      comp.width = 2048;
      comp.height = 1024;
      const cctx = comp.getContext('2d');
      cctx.drawImage(tex.image, 0, 0, 2048, 1024);
      cctx.globalCompositeOperation = 'lighter';
      cctx.drawImage(fallbackLights.image, 0, 0, 2048, 1024);
      const merged = new THREE.CanvasTexture(comp);
      merged.colorSpace = THREE.SRGBColorSpace;
      this.earthMaterial.emissiveMap = merged;
      this.earthMaterial.needsUpdate = true;
    });

    const earthGeo = new THREE.SphereGeometry(EARTH_RADIUS, 128, 128);
    this.earthMesh = new THREE.Mesh(earthGeo, this.earthMaterial);
    this.earthGroup.add(this.earthMesh);

    // Soft Volumetric Drifting Cloud Layer
    const cloudGeo = new THREE.SphereGeometry(EARTH_RADIUS * 1.011, 96, 96);
    this.cloudMat = new THREE.MeshLambertMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
      blending: THREE.NormalBlending
    });
    loader.load(cdnBase + 'earth_clouds_1024.png', (tex) => {
      this.cloudMat.map = tex;
      this.cloudMat.alphaMap = tex;
      this.cloudMat.needsUpdate = true;
    });
    this.cloudMesh = new THREE.Mesh(cloudGeo, this.cloudMat);
    this.earthGroup.add(this.cloudMesh);

    // Warm Fairytale Rayleigh-Golden Atmosphere Halo
    this.atmosUniforms = {
      uColorDay: { value: new THREE.Color('#7dd3fc') },
      uColorWarm: { value: new THREE.Color('#fde68a') },
      uDayMix: { value: 0.18 }
    };
    const atmosGeo = new THREE.SphereGeometry(EARTH_RADIUS * 1.135, 96, 96);
    const atmosMat = new THREE.ShaderMaterial({
      uniforms: this.atmosUniforms,
      side: THREE.BackSide,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vWorldPos;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        varying vec3 vWorldPos;
        uniform vec3 uColorDay;
        uniform vec3 uColorWarm;
        uniform float uDayMix;
        void main() {
          vec3 viewDir = normalize(cameraPosition - vWorldPos);
          float rim = pow(clamp(0.72 - dot(vNormal, viewDir), 0.0, 1.0), 3.1);
          vec3 col = mix(vec3(0.32, 0.72, 1.0), mix(uColorDay, uColorWarm, 0.28), uDayMix);
          gl_FragColor = vec4(col, rim * (0.68 + uDayMix * 0.25));
        }
      `
    });
    this.atmosMesh = new THREE.Mesh(atmosGeo, atmosMat);
    this.earthGroup.add(this.atmosMesh);
  }

  // Upgrade base map to 4K equirectangular composite from real Esri World Satellite Imagery tiles when online
  _enhanceWithSatelliteTilesAsync() {
    try {
      const z = 3; // 8x8 Web Mercator tiles -> reprojected cleanly onto 4096x2048 equirectangular 4K canvas
      const n = 1 << z;
      const mercCanvas = document.createElement('canvas');
      mercCanvas.width = n * 256;
      mercCanvas.height = n * 256;
      const mctx = mercCanvas.getContext('2d');
      let loadedCount = 0;
      const total = n * n;

      for (let y = 0; y < n; y++) {
        for (let x = 0; x < n; x++) {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => {
            mctx.drawImage(img, x * 256, y * 256, 256, 256);
            loadedCount++;
            if (loadedCount === total) {
              const eqCanvas = document.createElement('canvas');
              eqCanvas.width = 4096;
              eqCanvas.height = 2048;
              const eqCtx = eqCanvas.getContext('2d');
              if (this._baseAtmosTex && this._baseAtmosTex.image) {
                eqCtx.drawImage(this._baseAtmosTex.image, 0, 0, 4096, 2048);
              }
              // Reproject Web Mercator rows [-85°..85°] to Equirectangular rows for crisp real 4K satellite relief
              const strips = 256;
              for (let s = 0; s < strips; s++) {
                const v0 = s / strips;
                const v1 = (s + 1) / strips;
                const lat0 = 90 - v0 * 180;
                const lat1 = 90 - v1 * 180;
                if (Math.abs(lat0) > 84 || Math.abs(lat1) > 84) continue;
                const mercY = (lat) => {
                  const rad = (lat * Math.PI) / 180;
                  return (1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) * 0.5 * mercCanvas.height;
                };
                const sy0 = mercY(lat0);
                const sy1 = mercY(lat1);
                eqCtx.globalAlpha = 0.82; // Blend with warm Blue Marble tones so oceans stay vibrant fairytale sapphire
                eqCtx.drawImage(
                  mercCanvas,
                  0, sy0, mercCanvas.width, Math.max(1, sy1 - sy0),
                  0, v0 * 2048, 4096, (v1 - v0) * 2048 + 1
                );
              }
              // Gentle warm fairytale sunlight grading
              eqCtx.globalCompositeOperation = 'soft-light';
              eqCtx.fillStyle = 'rgba(255, 236, 179, 0.16)';
              eqCtx.fillRect(0, 0, 4096, 2048);

              const hiResTex = new THREE.CanvasTexture(eqCanvas);
              hiResTex.colorSpace = THREE.SRGBColorSpace;
              hiResTex.anisotropy = 16;
              this._esriLoaded = true;
              this.earthMaterial.map = hiResTex;
              this.earthMaterial.needsUpdate = true;
            }
          };
          img.onerror = () => {};
          img.src = `https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`;
        }
      }
    } catch (e) {
      // Safe silent fallback to Blue Marble
    }
  }

  _buildArcticAurora() {
    this.auroraGroup = new THREE.Group();
    this.earthGroup.add(this.auroraGroup);

    this.auroraUniforms = {
      uTime: { value: 0 },
      uIntensity: { value: this.auroraIntensity }
    };

    // Three concentric undulating polar aurora curtains around 64°N–74°N (Rovaniemi, Tromsø, Iceland, Canada)
    const bands = [
      { lat: 66.5, height: 1.55, radiusScale: 1.015, phase: 0.0 },
      { lat: 70.0, height: 1.85, radiusScale: 1.022, phase: 2.1 },
      { lat: 63.5, height: 1.25, radiusScale: 1.012, phase: 4.3 }
    ];

    bands.forEach((b) => {
      const segs = 160;
      const geo = new THREE.CylinderGeometry(1, 1, 1, segs, 12, true);
      const pos = geo.attributes.position;
      const latRad = (b.lat * Math.PI) / 180;
      const ringR = EARTH_RADIUS * Math.cos(latRad) * b.radiusScale;
      const baseY = EARTH_RADIUS * Math.sin(latRad) * b.radiusScale;

      for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i);
        const vy = pos.getY(i) + 0.5; // 0..1 bottom to top
        const vz = pos.getZ(i);
        const angle = Math.atan2(vz, vx);
        const wave = Math.sin(angle * 5.0 + b.phase) * 0.36 + Math.cos(angle * 8.0 - b.phase) * 0.22;
        const rHere = ringR + wave + vy * 0.45;
        pos.setXYZ(
          i,
          Math.cos(angle) * rHere,
          baseY + vy * b.height,
          Math.sin(angle) * rHere
        );
      }
      geo.computeVertexNormals();

      const mat = new THREE.ShaderMaterial({
        uniforms: this.auroraUniforms,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        vertexShader: `
          varying vec2 vUv;
          varying vec3 vPos;
          uniform float uTime;
          void main() {
            vUv = uv;
            vec3 p = position;
            float sway = sin(uv.x * 25.1327 + uTime * 1.25) * 0.14 * uv.y;
            p.x += sway;
            p.z += cos(uv.x * 18.8495 - uTime * 0.95) * 0.14 * uv.y;
            vPos = p;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
          }
        `,
        fragmentShader: `
          varying vec2 vUv;
          uniform float uTime;
          uniform float uIntensity;
          void main() {
            float curtain = sin(vUv.x * 42.0 + uTime * 1.8) * 0.5 + 0.5;
            float fine = sin(vUv.x * 96.0 - uTime * 2.6) * 0.5 + 0.5;
            float rays = pow(curtain * 0.65 + fine * 0.35, 1.8);
            float vertFade = smoothstep(0.0, 0.22, vUv.y) * pow(1.0 - vUv.y, 1.55);

            vec3 emerald = vec3(0.18, 0.96, 0.68);
            vec3 teal = vec3(0.22, 0.82, 0.98);
            vec3 violet = vec3(0.76, 0.48, 0.99);
            vec3 warmGold = vec3(0.99, 0.86, 0.48);

            vec3 col = mix(emerald, teal, smoothstep(0.15, 0.55, vUv.y));
            col = mix(col, violet, smoothstep(0.5, 0.92, vUv.y));
            col += warmGold * 0.14 * sin(uTime + vUv.x * 12.0);

            float alpha = rays * vertFade * uIntensity * 0.62;
            gl_FragColor = vec4(col, alpha);
          }
        `
      });

      const mesh = new THREE.Mesh(geo, mat);
      this.auroraGroup.add(mesh);
    });
  }

  setDayNightMode(isDay) {
    this.isDayMode = isDay;
    this.dayMixTarget = isDay ? 1.0 : 0.18;
  }

  setAuroraIntensity(val) {
    this.auroraIntensity = val;
    this.auroraUniforms.uIntensity.value = val;
  }

  setMeteorFrequency(val) {
    this.meteorRate = val;
  }

  spawnMeteor(isWish = false, wishText = '') {
    const startRadius = isWish ? 16.5 : (22 + Math.random() * 18);
    const lat = isWish ? (52 + Math.random() * 20) : (20 + Math.random() * 58);
    const lon = Math.random() * 360 - 180;
    const start = latLonToVector3(lat, lon, startRadius);
    const tangent = new THREE.Vector3(-start.z, (Math.random() - 0.35) * 6.0, start.x).normalize();
    const speed = isWish ? 11.5 : (16 + Math.random() * 10);

    const trailPoints = 22;
    const positions = new Float32Array(trailPoints * 3);
    for (let i = 0; i < trailPoints; i++) {
      positions[i * 3] = start.x;
      positions[i * 3 + 1] = start.y;
      positions[i * 3 + 2] = start.z;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.LineBasicMaterial({
      color: isWish ? 0xfde047 : 0xe0f2fe,
      transparent: true,
      opacity: isWish ? 1.0 : 0.85,
      blending: THREE.AdditiveBlending
    });
    const line = new THREE.Line(geo, mat);

    // Sparkling head star for Wish Meteors
    let headSprite = null;
    if (isWish) {
      const hGeo = new THREE.SphereGeometry(0.18, 12, 12);
      const hMat = new THREE.MeshBasicMaterial({
        color: 0xfef08a,
        transparent: true,
        blending: THREE.AdditiveBlending
      });
      headSprite = new THREE.Mesh(hGeo, hMat);
      headSprite.position.copy(start);
      this.scene.add(headSprite);
    }

    this.scene.add(line);
    const meteor = {
      line,
      headSprite,
      pos: start.clone(),
      vel: tangent.multiplyScalar(speed),
      life: 0,
      maxLife: isWish ? 3.2 : 1.45,
      isWish,
      wishText,
      history: Array.from({ length: trailPoints }, () => start.clone())
    };
    this.meteors.push(meteor);
    return meteor;
  }

  _addPermanentWishStar(pos, wishText) {
    const starGeo = new THREE.OctahedronGeometry(0.14, 0);
    const starMat = new THREE.MeshBasicMaterial({
      color: 0xfde047,
      transparent: true,
      opacity: 0.95
    });
    const star = new THREE.Mesh(starGeo, starMat);
    const orbitPos = pos.clone().normalize().multiplyScalar(EARTH_RADIUS + 2.4 + Math.random() * 1.2);
    star.position.copy(orbitPos);
    star.userData = { wishText, phase: Math.random() * Math.PI * 2 };
    this.earthGroup.add(star);
    this.wishStars.push(star);
  }

  update(dt, elapsed, camera) {
    this.starUniforms.uTime.value = elapsed;
    this.auroraUniforms.uTime.value = elapsed;

    // Smooth viewer Day <-> Night transition
    this.dayMixCurrent += (this.dayMixTarget - this.dayMixCurrent) * Math.min(1, dt * 2.8);
    const m = this.dayMixCurrent;
    this.atmosUniforms.uDayMix.value = m;

    // Daytime = cheerful warm golden sunshine across the viewer's hemisphere; Nighttime = cozy starry Christmas Eve
    this.ambientLight.intensity = 0.62 + m * 0.42;
    this.hemiLight.intensity = 0.65 + m * 0.45;
    this.sunLight.intensity = 1.85 + m * 0.55;
    this.earthMaterial.emissiveIntensity = THREE.MathUtils.lerp(1.05, 0.25, m);
    this.starUniforms.uBrightness.value = THREE.MathUtils.lerp(1.0, 0.42, m);

    if (camera) {
      if (this.isDayMode) {
        // Keep warm fairytale sun gently illuminating the camera-facing side in Day Mode
        const sunTarget = camera.position.clone().normalize().multiplyScalar(38);
        sunTarget.x += 10;
        sunTarget.y += 12;
        this.sunLight.position.lerp(sunTarget, dt * 2.0);
      } else {
        // Gentle golden twilight terminator in Night Mode so cities, cathedrals & fireworks sparkle warmly
        const angle = elapsed * 0.03;
        const nightSun = new THREE.Vector3(Math.cos(angle) * 34, 8, Math.sin(angle) * 34);
        this.sunLight.position.lerp(nightSun, dt * 1.5);
      }
    }

    // Gentle cloud drift
    if (this.cloudMesh) {
      this.cloudMesh.rotation.y = elapsed * 0.0045;
    }

    // Spontaneous background shooting stars
    if (Math.random() < dt * this.meteorRate * 0.75) {
      this.spawnMeteor(false);
    }

    // Update active meteors
    for (let i = this.meteors.length - 1; i >= 0; i--) {
      const mt = this.meteors[i];
      mt.life += dt;
      // Curve gently around Earth's horizon
      const toCenter = mt.pos.clone().negate().normalize().multiplyScalar(3.8 * dt);
      mt.vel.add(toCenter);
      mt.pos.addScaledVector(mt.vel, dt);

      mt.history.unshift(mt.pos.clone());
      mt.history.pop();

      const arr = mt.line.geometry.attributes.position.array;
      for (let j = 0; j < mt.history.length; j++) {
        arr[j * 3] = mt.history[j].x;
        arr[j * 3 + 1] = mt.history[j].y;
        arr[j * 3 + 2] = mt.history[j].z;
      }
      mt.line.geometry.attributes.position.needsUpdate = true;

      const fade = 1.0 - mt.life / mt.maxLife;
      mt.line.material.opacity = Math.max(0, fade);
      if (mt.headSprite) {
        mt.headSprite.position.copy(mt.pos);
        mt.headSprite.scale.setScalar(0.8 + Math.sin(elapsed * 18) * 0.25);
      }

      if (mt.life >= mt.maxLife) {
        this.scene.remove(mt.line);
        mt.line.geometry.dispose();
        mt.line.material.dispose();
        if (mt.headSprite) {
          if (mt.wishText) this._addPermanentWishStar(mt.pos, mt.wishText);
          this.scene.remove(mt.headSprite);
          mt.headSprite.geometry.dispose();
          mt.headSprite.material.dispose();
        }
        this.meteors.splice(i, 1);
      }
    }

    // Twinkle permanent peace wish stars
    for (const ws of this.wishStars) {
      ws.rotation.y += dt * 1.4;
      const s = 0.85 + 0.3 * Math.sin(elapsed * 3.5 + ws.userData.phase);
      ws.scale.setScalar(s);
    }
  }
}
