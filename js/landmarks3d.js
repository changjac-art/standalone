// PAX TERRA · 3D Modeling of the 20 World-Famous Cathedrals + Regional Iconic Landmarks (Taipei 101, etc.)
import * as THREE from 'three';
import { EARTH_RADIUS, latLonToVector3 } from './earthCosmos3d.js';

export class LandmarksCathedrals3D {
  constructor(earthGroup, waypoints) {
    this.earthGroup = earthGroup;
    this.waypoints = waypoints;
    this.anchors = new Map();

    // Shared warm fairytale architectural materials
    this.mats = {
      marbleWhite: new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35, metalness: 0.08 }),
      limestone: new THREE.MeshStandardMaterial({ color: 0xe7dcc8, roughness: 0.55, metalness: 0.05 }),
      sandstone: new THREE.MeshStandardMaterial({ color: 0xd6b48c, roughness: 0.62 }),
      terracotta: new THREE.MeshStandardMaterial({ color: 0xc25934, roughness: 0.55 }),
      redBrick: new THREE.MeshStandardMaterial({ color: 0x99332b, roughness: 0.65 }),
      jadeGlass: new THREE.MeshStandardMaterial({
        color: 0x2dd4bf, roughness: 0.18, metalness: 0.62, emissive: 0x0f766e, emissiveIntensity: 0.45
      }),
      silverSteel: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.22, metalness: 0.78 }),
      copperPatina: new THREE.MeshStandardMaterial({ color: 0x5eead4, roughness: 0.45, metalness: 0.3 }),
      tokyoRed: new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35, emissive: 0x991b1b, emissiveIntensity: 0.35 }),
      goldGlow: new THREE.MeshStandardMaterial({
        color: 0xfde047, roughness: 0.2, metalness: 0.85, emissive: 0xfbbf24, emissiveIntensity: 0.75
      }),
      stainedGlass: new THREE.MeshBasicMaterial({ color: 0xfef08a }),
      roseWindow: new THREE.MeshBasicMaterial({ color: 0xfda4af }),
      sapphireGlass: new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    };

    this._buildAllLandmarks();
  }

  _buildAllLandmarks() {
    for (const wp of this.waypoints) {
      const anchor = new THREE.Group();
      const surfPos = latLonToVector3(wp.lat, wp.lon, EARTH_RADIUS);
      const normal = surfPos.clone().normalize();
      anchor.position.copy(surfPos);
      anchor.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);

      // Glowing golden fairytale peace ring at base
      const ringGeo = new THREE.RingGeometry(0.14, 0.22, 32);
      const ringMat = new THREE.MeshBasicMaterial({
        color: wp.type === 'ocean' ? 0x38bdf8 : (wp.featured ? 0xfbbf24 : 0xfde68a),
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.75,
        blending: THREE.AdditiveBlending
      });
      const baseRing = new THREE.Mesh(ringGeo, ringMat);
      baseRing.rotation.x = -Math.PI / 2;
      baseRing.position.y = 0.015;
      anchor.add(baseRing);

      const model = this._constructModelById(wp.landmarkId);
      model.scale.setScalar(wp.featured ? 0.52 : 0.42);
      anchor.add(model);

      anchor.userData = {
        wp,
        model,
        baseRing,
        baseScale: wp.featured ? 0.52 : 0.42,
        currentScale: wp.featured ? 0.52 : 0.42
      };

      this.earthGroup.add(anchor);
      this.anchors.set(wp.id, anchor);
    }
  }

  _addGothicTwinSpireCathedral(g, bodyMat, spireMat, spireH = 1.45, hasCentralSpire = false, hasDome = false) {
    // Cruciform Nave + Transept
    const nave = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.46, 0.92), bodyMat);
    nave.position.y = 0.23;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.31, 0.24, 4), spireMat);
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(1, 1, 2.1);
    roof.position.y = 0.56;
    const transept = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.42, 0.30), bodyMat);
    transept.position.set(0, 0.21, -0.08);
    g.add(nave, roof, transept);

    // Glowing Rose Window on West Facade
    const rose = new THREE.Mesh(new THREE.CircleGeometry(0.10, 18), this.mats.roseWindow);
    rose.position.set(0, 0.34, 0.465);
    g.add(rose);

    // Warm stained glass windows along nave
    [-0.212, 0.212].forEach((wx) => {
      for (let z = -0.3; z <= 0.3; z += 0.2) {
        const win = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.16), this.mats.stainedGlass);
        win.rotation.y = wx > 0 ? Math.PI / 2 : -Math.PI / 2;
        win.position.set(wx, 0.25, z);
        g.add(win);
      }
    });

    // Twin West Towers + Spires
    [-0.16, 0.16].forEach((tx) => {
      const tower = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.72, 0.18), bodyMat);
      tower.position.set(tx, 0.36, 0.38);
      g.add(tower);
      if (spireH > 0) {
        const spire = new THREE.Mesh(new THREE.ConeGeometry(0.095, spireH * 0.55, 8), spireMat);
        spire.position.set(tx, 0.72 + spireH * 0.275, 0.38);
        g.add(spire);
      }
    });

    if (hasCentralSpire) {
      const fleche = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.65, 8), this.mats.goldGlow);
      fleche.position.set(0, 0.88, -0.08);
      g.add(fleche);
    }
    if (hasDome) {
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.28, 20), bodyMat);
      drum.position.set(0, 0.62, -0.08);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2), spireMat);
      dome.position.set(0, 0.76, -0.08);
      const cross = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.22, 8), this.mats.goldGlow);
      cross.position.set(0, 1.06, -0.08);
      g.add(drum, dome, cross);
    }
  }

  _constructModelById(id) {
    const g = new THREE.Group();
    const M = this.mats;

    switch (id) {
      case 'taipei101': {
        // Authentic 3D Taipei 101: Podium + 8 stacked inverted-trapezoid bamboo jade-glass tiers + Golden Spire
        const podium = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.34, 0.56), M.jadeGlass);
        podium.position.y = 0.17;
        g.add(podium);
        let y = 0.34;
        for (let i = 0; i < 8; i++) {
          const wTop = 0.36 - i * 0.012;
          const wBot = wTop * 0.84;
          const seg = new THREE.Mesh(new THREE.CylinderGeometry(wTop, wBot, 0.21, 4), M.jadeGlass);
          seg.rotation.y = Math.PI / 4;
          seg.position.y = y + 0.105;
          // Golden horizontal illuminated belt per bamboo node
          const goldBelt = new THREE.Mesh(new THREE.BoxGeometry(wTop * 1.42, 0.024, wTop * 1.42), M.goldGlow);
          goldBelt.position.y = y + 0.205;
          g.add(seg, goldBelt);
          y += 0.21;
        }
        const neck = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 0.14), M.jadeGlass);
        neck.position.y = y + 0.12;
        const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.045, 0.52, 10), M.goldGlow);
        spire.position.y = y + 0.50;
        g.add(neck, spire);
        break;
      }

      case 'cathedral_luce_taiwan': {
        // #5 Luce Memorial Chapel (東海路思義教堂): 4 sweeping golden curved hyperbolic shells & skylight
        [-1, 1].forEach((side) => {
          const shell = new THREE.Mesh(new THREE.ConeGeometry(0.38, 1.18, 4, 1, true), M.goldGlow);
          shell.scale.set(0.65, 1.0, 1.15);
          shell.position.set(side * 0.06, 0.58, 0);
          shell.rotation.z = side * 0.09;
          g.add(shell);
        });
        const slit = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.16, 0.58), M.stainedGlass);
        slit.position.y = 0.58;
        const cross = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.28, 8), M.marbleWhite);
        cross.position.y = 1.28;
        g.add(slit, cross);
        break;
      }

      case 'rovaniemi_village': {
        // Santa Claus Village Rovaniemi: Tall Nordic timber/crystal Arctic Circle Spire + Glowing Glass Igloos
        const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.30, 0.45), M.redBrick);
        cabin.position.y = 0.15;
        const snowRoof = new THREE.Mesh(new THREE.ConeGeometry(0.52, 0.38, 4), M.marbleWhite);
        snowRoof.rotation.y = Math.PI / 4;
        snowRoof.position.y = 0.48;
        const spire = new THREE.Mesh(new THREE.ConeGeometry(0.14, 1.28, 6), M.goldGlow);
        spire.position.set(0, 0.78, 0);
        g.add(cabin, snowRoof, spire);
        [-0.42, 0.42].forEach((ix) => {
          const igloo = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), M.stainedGlass);
          igloo.position.set(ix, 0.01, 0.32);
          g.add(igloo);
        });
        break;
      }

      case 'cathedral_arctic': {
        // #1 Arctic Cathedral Tromsø: 11 cascading snow-white triangular ice-prism plates + golden glass facade
        for (let i = 0; i < 7; i++) {
          const h = 0.98 - i * 0.08;
          const prism = new THREE.Mesh(new THREE.ConeGeometry(0.36 - i * 0.02, h, 3), M.marbleWhite);
          prism.rotation.y = Math.PI;
          prism.scale.set(1.0, 1.0, 0.32);
          prism.position.set(0, h * 0.48, 0.36 - i * 0.13);
          g.add(prism);
        }
        const glassTriangle = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.92, 3), M.stainedGlass);
        glassTriangle.scale.set(0.95, 0.95, 0.08);
        glassTriangle.position.set(0, 0.46, 0.42);
        g.add(glassTriangle);
        break;
      }

      case 'sydney_opera_cathedral': {
        // #2 St. Mary's Cathedral Sydney + Sydney Opera House white vaulted sails
        this._addGothicTwinSpireCathedral(g, M.sandstone, M.sandstone, 1.15, false, false);
        g.children.forEach((c) => { c.position.x -= 0.34; c.scale.multiplyScalar(0.75); });
        // Sydney Opera House shells on right
        for (let s = 0; s < 3; s++) {
          const sail = new THREE.Mesh(
            new THREE.SphereGeometry(0.28 - s * 0.04, 16, 12, 0, Math.PI * 0.85, 0, Math.PI * 0.55),
            M.marbleWhite
          );
          sail.rotation.z = -0.35;
          sail.position.set(0.30 + s * 0.14, 0.08, s * 0.08 - 0.08);
          g.add(sail);
        }
        break;
      }

      case 'tokyo_cathedral_tower': {
        // #3 St. Mary's Cathedral Tokyo (silver cross sweep) + Red/White Lattice Tokyo Tower
        const cat = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.85, 4), M.silverSteel);
        cat.position.set(-0.34, 0.42, 0);
        g.add(cat);
        // Tokyo Tower
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.28, 0.85, 4), M.tokyoRed);
        base.position.set(0.26, 0.42, 0);
        const mid = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.22), M.marbleWhite);
        mid.position.set(0.26, 0.68, 0);
        const top = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.09, 0.82, 8), M.tokyoRed);
        top.position.set(0.26, 1.22, 0);
        g.add(base, mid, top);
        break;
      }

      case 'myeongdong_cathedral': {
        // #4 Myeongdong Red-Brick Gothic Single Tall Bell Spire + N Seoul Tower
        const nave = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.42, 0.78), M.redBrick);
        nave.position.y = 0.21;
        const tower = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.78, 0.18), M.redBrick);
        tower.position.set(0, 0.39, 0.36);
        const spire = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.62, 8), M.copperPatina);
        spire.position.set(0, 1.08, 0.36);
        g.add(nave, tower, spire);
        break;
      }

      case 'cathedral_manila': {
        // #6 Manila Cathedral: Limestone Romanesque Facade + Copper-Teal Dome + Bell Tower
        this._addGothicTwinSpireCathedral(g, M.limestone, M.copperPatina, 0.35, false, true);
        break;
      }

      case 'cathedral_st_basil': {
        // #7 St. Basil's Moscow: Central golden tent spire + 8 colorful onion domes!
        const base = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.36, 0.68), M.redBrick);
        base.position.y = 0.18;
        const centerTent = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.88, 8), M.redBrick);
        centerTent.position.y = 0.78;
        const topOnion = new THREE.Mesh(new THREE.SphereGeometry(0.10, 14, 12), M.goldGlow);
        topOnion.position.y = 1.26;
        g.add(base, centerTent, topOnion);

        const domeCols = [0xef4444, 0x10b981, 0x3b82f6, 0xfbbf24, 0xec4899, 0x2dd4bf, 0xf97316, 0xa855f7];
        for (let i = 0; i < 8; i++) {
          const ang = (i / 8) * Math.PI * 2;
          const r = 0.28;
          const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.07, 0.34, 10), M.marbleWhite);
          drum.position.set(Math.cos(ang) * r, 0.50, Math.sin(ang) * r);
          const onion = new THREE.Mesh(
            new THREE.SphereGeometry(0.105, 14, 12),
            new THREE.MeshStandardMaterial({ color: domeCols[i], roughness: 0.28, metalness: 0.25 })
          );
          onion.scale.set(1, 1.25, 1);
          onion.position.set(Math.cos(ang) * r, 0.74, Math.sin(ang) * r);
          g.add(drum, onion);
        }
        break;
      }

      case 'cathedral_hagia_sophia': {
        // #8 Hagia Sophia: Massive Byzantine central dome + 4 corner slender minarets
        const hall = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.44, 0.68), M.sandstone);
        hall.position.y = 0.22;
        const dome = new THREE.Mesh(new THREE.SphereGeometry(0.31, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), M.goldGlow);
        dome.position.y = 0.44;
        g.add(hall, dome);
        [[-0.38, -0.38], [0.38, -0.38], [-0.38, 0.38], [0.38, 0.38]].forEach(([mx, mz]) => {
          const min = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.045, 1.18, 10), M.limestone);
          min.position.set(mx, 0.59, mz);
          const cap = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.22, 10), M.goldGlow);
          cap.position.set(mx, 1.29, mz);
          g.add(min, cap);
        });
        break;
      }

      case 'cathedral_stephansdom': {
        // #9 Stephansdom Vienna: Steep patterned roof + soaring 136m South Spire
        const nave = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.85), M.limestone);
        nave.position.y = 0.21;
        const steepRoof = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.48, 4), M.copperPatina);
        steepRoof.rotation.y = Math.PI / 4;
        steepRoof.scale.set(1, 1, 1.85);
        steepRoof.position.y = 0.65;
        const southSpire = new THREE.Mesh(new THREE.ConeGeometry(0.11, 1.48, 8), M.limestone);
        southSpire.position.set(0.22, 0.74, -0.05);
        g.add(nave, steepRoof, southSpire);
        break;
      }

      case 'cathedral_st_vitus': {
        // #10 St. Vitus Prague
        this._addGothicTwinSpireCathedral(g, M.limestone, M.copperPatina, 1.25, true, false);
        break;
      }

      case 'cathedral_cologne': {
        // #11 Cologne Cathedral: Towering Twin 157m Gothic Openwork Spires
        this._addGothicTwinSpireCathedral(g, M.limestone, M.limestone, 1.85, true, false);
        break;
      }

      case 'cathedral_milan_duomo': {
        // #12 Duomo di Milano: White Candoglia marble + forest of pinnacles + golden Madonnina
        const base = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.45, 0.88), M.marbleWhite);
        base.position.y = 0.225;
        const gable = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.36, 4), M.marbleWhite);
        gable.rotation.y = Math.PI / 4;
        gable.position.y = 0.62;
        g.add(base, gable);
        // Forest of spires + central golden Madonnina spire
        for (let ix = -2; ix <= 2; ix++) {
          for (let iz = -2; iz <= 2; iz++) {
            const p = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.34, 6), M.marbleWhite);
            p.position.set(ix * 0.14, 0.62, iz * 0.16);
            g.add(p);
          }
        }
        const madonnina = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.78, 8), M.goldGlow);
        madonnina.position.y = 1.02;
        g.add(madonnina);
        break;
      }

      case 'cathedral_florence_duomo': {
        // #13 Florence Duomo: Terracotta Brunelleschi Octagonal Dome + Marble Campanile
        const nave = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.42, 0.88), M.marbleWhite);
        nave.position.y = 0.21;
        const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.25, 8), M.marbleWhite);
        drum.position.set(0, 0.52, -0.18);
        const dome = new THREE.Mesh(new THREE.SphereGeometry(0.29, 8, 12, 0, Math.PI * 2, 0, Math.PI / 2), M.terracotta);
        dome.scale.set(1, 1.35, 1);
        dome.position.set(0, 0.64, -0.18);
        const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.22, 8), M.goldGlow);
        lantern.position.set(0, 1.12, -0.18);
        const campanile = new THREE.Mesh(new THREE.BoxGeometry(0.13, 1.05, 0.13), M.marbleWhite);
        campanile.position.set(0.32, 0.525, 0.32);
        g.add(nave, drum, dome, lantern, campanile);
        break;
      }

      case 'cathedral_st_peters': {
        // #14 St. Peter's Basilica Vatican: Grand Dome + Semicircular Colonnade Piazza & Obelisk
        const facade = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.44, 0.56), M.limestone);
        facade.position.set(0, 0.22, -0.20);
        const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.34, 24), M.marbleWhite);
        drum.position.set(0, 0.58, -0.26);
        const dome = new THREE.Mesh(new THREE.SphereGeometry(0.27, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), M.goldGlow);
        dome.scale.set(1, 1.28, 1);
        dome.position.set(0, 0.74, -0.26);
        const colonnade = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.045, 8, 28, Math.PI * 1.55), M.marbleWhite);
        colonnade.rotation.x = Math.PI / 2;
        colonnade.rotation.z = -Math.PI * 0.28;
        colonnade.position.set(0, 0.08, 0.36);
        const obelisk = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.035, 0.38, 4), M.goldGlow);
        obelisk.position.set(0, 0.19, 0.36);
        g.add(facade, drum, dome, colonnade, obelisk);
        break;
      }

      case 'cathedral_notre_dame': {
        // #15 Notre-Dame de Paris (flat-topped twin Gothic bell towers + golden fleche) + Eiffel Tower
        this._addGothicTwinSpireCathedral(g, M.limestone, M.copperPatina, 0, true, false);
        g.children.forEach((c) => { c.position.x -= 0.26; c.scale.multiplyScalar(0.82); });
        // Eiffel Tower beside it
        const eBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.28, 0.72, 4), M.goldGlow);
        eBase.position.set(0.32, 0.36, 0);
        const eTop = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.10, 0.92, 4), M.goldGlow);
        eTop.position.set(0.32, 1.15, 0);
        g.add(eBase, eTop);
        break;
      }

      case 'sagrada_familia': {
        // #16 Sagrada Família: Gaudí's 18 parabolic spires + central Star of Peace
        const base = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.45, 0.66), M.sandstone);
        base.position.y = 0.225;
        g.add(base);
        const towers = [
          [-0.22, 0.26, 1.15], [-0.08, 0.28, 1.25], [0.08, 0.28, 1.25], [0.22, 0.26, 1.15],
          [-0.22, -0.26, 1.10], [-0.08, -0.28, 1.20], [0.08, -0.28, 1.20], [0.22, -0.26, 1.10],
          [0, 0, 1.68] // Tower of Jesus
        ];
        towers.forEach(([tx, tz, th], idx) => {
          const t = new THREE.Mesh(
            new THREE.CylinderGeometry(0.025, 0.085, th, 10),
            idx === 8 ? M.marbleWhite : M.sandstone
          );
          t.position.set(tx, th * 0.5, tz);
          g.add(t);
        });
        const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), M.goldGlow);
        star.position.set(0, 1.76, 0);
        g.add(star);
        break;
      }

      case 'cathedral_st_pauls': {
        // #17 St. Paul's Cathedral London + Big Ben Clock Tower
        this._addGothicTwinSpireCathedral(g, M.limestone, M.copperPatina, 0.45, false, true);
        const bigBen = new THREE.Mesh(new THREE.BoxGeometry(0.15, 1.15, 0.15), M.sandstone);
        bigBen.position.set(0.42, 0.575, 0);
        const bbSpire = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.36, 4), M.goldGlow);
        bbSpire.rotation.y = Math.PI / 4;
        bbSpire.position.set(0.42, 1.32, 0);
        g.add(bigBen, bbSpire);
        break;
      }

      case 'hallgrimskirkja': {
        // #18 Hallgrímskirkja Reykjavík: Stepped volcanic basalt organ columns
        for (let i = -5; i <= 5; i++) {
          const h = 1.48 - Math.abs(i) * 0.22;
          const col = new THREE.Mesh(new THREE.BoxGeometry(0.075, h, 0.18), M.marbleWhite);
          col.position.set(i * 0.078, h * 0.5, 0);
          g.add(col);
        }
        const spire = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.38, 6), M.goldGlow);
        spire.position.set(0, 1.64, 0);
        g.add(spire);
        break;
      }

      case 'cathedral_brasilia': {
        // #19 Cathedral of Brasília: Hyperboloid crown of 16 white ribs + glowing blue stained glass
        const glassCone = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.72, 16), M.sapphireGlass);
        glassCone.position.y = 0.36;
        g.add(glassCone);
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          const ribCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(Math.cos(a) * 0.42, 0.02, Math.sin(a) * 0.42),
            new THREE.Vector3(Math.cos(a) * 0.15, 0.52, Math.sin(a) * 0.15),
            new THREE.Vector3(Math.cos(a) * 0.28, 0.96, Math.sin(a) * 0.28)
          ]);
          g.add(new THREE.Mesh(new THREE.TubeGeometry(ribCurve, 12, 0.018, 6, false), M.marbleWhite));
        }
        break;
      }

      case 'cathedral_st_patricks': {
        // #20 St. Patrick's White Marble Twin-Spire Cathedral + Statue of Liberty Torch
        this._addGothicTwinSpireCathedral(g, M.marbleWhite, M.marbleWhite, 1.35, false, false);
        // Statue of Liberty beside it
        const ped = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.38, 0.20), M.limestone);
        ped.position.set(0.44, 0.19, 0.12);
        const robe = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 0.52, 12), M.copperPatina);
        robe.position.set(0.44, 0.64, 0.12);
        const torch = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), M.goldGlow);
        torch.position.set(0.49, 1.04, 0.15);
        g.add(ped, robe, torch);
        break;
      }

      case 'cathedral_las_lajas': {
        const arch = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.06, 8, 18, Math.PI), M.limestone);
        arch.position.y = 0.05;
        g.add(arch);
        this._addGothicTwinSpireCathedral(g, M.marbleWhite, M.goldGlow, 1.05, true, false);
        g.children.forEach((c, idx) => { if (idx > 0) c.position.y += 0.24; });
        break;
      }

      case 'marina_bay_sands': {
        [-0.26, 0, 0.26].forEach((tx) => {
          const t = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.95, 0.22), M.silverSteel);
          t.position.set(tx, 0.475, 0);
          g.add(t);
        });
        const skypark = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.72, 8, 14), M.goldGlow);
        skypark.rotation.z = Math.PI / 2;
        skypark.scale.set(1, 1, 0.38);
        skypark.position.set(0.04, 0.99, 0);
        g.add(skypark);
        break;
      }

      case 'taj_mahal': {
        const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.12, 0.84), M.marbleWhite);
        plinth.position.y = 0.06;
        const body = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.38, 0.48), M.marbleWhite);
        body.position.y = 0.31;
        const onion = new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 16), M.marbleWhite);
        onion.scale.set(1, 1.25, 1);
        onion.position.y = 0.68;
        const finial = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.22, 8), M.goldGlow);
        finial.position.y = 1.04;
        g.add(plinth, body, onion, finial);
        [[-0.36, -0.36], [0.36, -0.36], [-0.36, 0.36], [0.36, 0.36]].forEach(([mx, mz]) => {
          const min = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.042, 0.76, 10), M.marbleWhite);
          min.position.set(mx, 0.46, mz);
          g.add(min);
        });
        break;
      }

      case 'burj_khalifa': {
        let y = 0;
        for (let i = 0; i < 7; i++) {
          const r = 0.24 * Math.pow(0.74, i);
          const h = 0.30;
          const tier = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.82, r, h, 6), M.silverSteel);
          tier.position.y = y + h * 0.5;
          g.add(tier);
          y += h * 0.88;
        }
        const needle = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.03, 0.55, 8), M.goldGlow);
        needle.position.y = y + 0.25;
        g.add(needle);
        break;
      }

      case 'giza_pyramids': {
        [[-0.28, -0.18, 0.48], [0.12, 0.08, 0.68], [0.38, -0.22, 0.34]].forEach(([px, pz, s]) => {
          const pyr = new THREE.Mesh(new THREE.ConeGeometry(s * 0.72, s * 1.15, 4), M.sandstone);
          pyr.rotation.y = Math.PI / 4;
          pyr.position.set(px, s * 0.57, pz);
          g.add(pyr);
        });
        break;
      }

      case 'golden_gate': {
        [-0.34, 0.34].forEach((tx) => {
          const tower = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.05, 0.16), M.tokyoRed);
          tower.position.set(tx, 0.525, 0);
          g.add(tower);
        });
        const deck = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.05, 0.18), M.tokyoRed);
        deck.position.y = 0.36;
        const cableCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.54, 0.42, 0),
          new THREE.Vector3(-0.34, 1.02, 0),
          new THREE.Vector3(0, 0.46, 0),
          new THREE.Vector3(0.34, 1.02, 0),
          new THREE.Vector3(0.54, 0.42, 0)
        ]);
        const cable = new THREE.Mesh(new THREE.TubeGeometry(cableCurve, 24, 0.018, 6, false), M.goldGlow);
        g.add(deck, cable);
        break;
      }

      case 'chichen_itza': {
        for (let i = 0; i < 6; i++) {
          const w = 0.76 - i * 0.10;
          const step = new THREE.Mesh(new THREE.BoxGeometry(w, 0.11, w), M.limestone);
          step.position.y = i * 0.11 + 0.055;
          g.add(step);
        }
        const temple = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.22), M.goldGlow);
        temple.position.y = 0.74;
        g.add(temple);
        break;
      }

      case 'ocean_beacon': {
        // Luminous Pearl-Sapphire Ocean Sanctuary Beacon + Mini Breaching Dolphin Arc
        const pearl = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 1), M.sapphireGlass);
        pearl.position.y = 0.36;
        const halo = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.02, 8, 28), M.copperPatina);
        halo.rotation.x = Math.PI / 2;
        halo.position.y = 0.12;
        g.add(pearl, halo);
        break;
      }

      default: {
        // Sky Tower / CN Tower / Aloha / Cape Lighthouse
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.11, 1.15, 14), M.marbleWhite);
        shaft.position.y = 0.575;
        const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.13, 0.16, 18), M.goldGlow);
        pod.position.y = 1.02;
        const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.03, 0.48, 8), M.goldGlow);
        mast.position.y = 1.38;
        g.add(shaft, pod, mast);
        break;
      }
    }
    return g;
  }

  update(dt, elapsed, activeWaypointId, sleighPos) {
    for (const [id, anchor] of this.anchors.entries()) {
      const d = anchor.position.distanceTo(sleighPos);
      const isActive = id === activeWaypointId || d < 3.2;
      const targetScale = isActive ? anchor.userData.baseScale * 1.58 : anchor.userData.baseScale;
      anchor.userData.currentScale += (targetScale - anchor.userData.currentScale) * Math.min(1, dt * 4.2);
      anchor.userData.model.scale.setScalar(anchor.userData.currentScale);

      // Pulse base ring gently
      const pulse = isActive ? (1.15 + Math.sin(elapsed * 5.0) * 0.22) : (0.95 + Math.sin(elapsed * 2.0) * 0.08);
      anchor.userData.baseRing.scale.setScalar(pulse);
    }
  }
}
