// PAX TERRA · 3D Signature Landmark Fireworks & Adorable Marine-Life Shaped Fireworks (Dolphin, Whale, Jellyfish, Seahorse)
import * as THREE from 'three';
import { EARTH_RADIUS, latLonToVector3 } from './earthCosmos3d.js';

function createSparkSpriteTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0.0, 'rgba(255,255,255,1)');
  g.addColorStop(0.28, 'rgba(255,248,210,0.9)');
  g.addColorStop(0.65, 'rgba(255,220,140,0.3)');
  g.addColorStop(1.0, 'rgba(255,200,100,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

// Parametric 2D outline points [-1..1] for adorable cute marine firework silhouettes!
function sampleMarineSilhouette(kind, count = 180) {
  const pts = [];
  if (kind === 'dolphin') {
    for (let i = 0; i < count; i++) {
      const t = (i / count) * Math.PI * 2;
      // Arched leaping smiling dolphin outline + dorsal fin + tail fluke
      let x = Math.cos(t) * 0.95;
      let y = Math.sin(t) * 0.34 + Math.cos(x * 1.4) * 0.28;
      if (t > 1.2 && t < 1.8) y += 0.32 * Math.sin(((t - 1.2) / 0.6) * Math.PI); // Dorsal fin
      if (t > 2.75 && t < 3.55) {
        x -= 0.25;
        y += Math.sin((t - 3.14) * 7.0) * 0.26; // Flukes
      }
      pts.push([x, y]);
    }
  } else if (kind === 'whale') {
    for (let i = 0; i < count; i++) {
      const u = i / count;
      if (u < 0.78) {
        const t = (u / 0.78) * Math.PI * 2;
        let x = Math.cos(t) * 1.05;
        let y = Math.sin(t) * 0.44 + (t < Math.PI ? 0.14 : -0.05);
        if (t > 2.6 && t < 3.65) {
          x -= 0.30;
          y += Math.sin((t - 3.14) * 6.0) * 0.28;
        }
        pts.push([x, y]);
      } else {
        // Cute water spout fountain above whale's head!
        const s = (u - 0.78) / 0.22;
        const side = s < 0.5 ? -1 : 1;
        const k = (s % 0.5) * 2;
        pts.push([0.45 + side * k * 0.34, 0.52 + Math.sin(k * Math.PI) * 0.42]);
      }
    }
  } else if (kind === 'jellyfish') {
    for (let i = 0; i < count; i++) {
      const u = i / count;
      if (u < 0.52) {
        // Cute dome bell + scalloped rim
        const a = (u / 0.52) * Math.PI;
        pts.push([Math.cos(a) * 0.78, Math.sin(a) * 0.62 + 0.12]);
      } else {
        // 5 wavy trailing bioluminescent tentacles
        const rem = (u - 0.52) / 0.48;
        const tent = Math.floor(rem * 5);
        const ty = (rem * 5) % 1;
        const baseX = (tent - 2) * 0.28;
        pts.push([baseX + Math.sin(ty * 8.0 + tent) * 0.10, 0.10 - ty * 0.95]);
      }
    }
  } else {
    // Seahorse (curled tail, upright arched body, cute snout & coronet!)
    for (let i = 0; i < count; i++) {
      const s = i / count;
      if (s < 0.45) {
        // Upright S-curve spine & belly
        const k = s / 0.45;
        const side = i % 2 === 0 ? 1 : -1;
        const width = 0.18 * Math.sin(k * Math.PI) + 0.05;
        const cx = Math.sin(k * Math.PI * 1.6) * 0.24;
        const cy = 0.75 - k * 1.15;
        pts.push([cx + side * width, cy]);
      } else if (s < 0.78) {
        // Spiral prehensile curled tail
        const k = (s - 0.45) / 0.33;
        const ang = k * Math.PI * 2.4;
        const r = 0.24 * (1 - k * 0.72);
        pts.push([0.08 + Math.cos(ang) * r, -0.58 + Math.sin(ang) * r]);
      } else {
        // Head & cute trumpet snout
        const k = (s - 0.78) / 0.22;
        pts.push([0.05 + k * 0.38, 0.78 - Math.sin(k * Math.PI) * 0.08]);
      }
    }
  }
  return pts;
}

export class Fireworks3DEngine {
  constructor(scene) {
    this.scene = scene;
    this.bursts = [];
    this.sparkTex = createSparkSpriteTexture();
  }

  celebrateWaypoint(waypoint, camera) {
    const normal = latLonToVector3(waypoint.lat, waypoint.lon, 1.0).normalize();
    const baseSurface = normal.clone().multiplyScalar(EARTH_RADIUS);

    // Compute camera-facing tangent basis so marine silhouettes read crystal-clear to children & viewers!
    const viewDir = camera
      ? camera.position.clone().sub(baseSurface).normalize()
      : normal.clone();
    let right = new THREE.Vector3().crossVectors(normal, viewDir);
    if (right.lengthSq() < 0.001) right.set(1, 0, 0);
    right.normalize();
    const up = normal.clone();

    const palette = (waypoint.colors || ['#fde047', '#38bdf8', '#f472b6']).map((c) => new THREE.Color(c));

    // 1. Signature Landmark Burst (e.g. Taipei 101 8-tier radial skyscraper cascade!)
    if (waypoint.fireworkStyle === 'tower101') {
      for (let tier = 0; tier < 5; tier++) {
        const origin = normal.clone().multiplyScalar(EARTH_RADIUS + 0.28 + tier * 0.16);
        this._spawnSphericalOrRingBurst(origin, normal, palette[tier % palette.length], 110, 1.15, true);
      }
    } else {
      const origin1 = normal.clone().multiplyScalar(EARTH_RADIUS + 1.05).addScaledVector(right, -0.55);
      this._spawnSphericalOrRingBurst(origin1, normal, palette[0], 160, 1.35, false);
    }

    // 2. Adorable 3D Marine-Life Shaped Fireworks!
    const shapes = waypoint.marineFirework === 'all_marine'
      ? ['dolphin', 'whale', 'jellyfish', 'seahorse']
      : [waypoint.marineFirework || 'dolphin', 'whale'];

    shapes.forEach((shape, idx) => {
      const offsetRight = (idx - (shapes.length - 1) * 0.5) * 1.18;
      const altitude = EARTH_RADIUS + 1.45 + (idx % 2) * 0.38;
      const center = normal.clone().multiplyScalar(altitude).addScaledVector(right, offsetRight);
      const col = palette[(idx + 1) % palette.length];
      this._spawnMarineShapeBurst(center, right, up, viewDir, shape, col);
    });
  }

  _spawnSphericalOrRingBurst(origin, normal, color, count, speedScale, isRing) {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const velocities = [];

    for (let i = 0; i < count; i++) {
      positions[i * 3] = origin.x;
      positions[i * 3 + 1] = origin.y;
      positions[i * 3 + 2] = origin.z;

      let v;
      if (isRing) {
        // Radial horizontal crown around Taipei 101 tower
        const a = (i / count) * Math.PI * 2;
        const arbitrary = Math.abs(normal.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
        const t1 = new THREE.Vector3().crossVectors(normal, arbitrary).normalize();
        const t2 = new THREE.Vector3().crossVectors(normal, t1).normalize();
        v = t1.multiplyScalar(Math.cos(a)).addScaledVector(t2, Math.sin(a)).addScaledVector(normal, 0.35);
        v.multiplyScalar((0.65 + Math.random() * 0.35) * speedScale);
      } else {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        v = new THREE.Vector3(
          Math.sin(phi) * Math.cos(theta),
          Math.cos(phi),
          Math.sin(phi) * Math.sin(theta)
        ).multiplyScalar((0.55 + Math.random() * 0.65) * speedScale);
      }
      velocities.push(v);

      colors[i * 3] = Math.min(1, color.r + (Math.random() - 0.3) * 0.2);
      colors[i * 3 + 1] = Math.min(1, color.g + (Math.random() - 0.3) * 0.2);
      colors[i * 3 + 2] = Math.min(1, color.b + (Math.random() - 0.3) * 0.2);
    }

    this._registerParticleSystem(positions, colors, velocities, normal, 2.8, 0.22);
  }

  _spawnMarineShapeBurst(origin, right, up, forward, shapeKind, color) {
    const pts2d = sampleMarineSilhouette(shapeKind, 200);
    const count = pts2d.length;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const velocities = [];

    for (let i = 0; i < count; i++) {
      positions[i * 3] = origin.x;
      positions[i * 3 + 1] = origin.y;
      positions[i * 3 + 2] = origin.z;

      const [sx, sy] = pts2d[i];
      const depthJitter = (Math.random() - 0.5) * 0.14;
      const v = new THREE.Vector3()
        .addScaledVector(right, sx * 0.95)
        .addScaledVector(up, sy * 0.95)
        .addScaledVector(forward, depthJitter);
      velocities.push(v);

      // Pearl-white sparkle mixed with ocean/gold tint
      const mixWhite = i % 3 === 0 ? 0.45 : 0.12;
      colors[i * 3] = THREE.MathUtils.lerp(color.r, 1.0, mixWhite);
      colors[i * 3 + 1] = THREE.MathUtils.lerp(color.g, 1.0, mixWhite);
      colors[i * 3 + 2] = THREE.MathUtils.lerp(color.b, 1.0, mixWhite);
    }

    this._registerParticleSystem(positions, colors, velocities, up, 3.6, 0.25, true);
  }

  _registerParticleSystem(positions, colors, velocities, gravityNormal, maxLife, size, holdShape = false) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size,
      map: this.sparkTex,
      vertexColors: true,
      transparent: true,
      opacity: 1.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    const points = new THREE.Points(geo, mat);
    this.scene.add(points);
    this.bursts.push({
      points,
      velocities,
      gravityNormal: gravityNormal.clone(),
      life: 0,
      maxLife,
      holdShape
    });
  }

  update(dt, elapsed) {
    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const b = this.bursts[i];
      b.life += dt;
      const posArr = b.points.geometry.attributes.position.array;
      // Marine firework shapes expand briskly then hover sparkling in the sky so children delight in seeing them clearly!
      const drag = b.holdShape ? Math.pow(0.08, dt) : Math.pow(0.42, dt);
      const gravStrength = b.holdShape ? 0.08 : 0.32;

      for (let j = 0; j < b.velocities.length; j++) {
        const v = b.velocities[j];
        v.multiplyScalar(drag);
        v.addScaledVector(b.gravityNormal, -gravStrength * dt);
        posArr[j * 3] += v.x * dt * 1.9;
        posArr[j * 3 + 1] += v.y * dt * 1.9;
        posArr[j * 3 + 2] += v.z * dt * 1.9;
      }
      b.points.geometry.attributes.position.needsUpdate = true;

      const progress = b.life / b.maxLife;
      const twinkle = 0.85 + 0.18 * Math.sin(elapsed * 22.0 + i);
      b.points.material.opacity = Math.max(0, (1.0 - Math.pow(progress, 1.8)) * twinkle);

      if (b.life >= b.maxLife) {
        this.scene.remove(b.points);
        b.points.geometry.dispose();
        b.points.material.dispose();
        this.bursts.splice(i, 1);
      }
    }
  }
}
