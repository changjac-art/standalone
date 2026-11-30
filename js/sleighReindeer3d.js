// PAX TERRA · Lifelike 3D Santa Claus, Carved Mahogany & Brass Sleigh, 4 Galloping Nordic Reindeer & Stardust Orbit
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { EARTH_RADIUS, latLonToVector3 } from './earthCosmos3d.js';

function createMahoganyWoodTexture() {
  // Upgraded to Festive Royal Christmas Crimson-Red Lacquer & Gold Filigree Texture ("紅色喜氣聖誕節氛圍")!
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, '#991b1b');
  grad.addColorStop(0.45, '#dc2626'); // Joyful festive Christmas red!
  grad.addColorStop(1, '#7f1d1d');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle golden scrollwork & warm lacquer sheen
  ctx.strokeStyle = 'rgba(253, 224, 71, 0.35)';
  ctx.lineWidth = 4;
  ctx.strokeRect(18, 18, 476, 476);
  for (let i = 0; i < 60; i++) {
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.08)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    const y = (i / 60) * 512;
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(170, y + 12, 340, y - 12, 512, y);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createNordicFurTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#8b735b';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 6500; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const tones = ['#a89078', '#6e5641', '#d6c7b2', '#f5efe6'];
    ctx.strokeStyle = tones[i % tones.length];
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 4, y + (Math.random() - 0.5) * 3);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildBranchingAntlers(mat) {
  const group = new THREE.Group();
  [-1, 1].forEach((side) => {
    const mainCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.04, 0, 0),
      new THREE.Vector3(side * 0.13, 0.14, -0.04),
      new THREE.Vector3(side * 0.20, 0.30, 0.02),
      new THREE.Vector3(side * 0.15, 0.44, 0.12)
    ]);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(mainCurve, 14, 0.015, 7, false), mat));

    // Brow tine sweeping forward
    const browCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.09, 0.09, -0.01),
      new THREE.Vector3(side * 0.11, 0.14, 0.15),
      new THREE.Vector3(side * 0.07, 0.21, 0.22)
    ]);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(browCurve, 10, 0.011, 6, false), mat));

    // Upper royal crown tines
    [0.24, 0.34].forEach((h, idx) => {
      const tineCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.18, h, 0.01 + idx * 0.04),
        new THREE.Vector3(side * (0.24 - idx * 0.03), h + 0.13, 0.07 + idx * 0.05)
      ]);
      group.add(new THREE.Mesh(new THREE.TubeGeometry(tineCurve, 8, 0.009, 6, false), mat));
    });
  });
  return group;
}

export class SleighReindeerSystem {
  constructor(scene, waypoints) {
    this.scene = scene;
    this.waypoints = waypoints;
    this.mixers = [];
    this.fallbackLegs = [];
    this.orbitAltitude = EARTH_RADIUS + 0.68;

    this.furTex = createNordicFurTexture();
    this.woodTex = createMahoganyWoodTexture();

    this.rigRoot = new THREE.Group(); // Aligned to surface normal & flight tangent
    this.rigScaleGroup = new THREE.Group();
    this.rigScaleGroup.scale.setScalar(0.36); // Ideal visible fairytale orbital scale
    this.rigRoot.add(this.rigScaleGroup);
    this.scene.add(this.rigRoot);

    this._buildTrajectorySpline();
    this._buildCarvedMahoganySleighAndSanta();
    this._buildFourNordicReindeer();
    this._buildStardustTrail();
  }

  _buildTrajectorySpline() {
    const pts = this.waypoints.map((wp) => latLonToVector3(wp.lat, wp.lon, EARTH_RADIUS + 0.56));
    // Subdivide spherical arcs between waypoints so path hugs Earth's curvature smoothly without dipping underground
    const arcPts = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const steps = 10;
      for (let s = 0; s < steps; s++) {
        const t = s / steps;
        const v = new THREE.Vector3().lerpVectors(a, b, t).normalize();
        const arch = Math.sin(t * Math.PI) * 0.22;
        v.multiplyScalar(EARTH_RADIUS + 0.52 + arch);
        arcPts.push(v);
      }
    }
    arcPts.push(pts[0].clone());

    this.routeCurve = new THREE.CatmullRomCurve3(arcPts, true, 'catmullrom', 0.35);

    // Precompute exact curve parameter u (0..1) closest to each waypoint so jumping to Taiwan/Cathedrals puts Sleigh right beside the 3D landmark!
    const denseCount = 1200;
    const densePts = this.routeCurve.getPoints(denseCount);
    this.waypoints.forEach((wp, idx) => {
      if (idx === this.waypoints.length - 1) {
        wp.curveU = 0.998;
        return;
      }
      const target = latLonToVector3(wp.lat, wp.lon, EARTH_RADIUS + 0.56);
      let bestU = idx / (this.waypoints.length - 1);
      let bestDist = Infinity;
      for (let i = 0; i < denseCount; i++) {
        const d = densePts[i].distanceToSquared(target);
        if (d < bestDist) {
          bestDist = d;
          bestU = i / denseCount;
        }
      }
      wp.curveU = bestU;
    });

    // Golden-pearl glowing predicted path ribbon around the globe
    const samplePts = this.routeCurve.getPoints(900);
    const routeGeo = new THREE.BufferGeometry().setFromPoints(samplePts);
    const routeMat = new THREE.LineBasicMaterial({
      color: 0xfde047,
      transparent: true,
      opacity: 0.62,
      blending: THREE.AdditiveBlending
    });
    this.routeLine = new THREE.Line(routeGeo, routeMat);
    this.scene.add(this.routeLine);
  }

  _buildCarvedMahoganySleighAndSanta() {
    const sleigh = new THREE.Group();
    sleigh.position.set(0, 0, -1.35); // Sleigh sits behind reindeer team (+Z is forward)

    const woodMat = new THREE.MeshStandardMaterial({
      map: this.woodTex,
      emissive: 0x7f1d1d,
      emissiveIntensity: 0.28,
      roughness: 0.24,
      metalness: 0.18
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xfde047,
      roughness: 0.18,
      metalness: 0.90,
      emissive: 0xb45309,
      emissiveIntensity: 0.35
    });
    const cushionMat = new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      emissive: 0x450a0a,
      emissiveIntensity: 0.22,
      roughness: 0.55,
      metalness: 0.05
    });

    // Sculpted swan-neck sleigh side panels via ExtrudeGeometry
    const sideShape = new THREE.Shape();
    sideShape.moveTo(-0.95, 0.15);
    sideShape.bezierCurveTo(-1.12, 0.65, -0.95, 1.05, -0.62, 1.08);
    sideShape.lineTo(-0.15, 0.62);
    sideShape.lineTo(0.55, 0.58);
    sideShape.bezierCurveTo(0.88, 0.62, 1.05, 0.92, 0.82, 1.04);
    sideShape.bezierCurveTo(1.18, 0.88, 1.12, 0.35, 0.78, 0.15);
    sideShape.closePath();

    const extrudeSettings = { depth: 0.08, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.02, bevelSegments: 4 };
    const panelGeo = new THREE.ExtrudeGeometry(sideShape, extrudeSettings);
    // Rotate so X->Z forward, Y->Y up
    [-0.48, 0.40].forEach((xOff) => {
      const sideMesh = new THREE.Mesh(panelGeo, woodMat);
      sideMesh.rotation.y = Math.PI / 2;
      sideMesh.position.set(xOff, 0.12, 0);
      sleigh.add(sideMesh);
    });

    // Sleigh floor, curved front hood & tufted seat
    const floor = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.1, 1.55), woodMat);
    floor.position.set(0, 0.28, -0.05);
    sleigh.add(floor);

    const backRest = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.9, 20, 1, false, 0, Math.PI), cushionMat);
    backRest.rotation.z = Math.PI / 2;
    backRest.rotation.y = Math.PI / 2;
    backRest.position.set(0, 0.72, -0.58);
    sleigh.add(backRest);

    const bench = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.22, 0.62), cushionMat);
    bench.position.set(0, 0.46, -0.28);
    sleigh.add(bench);

    // Forged curled golden brass runners (+Z front curl)
    [-0.44, 0.44].forEach((xRunner) => {
      const runnerCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(xRunner, 0.06, -1.15),
        new THREE.Vector3(xRunner, 0.0, -0.45),
        new THREE.Vector3(xRunner, 0.0, 0.55),
        new THREE.Vector3(xRunner, 0.22, 1.05),
        new THREE.Vector3(xRunner, 0.58, 1.12),
        new THREE.Vector3(xRunner, 0.66, 0.92)
      ]);
      const runner = new THREE.Mesh(new THREE.TubeGeometry(runnerCurve, 28, 0.032, 10, false), brassMat);
      sleigh.add(runner);

      // Vertical brass struts
      [-0.55, 0.35].forEach((zStrut) => {
        const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.28, 8), brassMat);
        strut.position.set(xRunner, 0.14, zStrut);
        sleigh.add(strut);
      });
    });

    // Overflowing Festive Crimson Velvet Gift Sack & Christmas Holly Wreath on Sleigh Front!
    const sackMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.55, emissive: 0x450a0a, emissiveIntensity: 0.25 });
    const sack = new THREE.Mesh(new THREE.SphereGeometry(0.44, 18, 16), sackMat);
    sack.scale.set(1.08, 0.94, 0.88);
    sack.position.set(0, 0.80, -0.68);
    sleigh.add(sack);

    // Christmas Holly Wreath with Red Berries & Golden Bow on front of sleigh!
    const wreathGroup = new THREE.Group();
    wreathGroup.position.set(0, 0.72, 0.98);
    const wreath = new THREE.Mesh(
      new THREE.TorusGeometry(0.18, 0.052, 10, 22),
      new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.55 })
    );
    wreathGroup.add(wreath);
    const berryMat = new THREE.MeshBasicMaterial({ color: 0xff2e2e });
    for (let b = 0; b < 6; b++) {
      const a = (b / 6) * Math.PI * 2;
      const berry = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), berryMat);
      berry.position.set(Math.cos(a) * 0.18, Math.sin(a) * 0.18, 0.045);
      wreathGroup.add(berry);
    }
    sleigh.add(wreathGroup);

    // Wrapped colorful festive red, gold & emerald Christmas gifts peeking out
    const giftColors = [0xef4444, 0xfde047, 0x10b981, 0x38bdf8];
    giftColors.forEach((col, idx) => {
      const g = new THREE.Mesh(
        new THREE.BoxGeometry(0.19, 0.19, 0.19),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.3 })
      );
      g.position.set((idx - 1.5) * 0.18, 1.10, -0.66 + (idx % 2) * 0.08);
      g.rotation.set(0.2 * idx, 0.4 * idx, 0.15);
      sleigh.add(g);
    });

    // Warm Glowing Golden Brass Lantern at rear-right
    const lanternGroup = new THREE.Group();
    lanternGroup.position.set(0.52, 1.05, -0.88);
    const lanternGlass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.065, 0.18, 10),
      new THREE.MeshBasicMaterial({ color: 0xfef08a })
    );
    const lanternCap = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.09, 10), brassMat);
    lanternCap.position.y = 0.12;
    lanternGroup.add(lanternGlass, lanternCap);
    this.lanternLight = new THREE.PointLight(0xffcf66, 2.6, 5.5);
    lanternGroup.add(this.lanternLight);
    sleigh.add(lanternGroup);
    this.lanternGroup = lanternGroup;

    // Lifelike Warm 3D Santa Claus seated at the reins
    this.santaGroup = this._buildSantaFigure();
    this.santaGroup.position.set(0, 0.56, -0.18);
    sleigh.add(this.santaGroup);

    this.sleighGroup = sleigh;
    this.rigScaleGroup.add(sleigh);
  }

  _buildSantaFigure() {
    const santa = new THREE.Group();
    const velvetMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.55 });
    const furTrimMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.9 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xfdba8c, roughness: 0.5 });
    const beardMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.82 });
    const beltMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 });

    // Torso & white shearling trim
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 18), velvetMat);
    torso.scale.set(1.0, 1.18, 0.92);
    torso.position.y = 0.24;
    santa.add(torso);

    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.065, 12, 24), furTrimMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.52;
    santa.add(collar);

    const centerTrim = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.48, 0.06), furTrimMat);
    centerTrim.position.set(0, 0.26, 0.28);
    santa.add(centerTrim);

    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.32, 0.07, 20), beltMat);
    belt.position.y = 0.18;
    santa.add(belt);

    // Head, rosy cheeks, layered flowing silver-white beard & Santa hat
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.68, 0.03);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.165, 20, 18), skinMat);
    headGroup.add(head);

    const beardMain = new THREE.Mesh(new THREE.SphereGeometry(0.155, 18, 16), beardMat);
    beardMain.scale.set(0.95, 1.25, 0.78);
    beardMain.position.set(0, -0.10, 0.10);
    headGroup.add(beardMain);

    // Mustache curls
    [-0.045, 0.045].forEach((mx) => {
      const mus = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 10), beardMat);
      mus.scale.set(1.35, 0.6, 0.7);
      mus.position.set(mx, -0.02, 0.155);
      headGroup.add(mus);
    });

    // Kind dark eyes
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.15 });
    [-0.055, 0.055].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 10), eyeMat);
      eye.position.set(ex, 0.035, 0.15);
      headGroup.add(eye);
    });

    // Velvet Santa Hat + pom-pom
    const hatBrim = new THREE.Mesh(new THREE.TorusGeometry(0.162, 0.046, 12, 24), furTrimMat);
    hatBrim.rotation.x = Math.PI / 2 - 0.15;
    hatBrim.position.y = 0.09;
    headGroup.add(hatBrim);

    const hatConeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.10, 0),
      new THREE.Vector3(0.02, 0.25, -0.05),
      new THREE.Vector3(0.08, 0.30, -0.18),
      new THREE.Vector3(0.11, 0.22, -0.26)
    ]);
    const hatMesh = new THREE.Mesh(new THREE.TubeGeometry(hatConeCurve, 14, 0.11, 12, false), velvetMat);
    // Taper cone top with pom-pom
    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.058, 12, 12), furTrimMat);
    pom.position.set(0.11, 0.22, -0.27);
    headGroup.add(hatMesh, pom);

    santa.add(headGroup);
    this.santaHead = headGroup;

    // Arms: Both arms dynamically driving & pulling the golden-leather reins + festive wave!
    this.leftDrivingArm = new THREE.Group();
    this.leftDrivingArm.position.set(-0.26, 0.42, 0.08);
    const leftArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.28, 8, 12), velvetMat);
    leftArm.rotation.x = Math.PI / 2.3;
    leftArm.position.set(0, -0.02, 0.14);
    const lCuff = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.028, 8, 14), furTrimMat);
    lCuff.position.set(0, -0.04, 0.27);
    this.leftDrivingArm.add(leftArm, lCuff);
    santa.add(this.leftDrivingArm);

    this.wavingArm = new THREE.Group();
    this.wavingArm.position.set(0.26, 0.42, 0.08);
    const rArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.28, 8, 12), velvetMat);
    rArm.rotation.x = Math.PI / 2.4;
    rArm.position.set(0.04, 0.02, 0.14);
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.028, 8, 14), furTrimMat);
    cuff.position.set(0.05, 0.02, 0.27);
    this.wavingArm.add(rArm, cuff);
    santa.add(this.wavingArm);

    return santa;
  }

  _buildSculptedFallbackReindeer(isLeadRight = false) {
    const deer = new THREE.Group();
    const coatMat = new THREE.MeshStandardMaterial({ map: this.furTex, roughness: 0.78 });
    const neckManeMat = new THREE.MeshStandardMaterial({ color: 0xf1ece1, roughness: 0.88 });
    const antlerMat = new THREE.MeshStandardMaterial({ color: 0xd6bfa2, roughness: 0.65 });
    const leatherMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.45 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.85, roughness: 0.2 });

    // Organic torso + chest ruff
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.21, 0.56, 12, 18), coatMat);
    body.rotation.x = Math.PI / 2;
    body.position.set(0, 0.58, 0);
    deer.add(body);

    const chestMane = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 14), neckManeMat);
    chestMane.scale.set(0.92, 1.15, 0.95);
    chestMane.position.set(0, 0.62, 0.34);
    deer.add(chestMane);

    // Neck & head
    const neck = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.32, 10, 14), coatMat);
    neck.rotation.x = -0.52;
    neck.position.set(0, 0.84, 0.40);
    deer.add(neck);

    const head = new THREE.Mesh(new THREE.CapsuleGeometry(0.105, 0.20, 10, 14), coatMat);
    head.rotation.x = Math.PI / 2 + 0.22;
    head.position.set(0, 1.02, 0.58);
    deer.add(head);

    // Rudolph warm ruby glow on front lead reindeer
    const noseMat = isLeadRight
      ? new THREE.MeshBasicMaterial({ color: 0xff4d4d })
      : new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.3 });
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 12), noseMat);
    nose.position.set(0, 0.99, 0.74);
    deer.add(nose);

    // Multi-tine sculpted antlers
    const antlers = buildBranchingAntlers(antlerMat);
    antlers.position.set(0, 1.09, 0.49);
    deer.add(antlers);

    // Stitched leather harness & golden sleigh bells
    const girthStrap = new THREE.Mesh(new THREE.TorusGeometry(0.218, 0.018, 8, 22), leatherMat);
    girthStrap.position.set(0, 0.58, 0.16);
    deer.add(girthStrap);

    for (let b = -2; b <= 2; b++) {
      const bell = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), brassMat);
      bell.position.set(Math.sin(b * 0.5) * 0.23, 0.58 + Math.cos(b * 0.5) * 0.23, 0.16);
      deer.add(bell);
    }

    // White fluffy tail
    const tail = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), neckManeMat);
    tail.position.set(0, 0.68, -0.42);
    deer.add(tail);

    // 4 Articulated galloping legs
    const legOffsets = [
      [-0.12, 0.45, 0.28, 0],
      [0.12, 0.45, 0.28, Math.PI * 0.65],
      [-0.12, 0.45, -0.26, Math.PI],
      [0.12, 0.45, -0.26, Math.PI * 1.65]
    ];
    const legs = [];
    legOffsets.forEach(([lx, ly, lz, phase]) => {
      const pivot = new THREE.Group();
      pivot.position.set(lx, ly, lz);
      const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.34, 8, 10), coatMat);
      upper.position.y = -0.20;
      pivot.add(upper);
      pivot.userData = { phase };
      deer.add(pivot);
      legs.push(pivot);
    });
    this.fallbackLegs.push(...legs);

    return deer;
  }

  _buildFourNordicReindeer() {
    this.reindeerSlots = [];
    // 2 pairs pulling sleigh in classic Lapland formation (+Z forward)
    const formation = [
      { x: -0.44, z: 0.65, phase: 0.0, lead: false },
      { x: 0.44, z: 0.65, phase: 0.35, lead: false },
      { x: -0.42, z: 2.05, phase: 0.7, lead: false },
      { x: 0.42, z: 2.05, phase: 1.05, lead: true }
    ];

    const leatherMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0x7f1d1d, emissiveIntensity: 0.3, roughness: 0.38 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xfde047, metalness: 0.9, roughness: 0.16, emissive: 0xb45309, emissiveIntensity: 0.35 });
    const antlerMat = new THREE.MeshStandardMaterial({ color: 0xd6bfa2, roughness: 0.6 });
    const saddleRedMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.48, emissive: 0x7f1d1d, emissiveIntensity: 0.28 });
    const whiteTrimMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 });

    formation.forEach((cfg) => {
      const slot = new THREE.Group();
      slot.position.set(cfg.x, 0.05, cfg.z);
      slot.userData = { phase: cfg.phase };

      const fallbackDeer = this._buildSculptedFallbackReindeer(cfg.lead);
      slot.add(fallbackDeer);
      slot.userData.fallback = fallbackDeer;

      // Festive Crimson-Red & White Fur Reindeer Saddle Blanket + Gleaming Golden Jingle Bells!
      const blanket = new THREE.Mesh(new THREE.CylinderGeometry(0.225, 0.225, 0.34, 16, 1, false, -Math.PI * 0.65, Math.PI * 1.3), saddleRedMat);
      blanket.rotation.z = Math.PI / 2;
      blanket.rotation.y = Math.PI / 2;
      blanket.position.set(0, 0.60, -0.02);
      const blanketTrim = new THREE.Mesh(new THREE.TorusGeometry(0.228, 0.022, 8, 20), whiteTrimMat);
      blanketTrim.position.set(0, 0.60, 0.15);
      slot.add(blanket, blanketTrim);

      for (let jb = -2; jb <= 2; jb++) {
        const jingleBell = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), brassMat);
        jingleBell.position.set(Math.sin(jb * 0.55) * 0.24, 0.60 + Math.cos(jb * 0.55) * 0.24, 0.16);
        slot.add(jingleBell);
      }

      this.rigScaleGroup.add(slot);
      this.reindeerSlots.push(slot);

      // Golden-leather catenary rein from Santa's hands to each reindeer collar
      const reinCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(cfg.x * 0.35, 0.92, -1.28),
        new THREE.Vector3(cfg.x * 0.85, 0.62, (cfg.z - 1.2) * 0.5),
        new THREE.Vector3(cfg.x, 0.78, cfg.z + 0.34)
      ]);
      const rein = new THREE.Mesh(new THREE.TubeGeometry(reinCurve, 18, 0.012, 6, false), brassMat);
      this.rigScaleGroup.add(rein);
    });

    // Upgrade to official Three.js sculpted galloping GLTF quadruped mesh + Nordic Reindeer antlers & fur when CDN available
    try {
      const gltfLoader = new GLTFLoader();
      gltfLoader.load(
        'https://cdn.jsdelivr.net/gh/mrdoob/three.js@master/examples/models/gltf/Horse.glb',
        (gltf) => {
          this.reindeerSlots.forEach((slot, idx) => {
            if (slot.userData.fallback) {
              slot.remove(slot.userData.fallback);
            }
            const model = gltf.scene.clone(true);
            model.scale.set(0.0052, 0.0049, 0.0050);

            model.traverse((child) => {
              if (child.isMesh) {
                child.material = new THREE.MeshStandardMaterial({
                  map: this.furTex,
                  color: 0xb0977d,
                  roughness: 0.72,
                  metalness: 0.05,
                  morphTargets: true
                });
              }
            });

            // Crown with Nordic branching antlers, snowy chest mane & leather harness collar
            const antlers = buildBranchingAntlers(antlerMat);
            antlers.scale.setScalar(1.22);
            antlers.position.set(0, 1.02, 0.44);
            slot.add(model, antlers);

            const collar = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.022, 8, 20), leatherMat);
            collar.rotation.x = 0.55;
            collar.position.set(0, 0.68, 0.30);
            slot.add(collar);

            if (idx === 3) {
              const rudolphNose = new THREE.Mesh(
                new THREE.SphereGeometry(0.045, 12, 12),
                new THREE.MeshBasicMaterial({ color: 0xff5252 })
              );
              rudolphNose.position.set(0, 0.90, 0.69);
              slot.add(rudolphNose);
            }

            if (gltf.animations && gltf.animations.length > 0) {
              const mixer = new THREE.AnimationMixer(model);
              const action = mixer.clipAction(gltf.animations[0]);
              action.timeScale = 1.25;
              action.time = idx * 0.22;
              action.play();
              this.mixers.push(mixer);
            }
          });
        },
        undefined,
        () => {
          // Keeps sculpted organic fallback reindeer seamlessly
        }
      );
    } catch (e) {
      // Keeps sculpted organic fallback reindeer
    }
  }

  _buildStardustTrail() {
    const count = 220;
    const pos = new Float32Array(count * 3);
    this.trailSeeds = [];
    for (let i = 0; i < count; i++) {
      this.trailSeeds.push({
        age: (i / count) * 1.8,
        pos: new THREE.Vector3(),
        drift: new THREE.Vector3((Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.4)
      });
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    // Soft round circular glow texture so stardust never shows square pixels up close!
    const sc = document.createElement('canvas');
    sc.width = 64; sc.height = 64;
    const sctx = sc.getContext('2d');
    const sg = sctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    sg.addColorStop(0, 'rgba(255,253,220,1)');
    sg.addColorStop(0.35, 'rgba(253,224,71,0.75)');
    sg.addColorStop(1, 'rgba(251,191,36,0)');
    sctx.fillStyle = sg;
    sctx.fillRect(0, 0, 64, 64);

    const mat = new THREE.PointsMaterial({
      color: 0xfef08a,
      map: new THREE.CanvasTexture(sc),
      size: 0.22,
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this.stardustPoints = new THREE.Points(geo, mat);
    this.scene.add(this.stardustPoints);
  }

  getStateAtProgress(uRaw) {
    const u = ((uRaw % 1) + 1) % 1;
    const pos = this.routeCurve.getPointAt(u);
    const nextPos = this.routeCurve.getPointAt((u + 0.002) % 1);
    const up = pos.clone().normalize();
    const forward = nextPos.clone().sub(pos).normalize();
    const right = new THREE.Vector3().crossVectors(up, forward).normalize();
    const orthoForward = new THREE.Vector3().crossVectors(right, up).normalize();
    return { pos, up, forward: orthoForward, right };
  }

  update(dt, elapsed, progress) {
    const { pos, up, forward, right } = this.getStateAtProgress(progress);

    this.rigRoot.position.copy(pos);
    const rotMat = new THREE.Matrix4().makeBasis(right, up, forward);
    this.rigRoot.quaternion.setFromRotationMatrix(rotMat);

    // Dynamic Santa driving motion: leaning with gallop stride, tugging reins & banking sleigh!
    this.rigScaleGroup.position.y = Math.sin(elapsed * 3.8) * 0.085;
    this.rigScaleGroup.rotation.z = Math.sin(elapsed * 1.9) * 0.075; // Gentle aerodynamic sleigh bank
    this.rigScaleGroup.rotation.x = Math.cos(elapsed * 3.8) * 0.045;

    // Animate GLTF reindeer gallop mixers
    for (const mixer of this.mixers) {
      mixer.update(dt);
    }

    // Animate sculpted fallback reindeer legs & dynamic gallop rocking pitch
    for (const leg of this.fallbackLegs) {
      leg.rotation.x = Math.sin(elapsed * 10.5 + leg.userData.phase) * 0.68;
    }
    this.reindeerSlots.forEach((slot) => {
      const stride = elapsed * 5.2 + slot.userData.phase;
      slot.position.y = 0.05 + Math.abs(Math.sin(stride)) * 0.12;
      slot.rotation.x = Math.cos(stride) * 0.14; // Lifelike bounding pitch!
    });

    // Animate Santa actively driving the reins, leaning torso & nodding warmly
    if (this.santaGroup) {
      this.santaGroup.rotation.x = 0.08 + Math.sin(elapsed * 5.2) * 0.065;
    }
    if (this.santaHead) {
      this.santaHead.rotation.y = Math.sin(elapsed * 1.4) * 0.24;
      this.santaHead.rotation.x = Math.sin(elapsed * 2.6) * 0.08;
    }
    if (this.leftDrivingArm) {
      this.leftDrivingArm.rotation.x = Math.sin(elapsed * 5.2) * 0.22;
      this.leftDrivingArm.rotation.y = Math.cos(elapsed * 2.6) * 0.12;
    }
    if (this.wavingArm) {
      // Alternates between driving the right rein and waving joyfully to children below!
      const waveCycle = Math.sin(elapsed * 0.65);
      if (waveCycle > 0.25) {
        this.wavingArm.rotation.x = -0.85;
        this.wavingArm.rotation.z = -0.45 + Math.sin(elapsed * 6.5) * 0.35;
      } else {
        this.wavingArm.rotation.x = Math.sin(elapsed * 5.2 + 0.6) * 0.22;
        this.wavingArm.rotation.z = 0;
      }
    }
    if (this.lanternGroup) {
      this.lanternGroup.rotation.z = Math.sin(elapsed * 3.4) * 0.16;
      this.lanternLight.intensity = 2.5 + Math.sin(elapsed * 11.0) * 0.35;
    }

    // Update trailing golden stardust particles
    const arr = this.stardustPoints.geometry.attributes.position.array;
    for (let i = 0; i < this.trailSeeds.length; i++) {
      const p = this.trailSeeds[i];
      p.age += dt;
      if (p.age > 1.8) {
        p.age = 0;
        p.pos.copy(pos).addScaledVector(forward, -0.45);
      } else {
        p.pos.addScaledVector(p.drift, dt * 0.35);
      }
      arr[i * 3] = p.pos.x;
      arr[i * 3 + 1] = p.pos.y;
      arr[i * 3 + 2] = p.pos.z;
    }
    this.stardustPoints.geometry.attributes.position.needsUpdate = true;

    return { pos, up, forward, right };
  }
}
