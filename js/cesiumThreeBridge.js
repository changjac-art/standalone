// PAX TERRA · Generation-2 CesiumJS Infinite-Zoom Sub-Meter Satellite Globe + Floating-Origin ECEF Three.js Bridge
// Enables zooming seamlessly from 28,000 km Outer Space down to 120m Street & Plaza Level with 95-Score PBR 3D Architecture!

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { ArchitecturalMasterpieces3D } from './architecturalEngine3d.js?v=oscar11';
import { NeuralVoiceEngine } from './routeData.js?v=oscar11';

function computeLocalBasisECEF(Cesium, lon, lat, height = 0) {
  const origin = Cesium.Cartesian3.fromDegrees(lon, lat, height);
  const enu = Cesium.Transforms.eastNorthUpToFixedFrame(origin);
  // Column 0 = East, Column 1 = North, Column 2 = Up
  const east = new THREE.Vector3(enu[0], enu[1], enu[2]).normalize();
  const north = new THREE.Vector3(enu[4], enu[5], enu[6]).normalize();
  const up = new THREE.Vector3(enu[8], enu[9], enu[10]).normalize();
  const south = north.clone().negate(); // Right-handed Three.js basis: +X=East, +Y=Up, +Z=South
  const rotMatrix = new THREE.Matrix4().makeBasis(east, up, south);
  const quat = new THREE.Quaternion().setFromRotationMatrix(rotMatrix);
  return { origin, east, north, up, south, quat };
}

function createRoundSparkTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0.0, 'rgba(255,255,255,1)');
  g.addColorStop(0.3, 'rgba(255,245,195,0.92)');
  g.addColorStop(0.7, 'rgba(255,190,110,0.35)');
  g.addColorStop(1.0, 'rgba(255,160,80,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

// Cute 2D/3D Marine Firework Shapes (Dolphin, Whale, Jellyfish, Seahorse) in local meter sky space!
function sampleMarinePoints(kind, count = 190) {
  const pts = [];
  if (kind === 'dolphin') {
    for (let i = 0; i < count; i++) {
      const t = (i / count) * Math.PI * 2;
      let x = Math.cos(t) * 0.95;
      let y = Math.sin(t) * 0.34 + Math.cos(x * 1.4) * 0.28;
      if (t > 1.2 && t < 1.8) y += 0.32 * Math.sin(((t - 1.2) / 0.6) * Math.PI);
      if (t > 2.75 && t < 3.55) { x -= 0.25; y += Math.sin((t - 3.14) * 7.0) * 0.26; }
      pts.push([x, y]);
    }
  } else if (kind === 'whale') {
    for (let i = 0; i < count; i++) {
      const u = i / count;
      if (u < 0.78) {
        const t = (u / 0.78) * Math.PI * 2;
        let x = Math.cos(t) * 1.05;
        let y = Math.sin(t) * 0.44 + (t < Math.PI ? 0.14 : -0.05);
        if (t > 2.6 && t < 3.65) { x -= 0.30; y += Math.sin((t - 3.14) * 6.0) * 0.28; }
        pts.push([x, y]);
      } else {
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
        const a = (u / 0.52) * Math.PI;
        pts.push([Math.cos(a) * 0.78, Math.sin(a) * 0.62 + 0.12]);
      } else {
        const rem = (u - 0.52) / 0.48;
        const tent = Math.floor(rem * 5);
        const ty = (rem * 5) % 1;
        pts.push([(tent - 2) * 0.28 + Math.sin(ty * 8.0 + tent) * 0.10, 0.10 - ty * 0.95]);
      }
    }
  } else {
    for (let i = 0; i < count; i++) {
      const s = i / count;
      if (s < 0.45) {
        const k = s / 0.45;
        const side = i % 2 === 0 ? 1 : -1;
        const width = 0.18 * Math.sin(k * Math.PI) + 0.05;
        pts.push([Math.sin(k * Math.PI * 1.6) * 0.24 + side * width, 0.75 - k * 1.15]);
      } else if (s < 0.78) {
        const k = (s - 0.45) / 0.33;
        const ang = k * Math.PI * 2.4;
        const r = 0.24 * (1 - k * 0.72);
        pts.push([0.08 + Math.cos(ang) * r, -0.58 + Math.sin(ang) * r]);
      } else {
        const k = (s - 0.78) / 0.22;
        pts.push([0.05 + k * 0.38, 0.78 - Math.sin(k * Math.PI) * 0.08]);
      }
    }
  }
  return pts;
}

export class CesiumThreeWorldEngine {
  constructor(cesiumContainerId, threeContainerId, waypoints, onWaypointClick, onFireworkDetonate, options = {}) {
    this.Cesium = window.Cesium;
    if (!this.Cesium) {
      throw new Error('Cesium library unavailable');
    }
    this.allowDualWebGL = options.allowDualWebGL !== false;
    this.forceFailGlobe = Boolean(options.failGlobe);
    this.forceFailOverlay = Boolean(options.failOverlay);
    this.waypoints = waypoints;
    this.onWaypointClick = onWaypointClick;
    this.onFireworkDetonate = onFireworkDetonate || (() => {});

    this.isDayMode = false;
    this.reduceMotion = false;
    this.activeStationIdx = 0;
    this.auroraIntensity = 0.85;
    this.meteorRate = 0.85;
    this.sleighMixers = [];
    this.fallbackLegs = [];
    this.risingRockets = [];
    this.fireworkBursts = [];
    this.thrownGifts = [];
    this.giftSpawnAccum = 0;
    this.meteors = [];
    this.landmarkNodes = [];
    this.reindeerSlots = [];
    this.firstFrameRendered = false;
    this.onFirstFrameOnce = null;
    this._flightInProgress = false;
    this._pendingSnapTarget = null;
    this.sparkTex = createRoundSparkTexture();

    // Independent Layer Startup ("地球、疊圖、海洋各自處理失敗"):
    // 1. Try Overlay first ONLY if not forced to fail; catch cleanly so Cesium Globe can still survive standalone!
    this.overlayAvailable = false;
    this.overlayError = null;
    if (!this.forceFailOverlay) {
      try {
        this._initThreeFloatingOriginOverlay(threeContainerId);
        this.overlayAvailable = true;
      } catch (ovErr) {
        this.overlayError = String(ovErr?.message || ovErr);
        const tDiv = document.getElementById(threeContainerId);
        if (tDiv) { tDiv.innerHTML = ''; tDiv.style.pointerEvents = 'none'; }
      }
    } else {
      this.overlayError = 'Simulated overlay failure (failoverlay=1)';
      const tDiv = document.getElementById(threeContainerId);
      if (tDiv) { tDiv.innerHTML = ''; tDiv.style.pointerEvents = 'none'; }
    }

    // 2. Initialize Cesium Globe (or Single-Context 3D NASA Earth if Cesium fails while Overlay succeeded!)
    this._initCesiumGlobe(cesiumContainerId, threeContainerId);

    // 3. Build 3D Overlay Assets ONLY when Overlay Layer succeeded!
    if (this.overlayAvailable) {
      this._buildAll95ScoreLandmarks();
      this._buildFestiveSleighAndReindeer();
      this._buildArcticAuroraECEF();
    }
    this._buildRouteSplineGeo();
    this._registerWebGLCleanupOnUnload();

    // Start in Majestic Outer-Space Full-Globe View with sky headroom above Rovaniemi (lat=36°N)!
    this.flyToOuterSpaceFullEarth(42.0, 36.0, 0.0);
  }

  cancelActiveFlight() {
    this.expressFlight = null;
    this._flightInProgress = false;
    try {
      if (this.viewer?.camera?.cancelFlight) {
        this.viewer.camera.cancelFlight();
      }
    } catch (e) {}
  }

  skipActiveFlight() {
    this.expressFlight = null;
    this._flightInProgress = false;
    try {
      if (this.viewer?.camera?.cancelFlight) {
        this.viewer.camera.cancelFlight();
      }
    } catch (e) {}
    if (this._pendingSnapTarget) {
      const snap = this._pendingSnapTarget;
      this._pendingSnapTarget = null;
      if (snap.kind === 'space') {
        this.flyToOuterSpaceFullEarth(snap.lon, snap.lat, 0.0);
      } else {
        this.flyToLocation(snap.lon, snap.lat, snap.range, snap.pitch, snap.heading, 0.0, snap.targetHeight);
      }
    }
  }

  isFlightActive() {
    return Boolean(this._flightInProgress || this.expressFlight);
  }

  setReduceMotion(val) {
    this.reduceMotion = Boolean(val);
    if (this.reduceMotion) this.skipActiveFlight();
  }

  requestNextFrameCallback(cb) {
    this.onFirstFrameOnce = cb;
  }

  setActiveStationIndex(idx) {
    this.activeStationIdx = Math.max(0, idx | 0);
    if (this.viewer?.entities && !this.isFallbackGlobe) {
      const Cesium = this.Cesium;
      const curIdx = Math.min(this.waypoints.length - 2, this.activeStationIdx);
      const nextIdx = (curIdx + 1) % (this.waypoints.length - 1);
      const a = this.waypoints[curIdx];
      const b = this.waypoints[nextIdx];
      if (a && b) {
        if (this.activeLegEntity) this.viewer.entities.remove(this.activeLegEntity);
        this.activeLegEntity = this.viewer.entities.add({
          polyline: {
            positions: Cesium.Cartesian3.fromDegreesArrayHeights([a.lon, a.lat, 24000, b.lon, b.lat, 24000]),
            width: 8,
            arcType: Cesium.ArcType.GEODESIC,
            material: new Cesium.PolylineGlowMaterialProperty({
              glowPower: 0.35,
              color: Cesium.Color.fromCssColorString('#34d399')
            })
          }
        });
      }
      this.waypoints.forEach((wp, wIdx) => {
        if (wp.id === 'rovaniemi_return') return;
        const ent = this.viewer.entities.getById(`wp_${wIdx}`);
        if (ent && ent.point) {
          const isCur = wIdx === curIdx;
          const isNxt = wIdx === nextIdx;
          ent.point.pixelSize = isCur ? 15 : (isNxt ? 12 : (wp.featured ? 10 : 7));
          ent.point.color = Cesium.Color.fromCssColorString(isCur ? '#fde047' : (isNxt ? '#34d399' : (wp.featured ? '#ef4444' : '#cbd5e1')));
        }
      });
    }
  }

  _registerWebGLCleanupOnUnload() {
    const cleanup = () => {
      if (this._cleanedUp) return;
      this._cleanedUp = true;
      try {
        if (this.renderer) {
          this.renderer.dispose();
          if (this.renderer.forceContextLoss) this.renderer.forceContextLoss();
        }
      } catch (e) {}
      try {
        if (this.viewer && !this.isFallbackGlobe && this.viewer.destroy && !this.viewer.isDestroyed()) {
          this.viewer.destroy();
        }
      } catch (e) {}
    };
    window.addEventListener('pagehide', cleanup);
    window.addEventListener('beforeunload', cleanup);
  }

  flyToOuterSpaceFullEarth(lon = 42.0, lat = 36.0, duration = 2.2) {
    const Cesium = this.Cesium;
    this.expressFlight = null;
    const safeLat = Math.min(44, lat);
    const effDur = this.reduceMotion ? 0.0 : duration;
    this._flightInProgress = effDur > 0.05;
    this._pendingSnapTarget = this._flightInProgress ? { kind: 'space', lon, lat: safeLat } : null;
    this.viewer.camera.flyTo({
      destination: Cesium.Cartesian3.fromDegrees(lon, safeLat, 19500000),
      orientation: {
        heading: 0,
        pitch: Cesium.Math.toRadians(-90),
        roll: 0
      },
      duration: effDur,
      complete: () => { this._flightInProgress = false; this._pendingSnapTarget = null; },
      cancel: () => { this._flightInProgress = false; }
    });
  }

  // Instant GPS Santa Express: Launches Santa & 4 Reindeer IMMEDIATELY from Rovaniemi, Finland to User's GPS Location!
  startExpressFlightFromFinlandToUser(targetLon, targetLat, flagCode = 'tw', onBellTick = null, onArrived = null) {
    const Cesium = this.Cesium;
    const startLon = 25.8473;
    const startLat = 66.5436;

    // Remove previous express arc if any
    if (this.expressArcEntity && this.viewer?.entities) {
      this.viewer.entities.remove(this.expressArcEntity);
    }

    const startVec = Cesium.Cartesian3.fromDegrees(startLon, startLat, 0);
    const endVec = Cesium.Cartesian3.fromDegrees(targetLon, targetLat, 0);
    const vA = new THREE.Vector3(startVec.x, startVec.y, startVec.z).normalize();
    const vB = new THREE.Vector3(endVec.x, endVec.y, endVec.z).normalize();

    const arcDegrees = [];
    for (let i = 0; i <= 48; i++) {
      const t = i / 48;
      const v = new THREE.Vector3().lerpVectors(vA, vB, t).normalize();
      const archH = Math.sin(t * Math.PI) * 650000 + 450;
      const c = Cesium.Cartographic.fromCartesian(new Cesium.Cartesian3(v.x * 6378137, v.y * 6378137, v.z * 6356752));
      arcDegrees.push(Cesium.Math.toDegrees(c.longitude), Cesium.Math.toDegrees(c.latitude), archH);
    }

    if (this.viewer?.entities) {
      this.expressArcEntity = this.viewer.entities.add({
        polyline: {
          positions: Cesium.Cartesian3.fromDegreesArrayHeights(arcDegrees),
          width: 7,
          material: new Cesium.PolylineGlowMaterialProperty({
            glowPower: 0.35,
            color: Cesium.Color.fromCssColorString('#ff4d4d')
          })
        }
      });
    }

    // Place a personal 3D Illuminated Christmas Plaza & Waving Flag right at the User's Exact GPS Coordinates!
    if (this.overlayAvailable && this.archBuilder) {
      if (this.userGpsNode) {
        this.scene.remove(this.userGpsNode.holder);
        const oldIdx = this.landmarkNodes.indexOf(this.userGpsNode);
        if (oldIdx >= 0) this.landmarkNodes.splice(oldIdx, 1);
      }
      const gpsBasis = computeLocalBasisECEF(Cesium, targetLon, targetLat, 0);
      const gpsHolder = new THREE.Group();
      gpsHolder.quaternion.copy(gpsBasis.quat);
      const gpsPlazaModel = new THREE.Group();
      const gpsLandmarkKey = (flagCode === 'tw') ? 'taipei101' : 'rovaniemi_village';
      this.archBuilder.add4KPhotoreal25DLandmark(gpsPlazaModel, gpsLandmarkKey);
      this.archBuilder.addChristmasVillagePlaza(gpsPlazaModel, 0, 52);
      this.archBuilder.addWaving3DNationalFlag(gpsPlazaModel, flagCode || 'tw', 42, 12, 72);
      gpsHolder.add(gpsPlazaModel);
      this.scene.add(gpsHolder);
      this.userGpsNode = {
        originECEF: gpsBasis.origin,
        east: gpsBasis.east,
        south: gpsBasis.south,
        up: gpsBasis.up,
        holder: gpsHolder,
        model: gpsPlazaModel
      };
      this.landmarkNodes.push(this.userGpsNode);
    }

    if (this.reduceMotion) {
      this.flyToLocation(targetLon, targetLat, 920, -24, -16, 0.0);
      if (onArrived) onArrived();
      return;
    }

    this.expressFlight = {
      vA,
      vB,
      targetLon,
      targetLat,
      elapsed: 0,
      duration: 6.2,
      lastBellStep: -1,
      onBellTick,
      onArrived
    };
  }

  _initCesiumGlobe(containerId, threeContainerId) {
    const Cesium = this.Cesium;
    Cesium.Ion.defaultAccessToken = '';
    this.isFallbackGlobe = false;
    this.cesiumAvailable = false;

    if (this.forceFailGlobe) {
      if (this.overlayAvailable) {
        this._initSingleContextFallbackGlobe(containerId, threeContainerId);
        return;
      }
      throw new Error('Both Globe and 3D Overlay failed (failglobe=1)');
    }

    // If Three.js already consumed the only permitted WebGL context, jump straight to Single-WebGL-Context 3D NASA Earth!
    if (this.overlayAvailable && (!this.allowDualWebGL || this._forceSingleWebGL)) {
      this._initSingleContextFallbackGlobe(containerId, threeContainerId);
      return;
    }

    try {
      const esriSatellite = new Cesium.UrlTemplateImageryProvider({
        url: 'https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        maximumLevel: 19,
        credit: 'Esri World Imagery'
      });

      this.viewer = new Cesium.Viewer(containerId, {
        baseLayer: new Cesium.ImageryLayer(esriSatellite),
        terrainProvider: new Cesium.EllipsoidTerrainProvider(),
        skyAtmosphere: new Cesium.SkyAtmosphere(),
        showRenderLoopErrors: false,
        contextOptions: {
          webgl: {
            alpha: false,
            depth: true,
            stencil: false,
            antialias: false,
            powerPreference: 'default',
            failIfMajorPerformanceCaveat: false
          }
        },
        animation: false,
        timeline: false,
        baseLayerPicker: false,
        geocoder: false,
        homeButton: false,
        sceneModePicker: false,
        navigationHelpButton: false,
        fullscreenButton: false,
        infoBox: false,
        selectionIndicator: false,
        shouldAnimate: true,
        requestRenderMode: false,
        creditContainer: document.createElement('div')
      });
      this.viewer.resolutionScale = Math.min(window.devicePixelRatio || 1, 1.25);

      const scene = this.viewer.scene;
      if ('msaaSamples' in scene) scene.msaaSamples = 1;
      scene.globe.enableLighting = false;
      scene.globe.showGroundAtmosphere = true;
      scene.highDynamicRange = false;
      scene.screenSpaceCameraController.minimumZoomDistance = 95;
      scene.screenSpaceCameraController.maximumZoomDistance = 32000000;

      const placesOverlay = new Cesium.UrlTemplateImageryProvider({
        url: 'https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
        maximumLevel: 19
      });
      this.labelsLayer = this.viewer.imageryLayers.addImageryProvider(placesOverlay);
      this.labelsLayer.alpha = 0.68;

      const nightViirs = new Cesium.UrlTemplateImageryProvider({
        url: 'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/VIIRS_CityLights_2012/default/GoogleMapsCompatible_Level8/{z}/{y}/{x}.jpg',
        maximumLevel: 8
      });
      this.nightLightsLayer = this.viewer.imageryLayers.addImageryProvider(nightViirs);
      this.nightLightsLayer.alpha = 0.52;
      this.nightLightsLayer.brightness = 1.65;
      this.nightLightsLayer.dayAlpha = 0.52;
      this.nightLightsLayer.nightAlpha = 0.52;

      const routeDegrees = [];
      this.waypoints.forEach((wp) => {
        routeDegrees.push(wp.lon, wp.lat, 18000);
      });
      this.viewer.entities.add({
        polyline: {
          positions: Cesium.Cartesian3.fromDegreesArrayHeights(routeDegrees),
          width: 5,
          arcType: Cesium.ArcType.GEODESIC,
          material: new Cesium.PolylineGlowMaterialProperty({
            glowPower: 0.28,
            color: Cesium.Color.fromCssColorString('#fde047').withAlpha(0.88)
          })
        }
      });

      this.waypoints.forEach((wp, idx) => {
        if (wp.id === 'rovaniemi_return') return;
        const badge = wp.type === 'cathedral' ? '⛪' : (wp.type === 'ocean' ? '🐋' : (wp.featured ? '🎄🇹🇼' : '🎅'));
        this.viewer.entities.add({
          id: `wp_${idx}`,
          position: Cesium.Cartesian3.fromDegrees(wp.lon, wp.lat, 260),
          point: {
            pixelSize: wp.featured ? 12 : 9,
            color: Cesium.Color.fromCssColorString(wp.featured ? '#ef4444' : '#fde047'),
            outlineColor: Cesium.Color.WHITE,
            outlineWidth: 2,
            scaleByDistance: new Cesium.NearFarScalar(1500, 1.3, 22000000, 0.75)
          },
          label: {
            text: `${badge} ${wp.nameEn.split('(')[0].trim()}`,
            font: '600 13px "Plus Jakarta Sans", sans-serif',
            fillColor: Cesium.Color.fromCssColorString('#fffbeb'),
            outlineColor: Cesium.Color.fromCssColorString('#450a0a'),
            outlineWidth: 3,
            style: Cesium.LabelStyle.FILL_AND_OUTLINE,
            verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
            pixelOffset: new Cesium.Cartesian2(0, -14),
            translucencyByDistance: new Cesium.NearFarScalar(800, 1.0, 16000000, 0.45),
            distanceDisplayCondition: new Cesium.DistanceDisplayCondition(250, 18000000)
          }
        });
      });

      // Native Cesium Sleigh Beacon (always visible if 3D Overlay is degraded/disabled so Sleigh remains trackable!)
      this.cesiumSleighEntity = this.viewer.entities.add({
        id: 'cesium_sleigh_beacon',
        position: Cesium.Cartesian3.fromDegrees(25.8473, 66.5436, 400),
        show: !this.overlayAvailable,
        point: {
          pixelSize: 16,
          color: Cesium.Color.fromCssColorString('#ef4444'),
          outlineColor: Cesium.Color.fromCssColorString('#fde047'),
          outlineWidth: 3
        },
        label: {
          text: '🦌🎅 Santa & Bear Sleigh',
          font: '700 13px "Plus Jakarta Sans", sans-serif',
          fillColor: Cesium.Color.fromCssColorString('#fef08a'),
          outlineColor: Cesium.Color.BLACK,
          outlineWidth: 3,
          style: Cesium.LabelStyle.FILL_AND_OUTLINE,
          verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
          pixelOffset: new Cesium.Cartesian2(0, -16)
        }
      });

      const handler = new Cesium.ScreenSpaceEventHandler(scene.canvas);
      handler.setInputAction((movement) => {
        const picked = scene.pick(movement.position);
        if (Cesium.defined(picked) && picked.id && typeof picked.id.id === 'string' && picked.id.id.startsWith('wp_')) {
          const idx = Number(picked.id.id.replace('wp_', ''));
          if (this.onWaypointClick) this.onWaypointClick(idx);
        }
      }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

      this.cesiumAvailable = true;
    } catch (cesiumErr) {
      const cDiv = document.getElementById(containerId);
      if (cDiv) cDiv.innerHTML = '';
      if (this.overlayAvailable) {
        this._initSingleContextFallbackGlobe(containerId, threeContainerId);
      } else {
        throw cesiumErr;
      }
    }
  }

  _initSingleContextFallbackGlobe(containerId, threeContainerId) {
    const Cesium = this.Cesium;
    this.isFallbackGlobe = true;
    const cDiv = document.getElementById(containerId);
    if (cDiv) cDiv.innerHTML = ''; // Remove any red CesiumWidget error dialog!
    const tDiv = document.getElementById(threeContainerId);
    if (tDiv) tDiv.style.pointerEvents = 'auto';

    // Upgrade earthOccluder into a Visible High-Res NASA Blue Marble + Night Lights 3D Earth Sphere!
    const texLoader = new THREE.TextureLoader();
    const dayTex = texLoader.load('https://unpkg.com/three-globe@2.31.0/example/img/earth-blue-marble.jpg');
    dayTex.colorSpace = THREE.SRGBColorSpace;
    this.earthOccluder.material = new THREE.MeshStandardMaterial({
      map: dayTex,
      roughness: 0.75,
      metalness: 0.08
    });
    this.earthOccluder.scale.set(6378137, 6378137, 6356752);
    // Align Three.js SphereGeometry UV meridian with ECEF (+X = 0°E, +Y = 90°E, +Z = North Pole)!
    this.earthOccluder.rotation.set(Math.PI / 2, 0, 0);

    const fbCam = {
      lon: 115.0,
      lat: 24.0,
      alt: 19500000,
      targetLon: 115.0,
      targetLat: 24.0,
      targetAlt: 19500000,
      positionWC: Cesium.Cartesian3.fromDegrees(115.0, 24.0, 19500000),
      directionWC: new Cesium.Cartesian3(0, 0, -1),
      upWC: new Cesium.Cartesian3(0, 0, 1),
      positionCartographic: { latitude: Cesium.Math.toRadians(24.0), longitude: Cesium.Math.toRadians(115.0), height: 19500000 },
      frustum: { fovy: Cesium.Math.toRadians(55) },
      flyTo: ({ destination }) => {
        const c = Cesium.Cartographic.fromCartesian(destination);
        fbCam.targetLon = Cesium.Math.toDegrees(c.longitude);
        fbCam.targetLat = Cesium.Math.toDegrees(c.latitude);
        fbCam.targetAlt = Math.max(250, c.height);
      },
      flyToBoundingSphere: (bs, opts) => {
        const c = Cesium.Cartographic.fromCartesian(bs.center);
        fbCam.targetLon = Cesium.Math.toDegrees(c.longitude);
        fbCam.targetLat = Cesium.Math.toDegrees(c.latitude);
        fbCam.targetAlt = Math.max(250, opts?.offset?.range || 1200);
      },
      setView: ({ destination, orientation }) => {
        fbCam.positionWC = Cesium.Cartesian3.clone(destination);
        const c = Cesium.Cartographic.fromCartesian(destination);
        fbCam.lon = fbCam.targetLon = Cesium.Math.toDegrees(c.longitude);
        fbCam.lat = fbCam.targetLat = Cesium.Math.toDegrees(c.latitude);
        fbCam.alt = fbCam.targetAlt = Math.max(200, c.height);
        if (orientation?.direction) fbCam.directionWC = Cesium.Cartesian3.clone(orientation.direction);
        if (orientation?.up) fbCam.upWC = Cesium.Cartesian3.clone(orientation.up);
      }
    };
    this._fbCam = fbCam;

    // Interactive mouse drag & wheel zoom on single-context fallback globe!
    const dom = this.renderer.domElement;
    let dragging = false, lx = 0, ly = 0;
    dom.addEventListener('pointerdown', (e) => { dragging = true; lx = e.clientX; ly = e.clientY; });
    window.addEventListener('pointerup', () => { dragging = false; });
    window.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const scale = Math.min(0.25, Math.max(0.002, fbCam.alt / 40000000));
      fbCam.targetLon -= (e.clientX - lx) * scale;
      fbCam.targetLat = THREE.MathUtils.clamp(fbCam.targetLat + (e.clientY - ly) * scale, -82, 82);
      lx = e.clientX; ly = e.clientY;
    });
    dom.addEventListener('wheel', (e) => {
      e.preventDefault();
      fbCam.targetAlt = THREE.MathUtils.clamp(fbCam.targetAlt * (e.deltaY > 0 ? 1.18 : 0.84), 220, 28000000);
    }, { passive: false });

    this.viewer = {
      useDefaultRenderLoop: true,
      camera: fbCam,
      scene: { skyAtmosphere: { brightnessShift: 0 } },
      entities: null,
      isDestroyed: () => false,
      destroy: () => {}
    };
  }

  _initThreeFloatingOriginOverlay(threeContainerId) {
    const container = document.getElementById(threeContainerId);
    if (container) container.innerHTML = '';

    // Progressive 3-Tier WebGLRenderer Creation so GPUs without EXT_frag_depth / MSAA / alpha still succeed!
    const tiers = [
      { alpha: true, antialias: true, logarithmicDepthBuffer: true, powerPreference: 'default', failIfMajorPerformanceCaveat: false },
      { alpha: true, antialias: false, logarithmicDepthBuffer: false, powerPreference: 'default', failIfMajorPerformanceCaveat: false },
      { alpha: false, antialias: false, logarithmicDepthBuffer: false, powerPreference: 'default', failIfMajorPerformanceCaveat: false }
    ];
    let createdRenderer = null;
    let lastErr = null;
    for (let ti = 0; ti < tiers.length; ti++) {
      try {
        createdRenderer = new THREE.WebGLRenderer(tiers[ti]);
        if (ti === 2) this._forceSingleWebGL = true;
        break;
      } catch (err) {
        lastErr = err;
      }
    }
    if (!createdRenderer) {
      throw lastErr || new Error('WebGLRenderer creation failed across all tiers');
    }
    this.renderer = createdRenderer;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 1.5, 65000000);

    this.ambientLight = new THREE.AmbientLight(0xfff5e6, 1.12);
    this.scene.add(this.ambientLight);

    this.hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0xfde68a, 1.15);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfffbeb, 2.45);
    this.sunLight.position.set(1, 1.2, 0.8).normalize().multiplyScalar(100000);
    this.scene.add(this.sunLight);

    // Depth-only WGS84 Ellipsoid Occluder so landmarks behind Earth's horizon are cleanly hidden!
    const occGeo = new THREE.SphereGeometry(1, 96, 96);
    const occMat = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: true });
    this.earthOccluder = new THREE.Mesh(occGeo, occMat);
    this.earthOccluder.scale.set(6375500, 6375500, 6354000);
    this.earthOccluder.renderOrder = -10;
    this.scene.add(this.earthOccluder);

    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });
  }

  _setupPhotorealHDREnvironment() {
    // Procedural HDR Twilight Sky + Emerald Aurora + Warm Christmas Plaza Bounce PMREM Environment Map
    // Gives glass curtain walls, 24K gold spires, marble domes, clearcoat sleigh lacquer & ornaments true raytraced-like reflections!
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    pmrem.compileEquirectangularShader();
    const envScene = new THREE.Scene();

    const envCanvas = document.createElement('canvas');
    envCanvas.width = 512;
    envCanvas.height = 256;
    const ctx = envCanvas.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0.0, '#0f294a');   // Deep twilight sapphire zenith
    grad.addColorStop(0.28, '#1e5b70');  // Aurora teal upper sky
    grad.addColorStop(0.48, '#fde68a');  // Radiant golden horizon reflection!
    grad.addColorStop(0.54, '#f59e0b');  // Warm sunset/plaza lantern bounce
    grad.addColorStop(0.78, '#451a03');  // Rich mahogany ground warmth
    grad.addColorStop(1.0, '#0f172a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);

    // Bright specular sun/starlight Studio HDR softbox highlights for crisp metallic & clearcoat glints!
    [
      [120, 68, 28, '#ffffff'],
      [360, 82, 22, '#fef08a'],
      [240, 122, 34, '#ffedd5']
    ].forEach(([hx, hy, hr, col]) => {
      const rg = ctx.createRadialGradient(hx, hy, 2, hx, hy, hr);
      rg.addColorStop(0, col);
      rg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = rg;
      ctx.beginPath(); ctx.arc(hx, hy, hr, 0, Math.PI * 2); ctx.fill();
    });

    const envTex = new THREE.CanvasTexture(envCanvas);
    envTex.mapping = THREE.EquirectangularReflectionMapping;
    envTex.colorSpace = THREE.SRGBColorSpace;
    const skySphere = new THREE.Mesh(
      new THREE.SphereGeometry(50, 32, 16),
      new THREE.MeshBasicMaterial({ map: envTex, side: THREE.BackSide })
    );
    envScene.add(skySphere);
    this.scene.environment = pmrem.fromScene(envScene).texture;
    pmrem.dispose();
  }

  _buildAll95ScoreLandmarks() {
    this.archBuilder = new ArchitecturalMasterpieces3D();
    this.landmarkNodes = [];

    this.waypoints.forEach((wp, idx) => {
      if (wp.id === 'rovaniemi_return') return;
      const basis = computeLocalBasisECEF(this.Cesium, wp.lon, wp.lat, 0);
      const holder = new THREE.Group();
      holder.quaternion.copy(basis.quat);

      const flagCode = NeuralVoiceEngine.getFlagCode(wp);
      const model = this.archBuilder.createMasterpiece(wp.landmarkId, flagCode);
      holder.add(model);
      this.scene.add(holder);

      this.landmarkNodes.push({
        idx,
        wp,
        originECEF: basis.origin,
        up: basis.up,
        east: basis.east,
        south: basis.south,
        holder,
        model,
        proceduralCity: model.userData.proceduralCity || null
      });
    });
  }

  _buildFestiveSleighAndReindeer() {
    this.sleighHolder = new THREE.Group();
    this.sleighInner = new THREE.Group();
    this.sleighHolder.add(this.sleighInner);
    this.scene.add(this.sleighHolder);

    // 1. High-Res Carved Rosewood-Crimson & 24K Gold Baroque Filigree Sleigh Albedo + Relief Bump Map!
    const woodCanvas = document.createElement('canvas');
    const woodBump = document.createElement('canvas');
    woodCanvas.width = woodCanvas.height = woodBump.width = woodBump.height = 512;
    const wctx = woodCanvas.getContext('2d');
    const wbtx = woodBump.getContext('2d');
    const wGrad = wctx.createLinearGradient(0, 0, 512, 512);
    wGrad.addColorStop(0, '#6b1414');
    wGrad.addColorStop(0.5, '#991b1b');
    wGrad.addColorStop(1, '#4a0d0d');
    wctx.fillStyle = wGrad;
    wctx.fillRect(0, 0, 512, 512);
    wbtx.fillStyle = '#707070';
    wbtx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 90; i++) {
      wctx.strokeStyle = 'rgba(30, 5, 5, 0.35)';
      wbtx.strokeStyle = '#404040';
      wctx.lineWidth = wbtx.lineWidth = 1.5 + (i % 3);
      const y = (i / 90) * 512;
      wctx.beginPath(); wctx.moveTo(0, y); wctx.bezierCurveTo(170, y + 10, 340, y - 10, 512, y); wctx.stroke();
      wbtx.beginPath(); wbtx.moveTo(0, y); wbtx.bezierCurveTo(170, y + 10, 340, y - 10, 512, y); wbtx.stroke();
    }
    // Raised 24K Gold Baroque Scrollwork Border & Medallion
    wctx.strokeStyle = '#fbbf24';
    wbtx.strokeStyle = '#ffffff';
    wctx.lineWidth = wbtx.lineWidth = 10;
    wctx.strokeRect(14, 14, 484, 484);
    wbtx.strokeRect(14, 14, 484, 484);
    const sleighWoodTex = new THREE.CanvasTexture(woodCanvas);
    sleighWoodTex.colorSpace = THREE.SRGBColorSpace;
    const sleighWoodBump = new THREE.CanvasTexture(woodBump);

    // 2. Warm Golden-Chestnut Nordic Reindeer Coat Albedo + Fur Strand Bump Map (100% Rich Warm Chestnut-Brown — NEVER Black!)
    const furCanvas = document.createElement('canvas');
    const furBumpCanvas = document.createElement('canvas');
    furCanvas.width = furCanvas.height = furBumpCanvas.width = furBumpCanvas.height = 512;
    const fctx = furCanvas.getContext('2d');
    const fbtx = furBumpCanvas.getContext('2d');
    const fGrad = fctx.createLinearGradient(0, 0, 0, 512);
    fGrad.addColorStop(0.0, '#9a5220');   // Warm rich cinnamon-chestnut back
    fGrad.addColorStop(0.55, '#cf884c');  // Golden-tan flank fur
    fGrad.addColorStop(1.0, '#fbf3e6');   // Creamy-white Lapland belly & neck fur!
    fctx.fillStyle = fGrad;
    fctx.fillRect(0, 0, 512, 512);
    fbtx.fillStyle = '#707070';
    fbtx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 5500; i++) {
      const fx = Math.random() * 512;
      const fy = Math.random() * 512;
      fctx.strokeStyle = i % 3 === 0 ? 'rgba(255,245,230,0.42)' : 'rgba(135,72,28,0.38)';
      fbtx.strokeStyle = i % 2 === 0 ? '#e0e0e0' : '#303030';
      fctx.lineWidth = fbtx.lineWidth = 1.5;
      fctx.beginPath(); fctx.moveTo(fx, fy); fctx.lineTo(fx + 5, fy + (Math.random() - 0.5) * 3); fctx.stroke();
      fbtx.beginPath(); fbtx.moveTo(fx, fy); fbtx.lineTo(fx + 5, fy + (Math.random() - 0.5) * 3); fbtx.stroke();
    }
    const reindeerFurTex = new THREE.CanvasTexture(furCanvas);
    reindeerFurTex.colorSpace = THREE.SRGBColorSpace;
    const reindeerFurBump = new THREE.CanvasTexture(furBumpCanvas);

    const sleighWoodMat = new THREE.MeshPhysicalMaterial({
      map: sleighWoodTex, bumpMap: sleighWoodBump, bumpScale: 0.38, roughness: 0.14, metalness: 0.18, clearcoat: 1.0, clearcoatRoughness: 0.06, emissive: 0x450a0a, emissiveIntensity: 0.18
    });
    const velvetSuitMat = new THREE.MeshPhysicalMaterial({
      color: 0xb91c1c, roughness: 0.52, sheen: 1.0, sheenRoughness: 0.35, sheenColor: new THREE.Color(0xffcaca), emissive: 0x450a0a, emissiveIntensity: 0.16
    });
    const leatherSeatMat = new THREE.MeshPhysicalMaterial({ color: 0x3b1212, roughness: 0.28, clearcoat: 0.45 });
    const goldMat = new THREE.MeshPhysicalMaterial({
      color: 0xfde047, roughness: 0.12, metalness: 0.94, clearcoat: 0.85, emissive: 0xb45309, emissiveIntensity: 0.32
    });
    const whiteFur = new THREE.MeshPhysicalMaterial({
      color: 0xf8fafc, bumpMap: reindeerFurBump, bumpScale: 0.22, roughness: 0.82, sheen: 0.9, sheenColor: new THREE.Color(0xffffff)
    });
    const pineMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.62 });
    const bootLeather = new THREE.MeshPhysicalMaterial({ color: 0x1c1917, roughness: 0.22, clearcoat: 0.7 });

    const sleigh = new THREE.Group();
    sleigh.position.set(0, 0, -9);

    // Sculpted Curved Swan-Neck Carriage Sleigh Panels + Brass Rim Molding
    const sideShape = new THREE.Shape();
    sideShape.moveTo(-6.6, 1.0);
    sideShape.bezierCurveTo(-8.0, 4.6, -6.6, 7.5, -4.2, 7.8);
    sideShape.lineTo(-1.0, 4.3);
    sideShape.lineTo(3.9, 4.1);
    sideShape.bezierCurveTo(6.2, 4.4, 7.5, 6.6, 5.8, 7.5);
    sideShape.bezierCurveTo(8.4, 6.2, 8.0, 2.5, 5.5, 1.0);
    sideShape.closePath();

    const panelGeo = new THREE.ExtrudeGeometry(sideShape, {
      depth: 0.52, bevelEnabled: true, bevelThickness: 0.18, bevelSize: 0.15, bevelSegments: 5
    });
    [-4.1, 3.6].forEach((xOff) => {
      const p = new THREE.Mesh(panelGeo, sleighWoodMat);
      p.rotation.y = Math.PI / 2;
      p.position.set(xOff, 0.8, 0);
      sleigh.add(p);
    });

    // Wide Two-Seater Sleigh Bench for Santa Claus (Left) & Formosan Black Bear 台灣黑熊 (Right)!
    const floor = new THREE.Mesh(new THREE.BoxGeometry(8.0, 0.7, 10.8), sleighWoodMat);
    floor.position.set(0, 1.9, -0.2);
    const frontHood = new THREE.Mesh(new THREE.CylinderGeometry(3.3, 3.3, 8.0, 18, 1, false, 0, Math.PI * 0.65), sleighWoodMat);
    frontHood.rotation.z = Math.PI / 2;
    frontHood.position.set(0, 4.2, 4.9);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(7.7, 1.4, 4.4), leatherSeatMat);
    seat.position.set(0, 3.1, -2.0);
    const backrest = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 3.1, 7.7, 18, 1, false, -Math.PI * 0.5, Math.PI), leatherSeatMat);
    backrest.rotation.z = Math.PI / 2;
    backrest.position.set(0, 5.2, -3.9);
    sleigh.add(floor, frontHood, seat, backrest);

    // Forged Curled 24K Gold Runners + Structural Struts
    [-3.9, 3.9].forEach((rx) => {
      const rCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(rx, 0.35, -8.5),
        new THREE.Vector3(rx, 0.0, -3.2),
        new THREE.Vector3(rx, 0.0, 4.0),
        new THREE.Vector3(rx, 1.6, 7.5),
        new THREE.Vector3(rx, 4.5, 8.2),
        new THREE.Vector3(rx, 5.1, 6.7)
      ]);
      sleigh.add(new THREE.Mesh(new THREE.TubeGeometry(rCurve, 32, 0.24, 12, false), goldMat));
      [-4.2, 0.0, 3.6].forEach((sz) => {
        const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.9, 8), goldMat);
        strut.position.set(rx, 0.95, sz);
        sleigh.add(strut);
      });
    });

    // Holly Wreath & Red Berries on Curved Front Hood + Brass Sleigh Navigation Compass
    const wreath = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.36, 12, 24), pineMat);
    wreath.position.set(0, 4.8, 7.6);
    const compass = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.62, 0.35, 16), goldMat);
    compass.rotation.x = -0.5;
    compass.position.set(0, 5.85, 4.2);
    sleigh.add(wreath, compass);

    // Woven Burlap & Crimson Velvet Toy Sack + Detailed 3D Peeking Toys (Plush Teddy Bear, Satin Gifts & Candy Canes)!
    const sack = new THREE.Mesh(
      new THREE.SphereGeometry(2.85, 24, 20),
      new THREE.MeshStandardMaterial({ color: 0x7c2d12, bumpMap: reindeerFurBump, bumpScale: 0.3, roughness: 0.82 })
    );
    sack.scale.set(1.12, 0.96, 0.90);
    sack.position.set(0, 5.6, -5.2);
    sleigh.add(sack);

    // Plush 3D Teddy Bear peeking out of Santa's Sack!
    const teddyMat = new THREE.MeshPhysicalMaterial({ color: 0xb45309, roughness: 0.82, sheen: 0.8 });
    const teddy = new THREE.Group();
    teddy.position.set(-1.35, 8.0, -4.8);
    teddy.rotation.y = 0.45;
    const tHead = new THREE.Mesh(new THREE.SphereGeometry(0.68, 14, 12), teddyMat);
    const tSnout = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 10), whiteFur);
    tSnout.position.set(0, -0.08, 0.58);
    [-0.52, 0.52].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 10), teddyMat);
      ear.position.set(ex, 0.55, 0);
      teddy.add(ear);
    });
    teddy.add(tHead, tSnout);
    sleigh.add(teddy);

    // Satin-Wrapped 3D Gift Boxes & Candy Cane peeking out of the Toy Sack!
    [
      [1.25, 7.9, -4.7, 1.45, 0x10b981],
      [0.15, 8.2, -5.6, 1.30, 0x0ea5e9],
      [-0.55, 7.8, -6.1, 1.25, 0xdc2626]
    ].forEach(([gx, gy, gz, gs, gCol]) => {
      const gMat = new THREE.MeshPhysicalMaterial({ color: gCol, roughness: 0.15, clearcoat: 1.0 });
      const box = new THREE.Mesh(new THREE.BoxGeometry(gs, gs, gs), gMat);
      box.position.set(gx, gy, gz);
      const rib = new THREE.Mesh(new THREE.BoxGeometry(gs * 1.04, gs * 1.04, gs * 0.22), goldMat);
      rib.position.copy(box.position);
      sleigh.add(box, rib);
    });
    const caneCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.9, 7.2, -5.2),
      new THREE.Vector3(2.2, 9.2, -5.2),
      new THREE.Vector3(1.7, 9.6, -5.2),
      new THREE.Vector3(1.4, 9.1, -5.2)
    ]);
    sleigh.add(new THREE.Mesh(new THREE.TubeGeometry(caneCurve, 16, 0.16, 8, false), new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.2 })));

    // Brass Carriage Lanterns with Warm Glass Glow
    [-3.55, 3.55].forEach((lx) => {
      const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.38, 1.15, 10), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
      glass.position.set(lx, 7.4, -6.2);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.68, 0.55, 10), goldMat);
      cap.position.set(lx, 8.2, -6.2);
      sleigh.add(glass, cap);
    });
    const sleighGlow = new THREE.PointLight(0xffcf66, 3.8, 75);
    sleighGlow.position.set(0, 8.5, -2);
    sleigh.add(sleighGlow);

    // Lifelike Anatomical 3D Santa Claus Seated on the Left (x = -1.75) + Adorable Formosan Black Bear (台灣黑熊) Seated on the Right (x = +1.75)!
    const santa = new THREE.Group();
    santa.position.set(-1.75, 3.7, -1.3);
    santa.scale.setScalar(0.92);
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xf5b895, roughness: 0.48 });
    const cheekMat = new THREE.MeshStandardMaterial({ color: 0xef7b7b, roughness: 0.52 });

    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(1.65, 1.8, 14, 20), velvetSuitMat);
    torso.position.y = 1.9;
    const coatHem = new THREE.Mesh(new THREE.TorusGeometry(1.68, 0.32, 10, 24), whiteFur);
    coatHem.rotation.x = Math.PI / 2;
    coatHem.position.y = 0.65;
    const collar = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.38, 10, 24), whiteFur);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 3.45;
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(1.70, 1.72, 0.48, 22), bootLeather);
    belt.position.y = 1.55;
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.62, 0.22), goldMat);
    buckle.position.set(0, 1.55, 1.66);

    // Seated Legs & Leather Boots
    [-0.75, 0.75].forEach((lx) => {
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.55, 1.4, 8, 12), velvetSuitMat);
      thigh.rotation.x = Math.PI / 2;
      thigh.position.set(lx, 0.55, 1.1);
      const boot = new THREE.Mesh(new THREE.CapsuleGeometry(0.52, 1.2, 8, 12), bootLeather);
      boot.position.set(lx, -0.25, 1.9);
      santa.add(thigh, boot);
    });

    // Sculpted Head, Nose, Rosy Cheeks, Eyes, Eyebrows, Curled Mustache & Multi-Layer Beard!
    const head = new THREE.Mesh(new THREE.SphereGeometry(1.08, 22, 20), skinMat);
    head.position.set(0, 4.55, 0.25);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), cheekMat);
    nose.position.set(0, 4.50, 1.32);
    [-0.45, 0.45].forEach((cx) => {
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 12), cheekMat);
      cheek.position.set(cx, 4.38, 1.12);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 12), bootLeather);
      eye.position.set(cx * 0.82, 4.68, 1.24);
      const catchlight = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }));
      catchlight.position.set(cx * 0.84, 4.72, 1.34);
      // 24K Gold Wire-Rimmed Santa Spectacles!
      const specRim = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.028, 8, 18), goldMat);
      specRim.position.set(cx * 0.82, 4.66, 1.34);
      const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.28, 6, 8), whiteFur);
      brow.rotation.z = Math.PI / 2 + (cx > 0 ? -0.15 : 0.15);
      brow.position.set(cx * 0.85, 4.88, 1.22);
      const mustache = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.45, 8, 10), whiteFur);
      mustache.rotation.z = Math.PI / 2 + (cx > 0 ? -0.28 : 0.28);
      mustache.position.set(cx * 0.62, 4.26, 1.28);
      santa.add(cheek, eye, catchlight, specRim, brow, mustache);
    });

    const beardUpper = new THREE.Mesh(new THREE.SphereGeometry(1.02, 18, 16), whiteFur);
    beardUpper.scale.set(0.98, 1.15, 0.78);
    beardUpper.position.set(0, 3.85, 0.92);
    const beardLower = new THREE.Mesh(new THREE.ConeGeometry(0.78, 1.45, 16), whiteFur);
    beardLower.rotation.x = Math.PI;
    beardLower.position.set(0, 3.10, 1.05);

    // Drooping Velvet Santa Hat with Shearling Brim & Pom-Pom
    const hatBrim = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.30, 12, 24), whiteFur);
    hatBrim.rotation.x = Math.PI / 2 - 0.18;
    hatBrim.position.set(0, 5.15, 0.18);
    const hatCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 5.2, 0.15),
      new THREE.Vector3(0.15, 6.1, -0.25),
      new THREE.Vector3(0.45, 6.35, -1.05),
      new THREE.Vector3(0.65, 5.75, -1.55)
    ]);
    const hatCone = new THREE.Mesh(new THREE.TubeGeometry(hatCurve, 16, 0.68, 12, false), velvetSuitMat);
    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 12), whiteFur);
    pom.position.set(0.68, 5.70, -1.62);

    // Left Arm Holding Golden Reins + Right Arm Holding Reins / Waving!
    const leftArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.44, 1.75, 8, 12), velvetSuitMat);
    leftArm.rotation.x = Math.PI / 2.3;
    leftArm.position.set(-1.75, 2.75, 1.15);
    const leftMitten = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 10), bootLeather);
    leftMitten.position.set(-1.75, 2.55, 2.15);

    this.santaWaveArm = new THREE.Group();
    this.santaWaveArm.position.set(1.75, 2.95, 0.55);
    const armMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.44, 1.75, 8, 12), velvetSuitMat);
    armMesh.position.set(0.55, 0.75, 0.55);
    armMesh.rotation.z = -0.42;
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.16, 8, 14), whiteFur);
    cuff.position.set(0.88, 1.35, 0.65);
    this.santaWaveArm.add(armMesh, cuff);

    santa.add(torso, coatHem, collar, belt, buckle, head, nose, beardUpper, beardLower, hatBrim, hatCone, pom, leftArm, leftMitten, this.santaWaveArm);
    sleigh.add(santa);
    this.santaBody = santa;

    // 2B. LIFELIKE FORMOSAN BLACK BEAR (台灣黑熊 Ursus thibetanus formosanus) Sitting Right Beside Santa & Tossing Gifts Together!
    const bear = new THREE.Group();
    bear.position.set(1.78, 3.75, -1.25);
    const bearFurMat = new THREE.MeshPhysicalMaterial({
      color: 0x262c38, emissive: 0x131720, emissiveIntensity: 0.35, bumpMap: reindeerFurBump, bumpScale: 0.25,
      roughness: 0.62, sheen: 1.0, sheenColor: new THREE.Color(0x94a3b8)
    });
    const bearMuzzleMat = new THREE.MeshStandardMaterial({ color: 0xe6c39c, roughness: 0.55 });
    const bearWhiteVMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

    // Plump Bear Torso + Iconic Bright Snowy-White V-Shaped Chest Crescent Mark (台灣黑熊招牌白色 V 字胸斑)!
    const bTorso = new THREE.Mesh(new THREE.CapsuleGeometry(1.55, 1.75, 14, 20), bearFurMat);
    bTorso.position.y = 1.85;
    [-1, 1].forEach((s) => {
      const vBar = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 1.05, 8, 12), bearWhiteVMat);
      vBar.position.set(s * 0.48, 2.38, 1.46);
      vBar.rotation.z = -s * 0.62;
      vBar.rotation.x = -0.18;
      bear.add(vBar);

      // Seated Bear Legs
      const bLeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.54, 1.25, 8, 12), bearFurMat);
      bLeg.rotation.x = Math.PI / 2;
      bLeg.position.set(s * 0.72, 0.52, 1.15);
      bear.add(bLeg);
    });

    // Festive Crimson Knitted Christmas Scarf around Formosan Bear's Neck!
    const bScarf = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.28, 10, 22), velvetSuitMat);
    bScarf.rotation.x = Math.PI / 2;
    bScarf.position.y = 3.35;
    const scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.48, 1.35, 0.18), velvetSuitMat);
    scarfTail.position.set(0.68, 2.75, 1.42);
    scarfTail.rotation.z = -0.15;

    // Bear Head, Large Rounded Mickey-Style Ears, Cream-Tan Snout Muzzle, Glossy Nose & Smiling Eyes!
    const bHead = new THREE.Mesh(new THREE.SphereGeometry(1.18, 22, 20), bearFurMat);
    bHead.scale.set(1.04, 0.98, 0.98);
    bHead.position.set(0, 4.45, 0.25);

    const bSnout = new THREE.Mesh(new THREE.SphereGeometry(0.56, 16, 14), bearMuzzleMat);
    bSnout.scale.set(0.92, 0.82, 1.15);
    bSnout.position.set(0, 4.22, 1.18);
    const bNose = new THREE.Mesh(new THREE.SphereGeometry(0.20, 12, 12), bootLeather);
    bNose.scale.set(1.2, 0.85, 0.85);
    bNose.position.set(0, 4.38, 1.72);

    [-1, 1].forEach((s) => {
      // Iconic Big Round Formosan Black Bear Ears!
      const earOuter = new THREE.Mesh(new THREE.SphereGeometry(0.52, 14, 14), bearFurMat);
      earOuter.scale.set(1.0, 1.0, 0.55);
      earOuter.position.set(s * 1.05, 5.42, 0.12);
      const earInner = new THREE.Mesh(new THREE.SphereGeometry(0.30, 10, 10), bearMuzzleMat);
      earInner.scale.set(1.0, 1.0, 0.45);
      earInner.position.set(s * 1.05, 5.42, 0.24);

      const bEye = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 12), bootLeather);
      bEye.position.set(s * 0.44, 4.68, 1.24);
      const bGlint = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), bearWhiteVMat);
      bGlint.position.set(s * 0.46, 4.73, 1.35);
      bear.add(earOuter, earInner, bEye, bGlint);
    });

    // Bear Left Paw Holding Gift + Animated Right Paw Tossing Gifts to Countries!
    const bLeftArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.45, 1.55, 8, 12), bearFurMat);
    bLeftArm.rotation.x = Math.PI / 2.4;
    bLeftArm.position.set(-1.35, 2.55, 1.05);
    const heldGift = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.95, 0.95), new THREE.MeshPhysicalMaterial({ color: 0x10b981, clearcoat: 1.0 }));
    heldGift.position.set(-1.1, 2.55, 1.85);

    this.bearThrowArm = new THREE.Group();
    this.bearThrowArm.position.set(1.55, 2.95, 0.45);
    const bRightArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.46, 1.65, 8, 12), bearFurMat);
    bRightArm.position.set(0.55, 0.80, 0.45);
    bRightArm.rotation.z = -0.45;
    this.bearThrowArm.add(bRightArm);

    bear.add(bTorso, bScarf, scarfTail, bHead, bSnout, bNose, bLeftArm, heldGift, this.bearThrowArm);
    sleigh.add(bear);

    this.sleighInner.add(sleigh);

    // 4 Lifelike Fur-Textured Nordic Reindeer with Snowy Neck Manes, Leather Harnesses & Head-Synced Velvet Antlers!
    this.reindeerSlots = [];
    const formation = [
      { x: -3.1, z: 4.8, phase: 0.0, lead: false },
      { x: 3.1, z: 4.8, phase: 0.45, lead: false },
      { x: -3.0, z: 15.2, phase: 0.9, lead: false },
      { x: 3.0, z: 15.2, phase: 1.35, lead: true }
    ];
    const furMat = new THREE.MeshLambertMaterial({
      map: reindeerFurTex,
      color: 0xe3964f,
      emissive: 0x7c4318,
      emissiveIntensity: 0.52
    });
    const antlerMat = new THREE.MeshStandardMaterial({ color: 0xd6bfa2, roughness: 0.62 });
    const harnessLeather = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.42 });

    formation.forEach((cfg) => {
      const slot = new THREE.Group();
      slot.position.set(cfg.x, 0.2, cfg.z);
      slot.userData = { phase: cfg.phase };

      // Head-bob group so multi-branching antlers & Rudolph nose bob naturally with the galloping head!
      const headRig = new THREE.Group();
      slot.add(headRig);
      slot.userData.headRig = headRig;

      // Sculpted fallback reindeer
      const fb = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(1.42, 3.9, 12, 18), furMat);
      body.rotation.x = Math.PI / 2;
      body.position.y = 4.1;
      const chestRuff = new THREE.Mesh(new THREE.SphereGeometry(1.48, 16, 14), whiteFur);
      chestRuff.scale.set(0.92, 1.18, 0.95);
      chestRuff.position.set(0, 4.3, 2.35);
      const neck = new THREE.Mesh(new THREE.CapsuleGeometry(0.84, 2.3, 10, 14), furMat);
      neck.rotation.x = -0.52;
      neck.position.set(0, 5.9, 2.8);
      const dHead = new THREE.Mesh(new THREE.CapsuleGeometry(0.70, 1.45, 10, 14), furMat);
      dHead.rotation.x = Math.PI / 2 + 0.22;
      dHead.position.set(0, 7.1, 4.1);
      fb.add(body, chestRuff, neck, dHead);

      [[-0.85, 2.0, 0], [0.85, 2.0, 1.8], [-0.85, -1.8, 3.1], [0.85, -1.8, 4.9]].forEach(([lx, lz, lp]) => {
        const legPiv = new THREE.Group();
        legPiv.position.set(lx, 3.2, lz);
        const lMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.30, 2.4, 8, 10), furMat);
        lMesh.position.y = -1.4;
        legPiv.add(lMesh);
        legPiv.userData = { phase: lp };
        fb.add(legPiv);
        this.fallbackLegs.push(legPiv);
      });
      slot.add(fb);
      slot.userData.fallback = fb;

      // Multi-Tine Branching Nordic Velvet Antlers (Main Beam + Forward Brow Tine + Upper Crown Tines!)
      [-1, 1].forEach((side) => {
        const mainBeam = new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * 0.32, 7.4, 3.2),
          new THREE.Vector3(side * 1.15, 8.6, 2.8),
          new THREE.Vector3(side * 1.75, 10.0, 3.5),
          new THREE.Vector3(side * 1.35, 11.2, 4.4)
        ]);
        const browTine = new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * 0.72, 8.0, 3.0),
          new THREE.Vector3(side * 0.85, 8.5, 4.2),
          new THREE.Vector3(side * 0.52, 9.1, 4.8)
        ]);
        const crownTine = new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * 1.55, 9.6, 3.3),
          new THREE.Vector3(side * 2.10, 10.7, 3.9)
        ]);
        headRig.add(
          new THREE.Mesh(new THREE.TubeGeometry(mainBeam, 14, 0.11, 7, false), antlerMat),
          new THREE.Mesh(new THREE.TubeGeometry(browTine, 10, 0.08, 6, false), antlerMat),
          new THREE.Mesh(new THREE.TubeGeometry(crownTine, 8, 0.075, 6, false), antlerMat)
        );
      });

      // Stitched Leather & Crimson-Trimmed Harness Straps + Gleaming Brass Jingle Bells!
      const girth = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.14, 8, 22), harnessLeather);
      girth.position.set(0, 4.3, 1.05);
      const collarStrap = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.15, 8, 20), velvetSuitMat);
      collarStrap.rotation.x = 0.55;
      collarStrap.position.set(0, 5.1, 2.45);
      slot.add(girth, collarStrap);

      for (let jb = -2; jb <= 2; jb++) {
        const bell = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), goldMat);
        bell.position.set(Math.sin(jb * 0.55) * 1.62, 4.3 + Math.cos(jb * 0.55) * 1.62, 1.05);
        slot.add(bell);
      }

      if (cfg.lead) {
        const rudolph = new THREE.Mesh(new THREE.SphereGeometry(0.30, 12, 12), new THREE.MeshBasicMaterial({ color: 0xff3b3b }));
        rudolph.position.set(0, 6.7, 5.1);
        headRig.add(rudolph);
      }

      const rein = new THREE.CatmullRomCurve3([
        new THREE.Vector3(cfg.x * 0.45, 6.2, -7.2),
        new THREE.Vector3(cfg.x * 0.85, 4.4, (cfg.z - 7) * 0.5),
        new THREE.Vector3(cfg.x, 5.2, cfg.z + 2.4)
      ]);
      this.sleighInner.add(new THREE.Mesh(new THREE.TubeGeometry(rein, 18, 0.075, 6, false), goldMat));

      this.sleighInner.add(slot);
      this.reindeerSlots.push(slot);
    });

      // Load sculpted organic morph-animated quadruped GLB (r162) — FIX BLACK VERTEX COLORS & GENERATE BOUNDING-BOX UVS FOR TRUE CHESTNUT-BROWN REINDEER!
    try {
      const loader = new GLTFLoader();
      loader.load('https://cdn.jsdelivr.net/gh/mrdoob/three.js@r162/examples/models/gltf/Horse.glb', (gltf) => {
        this.reindeerSlots.forEach((slot, idx) => {
          if (slot.userData.fallback) slot.remove(slot.userData.fallback);
          const m = gltf.scene.clone(true);
          m.scale.set(0.036, 0.034, 0.035);
          m.traverse((ch) => {
            if (ch.isMesh && ch.geometry) {
              ch.geometry = ch.geometry.clone();
              // TRIPLE-LOCK FIX FOR BLACK REINDEER:
              // 1) Remove dark baked vertex & morph colors from Horse.glb
              if (ch.geometry.attributes.color) ch.geometry.deleteAttribute('color');
              if (ch.geometry.morphAttributes && ch.geometry.morphAttributes.color) {
                delete ch.geometry.morphAttributes.color;
              }
              // 2) Horse.glb lacks 'normal' attribute (causing normalize(0)=NaN=BLACK in PBR!); compute normals + flatShading!
              ch.geometry.computeVertexNormals();
              ch.geometry.computeBoundingBox();
              const bb = ch.geometry.boundingBox;
              const pos = ch.geometry.attributes.position;
              const uvs = new Float32Array(pos.count * 2);
              const spanY = Math.max(1, bb.max.y - bb.min.y);
              const spanZ = Math.max(1, bb.max.z - bb.min.z);
              for (let vi = 0; vi < pos.count; vi++) {
                uvs[vi * 2] = (pos.getZ(vi) - bb.min.z) / spanZ;
                uvs[vi * 2 + 1] = 0.18 + 0.72 * ((pos.getY(vi) - bb.min.y) / spanY);
              }
              ch.geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));

              // 3) Warm Golden-Chestnut Reindeer Brown w/ flatShading (screen-space dFdx/dFdy normals never go NaN during morphs!)
              ch.material = new THREE.MeshLambertMaterial({
                map: reindeerFurTex,
                color: 0xe3964f,
                emissive: 0x7c4318,
                emissiveIntensity: 0.52,
                flatShading: true
              });
            }
          });
          // Snowy white Lapland chest ruff + fluffy white Arctic deer tail on GLB reindeer!
          const ruff = new THREE.Mesh(new THREE.SphereGeometry(1.28, 16, 14), whiteFur);
          ruff.scale.set(0.88, 1.25, 0.9);
          ruff.position.set(0, 4.5, 2.3);
          const whiteTail = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.15, 10), whiteFur);
          whiteTail.rotation.x = -0.65;
          whiteTail.position.set(0, 5.0, -2.5);
          slot.add(m, ruff, whiteTail);

          if (gltf.animations?.[0]) {
            const mixer = new THREE.AnimationMixer(m);
            const act = mixer.clipAction(gltf.animations[0]);
            act.timeScale = 1.15;
            act.time = idx * 0.25;
            act.play();
            this.sleighMixers.push(mixer);
          }
        });
      });
    } catch (e) {}
  }

  _buildArcticAuroraECEF() {
    const Cesium = this.Cesium;
    this.auroraHolder = new THREE.Group();
    this.scene.add(this.auroraHolder);

    this.auroraUniforms = {
      uTime: { value: 0 },
      uIntensity: { value: this.auroraIntensity }
    };

    // Build undulating Arctic Aurora Borealis curtain ring at 66.5°N–70°N in true ECEF meters!
    [66.5, 69.8].forEach((lat, bIdx) => {
      const segs = 180;
      const heightMeters = 360000; // 360 km real ionospheric aurora curtain!
      const verts = [];
      const uvs = [];
      const indices = [];

      for (let iy = 0; iy <= 8; iy++) {
        const v = iy / 8;
        for (let ix = 0; ix <= segs; ix++) {
          const u = ix / segs;
          const lon = u * 360 - 180;
          const waveLat = lat + Math.sin(u * Math.PI * 10 + bIdx * 2) * 1.8 + Math.cos(u * Math.PI * 16) * 0.9;
          const alt = 95000 + v * heightMeters;
          const c = Cesium.Cartesian3.fromDegrees(lon, waveLat, alt);
          verts.push(c.x, c.y, c.z);
          uvs.push(u, v);
        }
      }
      for (let iy = 0; iy < 8; iy++) {
        for (let ix = 0; ix < segs; ix++) {
          const a = iy * (segs + 1) + ix;
          const b = a + 1;
          const c = a + (segs + 1);
          const d = c + 1;
          indices.push(a, b, d, a, d, c);
        }
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      geo.setIndex(indices);

      const mat = new THREE.ShaderMaterial({
        uniforms: this.auroraUniforms,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        vertexShader: `
          #include <common>
          #include <logdepthbuf_pars_vertex>
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            #include <logdepthbuf_vertex>
          }
        `,
        fragmentShader: `
          #include <common>
          #include <logdepthbuf_pars_fragment>
          varying vec2 vUv;
          uniform float uTime;
          uniform float uIntensity;
          void main() {
            #include <logdepthbuf_fragment>
            float c1 = sin(vUv.x * 48.0 + uTime * 1.7) * 0.5 + 0.5;
            float c2 = sin(vUv.x * 110.0 - uTime * 2.5) * 0.5 + 0.5;
            float rays = pow(c1 * 0.65 + c2 * 0.35, 1.75);
            float vFade = smoothstep(0.0, 0.2, vUv.y) * pow(1.0 - vUv.y, 1.5);
            vec3 emerald = vec3(0.16, 0.96, 0.66);
            vec3 violet = vec3(0.76, 0.45, 0.98);
            vec3 col = mix(emerald, violet, smoothstep(0.35, 0.9, vUv.y));
            gl_FragColor = vec4(col, rays * vFade * uIntensity * 0.65);
          }
        `
      });
      this.auroraHolder.add(new THREE.Mesh(geo, mat));
    });
  }

  _buildRouteSplineGeo() {
    // Unit-sphere spline for smooth lat/lon interpolation of Santa's sleigh
    const pts = this.waypoints.map((wp) => {
      const c = this.Cesium.Cartesian3.fromDegrees(wp.lon, wp.lat, 0);
      return new THREE.Vector3(c.x, c.y, c.z).normalize();
    });
    this.unitSpline = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.35);

    const samples = 1200;
    const sp = this.unitSpline.getPoints(samples);
    this.waypoints.forEach((wp, idx) => {
      if (idx === this.waypoints.length - 1) { wp.curveU = 0.999; return; }
      const c = this.Cesium.Cartesian3.fromDegrees(wp.lon, wp.lat, 0);
      const target = new THREE.Vector3(c.x, c.y, c.z).normalize();
      let bestU = idx / (this.waypoints.length - 1);
      let bestD = Infinity;
      for (let i = 0; i <= samples; i++) {
        const d = sp[i].distanceToSquared(target);
        if (d < bestD) { bestD = d; bestU = i / samples; }
      }
      wp.curveU = bestU;
    });
  }

  getSleighGeoAtProgress(uRaw) {
    const Cesium = this.Cesium;
    const u = ((uRaw % 1) + 1) % 1;
    const dirA = this.unitSpline.getPointAt(u).normalize();
    const dirB = this.unitSpline.getPointAt(Math.min(1, u + 0.0015)).normalize();

    const cartoA = Cesium.Cartographic.fromCartesian(
      new Cesium.Cartesian3(dirA.x * 6378137, dirA.y * 6378137, dirA.z * 6356752)
    );
    const cartoB = Cesium.Cartographic.fromCartesian(
      new Cesium.Cartesian3(dirB.x * 6378137, dirB.y * 6378137, dirB.z * 6356752)
    );
    const lat = Cesium.Math.toDegrees(cartoA.latitude);
    const lon = Cesium.Math.toDegrees(cartoA.longitude);
    const nextLat = Cesium.Math.toDegrees(cartoB.latitude);
    const nextLon = Cesium.Math.toDegrees(cartoB.longitude);
    return { lat, lon, nextLat, nextLon };
  }

  // Stage 1: Launch Realistic Ground-to-Sky Pyrotechnic Rockets -> Stage 2: 7-Color Prismatic Marine & Landmark Bursts!
  celebrateWaypointFireworks(wp, audioEngine = null) {
    if (!this.overlayAvailable) {
      if (audioEngine) audioEngine.playFireworkLaunchSound(0.75);
      return;
    }
    const basis = computeLocalBasisECEF(this.Cesium, wp.lon, wp.lat, 0);
    const camPos = this.viewer.camera.positionWC;
    const dist = Math.hypot(basis.origin.x - camPos.x, basis.origin.y - camPos.y, basis.origin.z - camPos.z);
    const scaleFactor = dist < 5000 ? 1.0 : Math.min(280, Math.pow(dist / 3200, 0.78));

    // 7-Color Rainbow Prismatic Palette ("七彩多彩變化")!
    const rainbow7 = [
      new THREE.Color('#ff2a55'), // 1. Ruby Red
      new THREE.Color('#ff8800'), // 2. Tangerine Orange
      new THREE.Color('#ffe600'), // 3. Golden Yellow
      new THREE.Color('#00f57a'), // 4. Emerald Green
      new THREE.Color('#00e5ff'), // 5. Crystal Cyan
      new THREE.Color('#596bff'), // 6. Royal Indigo-Blue
      new THREE.Color('#e639ff')  // 7. Vivid Violet-Magenta
    ];

    const shapes = wp.marineFirework === 'all_marine'
      ? ['dolphin', 'whale', 'jellyfish', 'seahorse']
      : [wp.marineFirework || 'dolphin', 'whale', 'seahorse'];

    if (audioEngine) {
      audioEngine.playFireworkLaunchSound(0.92);
      if (audioEngine.playGiftTossChime) audioEngine.playGiftTossChime();
    }

    // Launch rising rockets from the ground plaza (y = 8m) straight up to sky apex (y = 320m..520m)!
    shapes.forEach((shape, idx) => {
      const eastOff = ((idx - (shapes.length - 1) * 0.5) * 195) * scaleFactor;
      const apexAlt = (350 + (idx % 2) * 85) * scaleFactor;
      const flightTime = 0.85 + idx * 0.14;
      this._launchGroundToSkyRocket(basis, eastOff, apexAlt, -35 * scaleFactor, flightTime, () => {
        if (idx === 0 && audioEngine) audioEngine.playFireworkExplosionBoom();
        this._spawnRainbowMarineBurst(basis, eastOff, apexAlt, -35 * scaleFactor, shape, rainbow7, 112 * scaleFactor);
        // Companion multi-color chrysanthemum crown
        this._spawnRainbowCrownBurst(basis, eastOff * 0.5, apexAlt * 0.82, 0, rainbow7, 130, 88 * scaleFactor);
      });
    });
  }

  _launchGroundToSkyRocket(basis, eastX, apexY, southZ, flightDuration, onApex) {
    const trailLen = 14;
    const posArr = new Float32Array(trailLen * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
    const mat = new THREE.LineBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending
    });
    const line = new THREE.Line(geo, mat);
    this.scene.add(line);

    const head = new THREE.Mesh(
      new THREE.SphereGeometry(Math.max(2.5, apexY * 0.018), 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    this.scene.add(head);

    const startWorld = new THREE.Vector3(basis.origin.x, basis.origin.y, basis.origin.z)
      .addScaledVector(basis.east, eastX)
      .addScaledVector(basis.up, 8)
      .addScaledVector(basis.south, southZ);

    const endWorld = new THREE.Vector3(basis.origin.x, basis.origin.y, basis.origin.z)
      .addScaledVector(basis.east, eastX)
      .addScaledVector(basis.up, apexY)
      .addScaledVector(basis.south, southZ);

    this.risingRockets.push({
      line,
      head,
      startWorld,
      endWorld,
      history: Array.from({ length: trailLen }, () => startWorld.clone()),
      elapsed: 0,
      duration: flightDuration,
      onApex
    });
  }

  _spawnRainbowCrownBurst(basis, localX, localY, localZ, rainbow7, count, radiusSpeed) {
    const velocities = [];
    const colors = new Float32Array(count * 3);
    const relPositions = [];

    const startOffset = new THREE.Vector3()
      .addScaledVector(basis.east, localX)
      .addScaledVector(basis.up, localY)
      .addScaledVector(basis.south, localZ);

    for (let i = 0; i < count; i++) {
      relPositions.push(startOffset.clone());
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const v = new THREE.Vector3()
        .addScaledVector(basis.east, Math.sin(phi) * Math.cos(theta))
        .addScaledVector(basis.up, Math.cos(phi))
        .addScaledVector(basis.south, Math.sin(phi) * Math.sin(theta))
        .multiplyScalar((0.55 + Math.random() * 0.55) * radiusSpeed);
      velocities.push(v);

      const col = rainbow7[i % rainbow7.length];
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
    }
    this._createFireworkPoints(basis.origin, basis.up, relPositions, velocities, colors, 3.2, radiusSpeed * 0.16, false, true);
  }

  _spawnRainbowMarineBurst(basis, localX, localY, localZ, shapeKind, rainbow7, shapeRadius) {
    const pts2d = sampleMarinePoints(shapeKind, 220);
    const count = pts2d.length;
    const velocities = [];
    const colors = new Float32Array(count * 3);
    const relPositions = [];

    const startOffset = new THREE.Vector3()
      .addScaledVector(basis.east, localX)
      .addScaledVector(basis.up, localY)
      .addScaledVector(basis.south, localZ);

    for (let i = 0; i < count; i++) {
      relPositions.push(startOffset.clone());
      const [sx, sy] = pts2d[i];
      const v = new THREE.Vector3()
        .addScaledVector(basis.east, sx * shapeRadius)
        .addScaledVector(basis.up, sy * shapeRadius)
        .addScaledVector(basis.south, (Math.random() - 0.5) * shapeRadius * 0.10);
      velocities.push(v);

      // Smooth 7-color rainbow gradient around the cute marine creature!
      const cIdx = Math.floor((i / count) * rainbow7.length) % rainbow7.length;
      const col = rainbow7[cIdx];
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
    }
    this._createFireworkPoints(basis.origin, basis.up, relPositions, velocities, colors, 4.0, shapeRadius * 0.16, true, true);
  }

  _createFireworkPoints(originECEF, upVec, relPositions, velocities, colors, maxLife, pointSize, hold, rainbowShift = false) {
    const count = relPositions.length;
    const posAttr = new Float32Array(count * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(posAttr, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: pointSize,
      map: this.sparkTex,
      vertexColors: true,
      transparent: true,
      opacity: 1.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    const group = new THREE.Group();
    const points = new THREE.Points(geo, mat);
    group.add(points);
    this.scene.add(group);

    this.fireworkBursts.push({
      originECEF,
      upVec,
      relPositions,
      velocities,
      baseColors: colors.slice(),
      rainbowShift,
      group,
      points,
      life: 0,
      maxLife,
      hold
    });
  }

  _ensureGiftObjectPool() {
    if (this.giftPool) return;
    this.giftPool = [];
    const palette = [0xef4444, 0x10b981, 0x0ea5e9, 0xa855f7, 0xf97316, 0xec4899];
    const boxGeo = new THREE.BoxGeometry(1, 1, 1);
    const ribGeo1 = new THREE.BoxGeometry(1.06, 1.06, 0.22);
    const ribGeo2 = new THREE.BoxGeometry(0.22, 1.06, 1.06);
    const chuteGeo = new THREE.SphereGeometry(1.15, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.5);
    const ribMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
    const chuteMat = new THREE.MeshBasicMaterial({ color: 0xfffbeb, transparent: true, opacity: 0.85, side: THREE.DoubleSide });
    const boxMats = palette.map((c) => new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 0.35 }));

    for (let i = 0; i < 24; i++) {
      const grp = new THREE.Group();
      grp.add(
        new THREE.Mesh(boxGeo, boxMats[i % boxMats.length]),
        new THREE.Mesh(ribGeo1, ribMat),
        new THREE.Mesh(ribGeo2, ribMat)
      );
      const chute = new THREE.Mesh(chuteGeo, chuteMat);
      chute.position.y = 1.45;
      grp.add(chute);
      grp.visible = false;
      this.scene.add(grp);
      this.giftPool.push({
        active: false,
        mesh: grp,
        worldPos: new THREE.Vector3(),
        vel: new THREE.Vector3(),
        upVec: new THREE.Vector3(),
        gravity: 20,
        spinY: 2.0,
        life: 0,
        maxLife: 4.0
      });
    }
  }

  _spawnGiftTossFromSleigh(originECEF, rightVec, upVec, forwardVec, sleighScale, fromBear = false) {
    this._ensureGiftObjectPool();
    const slot = this.giftPool.find((g) => !g.active);
    if (!slot) return;

    const boxSize = Math.max(2.2, sleighScale * 1.45);
    slot.active = true;
    slot.life = 0;
    slot.maxLife = 3.8;
    slot.mesh.visible = true;
    slot.mesh.scale.setScalar(boxSize);

    const sideSign = fromBear ? 1 : -1;
    slot.worldPos.set(originECEF.x, originECEF.y, originECEF.z)
      .addScaledVector(rightVec, sideSign * sleighScale * 2.8)
      .addScaledVector(upVec, sleighScale * 7.2)
      .addScaledVector(forwardVec, -sleighScale * 9.0);

    slot.vel.set(0, 0, 0)
      .addScaledVector(rightVec, sideSign * (14 + Math.random() * 14) * (sleighScale * 0.45))
      .addScaledVector(upVec, (18 + Math.random() * 10) * (sleighScale * 0.42))
      .addScaledVector(forwardVec, -(8 + Math.random() * 10) * (sleighScale * 0.35));

    slot.upVec.copy(upVec);
    slot.gravity = 26 * (sleighScale * 0.45);
    slot.spinY = 1.5 + Math.random() * 2.5;
  }

  spawnWishShootingStar() {
    if (!this.overlayAvailable || this.meteors.length >= 6) return;
    const Cesium = this.Cesium;
    const camCarto = this.viewer.camera.positionCartographic;
    const baseLat = Cesium.Math.toDegrees(camCarto.latitude);
    const baseLon = Cesium.Math.toDegrees(camCarto.longitude);
    const startAlt = Math.max(4500, Math.min(850000, camCarto.height * 0.45));

    const basis = computeLocalBasisECEF(Cesium, baseLon - 1.5, Math.min(82, baseLat + 2.5), startAlt);
    const trailLen = 24;
    const posArr = new Float32Array(trailLen * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
    const mat = new THREE.LineBasicMaterial({ color: 0xfde047, transparent: true, opacity: 1.0, blending: THREE.AdditiveBlending });
    const line = new THREE.Line(geo, mat);
    this.scene.add(line);

    const speed = startAlt * 0.85;
    const vel = basis.east.clone().multiplyScalar(speed).addScaledVector(basis.up, -speed * 0.18);
    const curECEF = new THREE.Vector3(basis.origin.x, basis.origin.y, basis.origin.z);

    this.meteors.push({
      line,
      curECEF,
      vel,
      history: Array.from({ length: trailLen }, () => curECEF.clone()),
      life: 0,
      maxLife: 2.6
    });
  }

  // Cinema drone camera flight: zooms smoothly all the way down to street/architectural level (e.g., 850m) OR regional/space level!
  flyToLocation(lon, lat, rangeMeters = 1050, pitchDeg = -28, headingDeg = -18, duration = 2.4, targetHeightOverride = null) {
    const Cesium = this.Cesium;
    this.expressFlight = null;
    const targetH = targetHeightOverride !== null ? targetHeightOverride : (rangeMeters < 3000 ? 140 : 0);
    const effDur = this.reduceMotion ? 0.0 : duration;
    this._flightInProgress = effDur > 0.05;
    this._pendingSnapTarget = this._flightInProgress
      ? { kind: 'loc', lon, lat, range: rangeMeters, pitch: pitchDeg, heading: headingDeg, targetHeight: targetH }
      : null;
    const target = Cesium.Cartesian3.fromDegrees(lon, lat, targetH);
    this.viewer.camera.flyToBoundingSphere(new Cesium.BoundingSphere(target, 1), {
      offset: new Cesium.HeadingPitchRange(
        Cesium.Math.toRadians(headingDeg),
        Cesium.Math.toRadians(pitchDeg),
        rangeMeters
      ),
      duration: effDur,
      complete: () => { this._flightInProgress = false; this._pendingSnapTarget = null; },
      cancel: () => { this._flightInProgress = false; }
    });
  }

  setDayNightMode(isDay) {
    this.isDayMode = isDay;
    if (this.nightLightsLayer) {
      this.nightLightsLayer.alpha = isDay ? 0.0 : 0.52;
    }
    if (this.viewer?.scene?.skyAtmosphere) {
      this.viewer.scene.skyAtmosphere.brightnessShift = isDay ? 0.02 : -0.24;
    }
    if (this.ambientLight) this.ambientLight.intensity = isDay ? 1.48 : 1.08;
    if (this.sunLight) this.sunLight.intensity = isDay ? 2.55 : 1.95;
  }

  setAuroraIntensity(val) {
    this.auroraIntensity = val;
    if (this.auroraUniforms) this.auroraUniforms.uIntensity.value = val;
  }

  getCameraAltitudeMeters() {
    return this.viewer.camera.positionCartographic?.height || 10000000;
  }

  update(dt, elapsed, routeProgress, followSleighMode = false) {
    const Cesium = this.Cesium;

    // 0. Compute Sleigh Geo & Express Flight FIRST so Chase Camera updates with ZERO 1-frame lag!
    let geo;
    let sleighAlt;
    let forceChase = followSleighMode;
    let justArrivedGPS = null;

    if (this.expressFlight) {
      const ef = this.expressFlight;
      ef.elapsed += dt;
      const t = Math.min(1.0, ef.elapsed / ef.duration);
      const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

      const vCur = new THREE.Vector3().lerpVectors(ef.vA, ef.vB, ease).normalize();
      const vNext = new THREE.Vector3().lerpVectors(ef.vA, ef.vB, Math.min(1.0, ease + 0.015)).normalize();
      const cA = Cesium.Cartographic.fromCartesian(new Cesium.Cartesian3(vCur.x * 6378137, vCur.y * 6378137, vCur.z * 6356752));
      const cB = Cesium.Cartographic.fromCartesian(new Cesium.Cartesian3(vNext.x * 6378137, vNext.y * 6378137, vNext.z * 6356752));
      geo = {
        lat: Cesium.Math.toDegrees(cA.latitude),
        lon: Cesium.Math.toDegrees(cA.longitude),
        nextLat: Cesium.Math.toDegrees(cB.latitude),
        nextLon: Cesium.Math.toDegrees(cB.longitude)
      };
      sleighAlt = 220 + Math.sin(ease * Math.PI) * 580000;
      forceChase = true;

      const bellIdx = Math.floor(ef.elapsed / 0.28);
      if (bellIdx > ef.lastBellStep) {
        ef.lastBellStep = bellIdx;
        if (ef.onBellTick) ef.onBellTick(t);
      }

      if (t >= 1.0) {
        justArrivedGPS = { fLon: ef.targetLon, fLat: ef.targetLat, doneCb: ef.onArrived };
        this.expressFlight = null;
        forceChase = false;
      }
    } else {
      geo = this.getSleighGeoAtProgress(routeProgress);
      const prevHeight = this.getCameraAltitudeMeters();
      sleighAlt = (followSleighMode || prevHeight < 8000)
        ? 235
        : THREE.MathUtils.clamp(prevHeight * 0.045, 250, 260000);
    }

    const curBasis = computeLocalBasisECEF(Cesium, geo.lon, geo.lat, sleighAlt);
    const nextPt = Cesium.Cartesian3.fromDegrees(geo.nextLon, geo.nextLat, sleighAlt);
    const forwardVec = new THREE.Vector3(
      nextPt.x - curBasis.origin.x,
      nextPt.y - curBasis.origin.y,
      nextPt.z - curBasis.origin.z
    );
    if (forwardVec.lengthSq() < 0.0001) forwardVec.copy(curBasis.east);
    forwardVec.normalize();

    const rightVec = new THREE.Vector3().crossVectors(curBasis.up, forwardVec).normalize();
    const orthoForward = new THREE.Vector3().crossVectors(rightVec, curBasis.up).normalize();
    const sleighRot = new THREE.Matrix4().makeBasis(rightVec, curBasis.up, orthoForward);

    // Lock 3/4 Front-Side Escort Camera BEFORE reading camWC so Santa's smile, Formosan Bear's white V-chest & 4 Brown Reindeer + forward flight path are clearly visible!
    if (forceChase) {
      if (this.viewer.camera.cancelFlight) {
        try { this.viewer.camera.cancelFlight(); } catch (e) {}
      }
      const chaseDist = this.expressFlight ? 155 : 112;
      const camTargetWC = new Cesium.Cartesian3(
        curBasis.origin.x + orthoForward.x * (chaseDist * 0.24) + rightVec.x * (chaseDist * 0.92) + curBasis.up.x * 24,
        curBasis.origin.y + orthoForward.y * (chaseDist * 0.24) + rightVec.y * (chaseDist * 0.92) + curBasis.up.y * 24,
        curBasis.origin.z + orthoForward.z * (chaseDist * 0.24) + rightVec.z * (chaseDist * 0.92) + curBasis.up.z * 24
      );
      const focusWC = new THREE.Vector3(curBasis.origin.x, curBasis.origin.y, curBasis.origin.z)
        .addScaledVector(orthoForward, 8)
        .addScaledVector(curBasis.up, 10);
      const lookDir = new Cesium.Cartesian3(
        focusWC.x - camTargetWC.x,
        focusWC.y - camTargetWC.y,
        focusWC.z - camTargetWC.z
      );
      Cesium.Cartesian3.normalize(lookDir, lookDir);
      if (this.viewer.camera.setView) {
        this.viewer.camera.setView({
          destination: camTargetWC,
          orientation: {
            direction: lookDir,
            up: new Cesium.Cartesian3(curBasis.up.x, curBasis.up.y, curBasis.up.z)
          }
        });
      } else if (this.isFallbackGlobe && this._fbCam) {
        this._fbCam.positionWC = camTargetWC;
        this._fbCam.directionWC = lookDir;
        this._fbCam.upWC = new Cesium.Cartesian3(curBasis.up.x, curBasis.up.y, curBasis.up.z);
        this._fbCam.positionCartographic.height = sleighAlt + 28;
      }
    } else if (this.isFallbackGlobe && this._fbCam) {
      const fc = this._fbCam;
      const k = Math.min(1, dt * 3.5);
      fc.lon += (fc.targetLon - fc.lon) * k;
      fc.lat += (fc.targetLat - fc.lat) * k;
      fc.alt += (fc.targetAlt - fc.alt) * k;
      const basis = computeLocalBasisECEF(Cesium, fc.lon, fc.lat, fc.alt);
      const tilt = fc.alt < 5000 ? 0.85 : 0.0;
      fc.positionWC = basis.origin;
      const dir = new THREE.Vector3()
        .addScaledVector(basis.up, -1.0)
        .addScaledVector(basis.south, -tilt)
        .normalize();
      const up = tilt > 0.1 ? basis.up : basis.north;
      fc.directionWC = new Cesium.Cartesian3(dir.x, dir.y, dir.z);
      fc.upWC = new Cesium.Cartesian3(up.x, up.y, up.z);
      fc.positionCartographic.latitude = Cesium.Math.toRadians(fc.lat);
      fc.positionCartographic.longitude = Cesium.Math.toRadians(fc.lon);
      fc.positionCartographic.height = fc.alt;
    }

    if (justArrivedGPS) {
      this.flyToLocation(justArrivedGPS.fLon, justArrivedGPS.fLat, 920, -24, -16, 1.6);
      if (justArrivedGPS.doneCb) justArrivedGPS.doneCb();
    }

    const camWC = this.viewer.camera.positionWC;
    const dirWC = this.viewer.camera.directionWC;
    const upWC = this.viewer.camera.upWC;
    const camHeight = this.getCameraAltitudeMeters();

    // Fade night lights bloom gently when zoomed right down to <8 km street level so real Esri aerial streets look razor-sharp!
    if (!this.isDayMode && this.nightLightsLayer) {
      this.nightLightsLayer.alpha = THREE.MathUtils.clamp((camHeight - 3500) / 45000, 0.0, 0.52);
    }

    // Update native Cesium Sleigh beacon when 3D Overlay is degraded/unavailable!
    if (this.cesiumSleighEntity) {
      this.cesiumSleighEntity.show = !this.overlayAvailable;
      if (!this.overlayAvailable) {
        this.cesiumSleighEntity.position = Cesium.Cartesian3.fromDegrees(geo.lon, geo.lat, Math.max(350, sleighAlt));
      }
    }

    if (!this.overlayAvailable) {
      if (!this.firstFrameRendered) this.firstFrameRendered = true;
      if (this.onFirstFrameOnce) {
        const cb = this.onFirstFrameOnce;
        this.onFirstFrameOnce = null;
        cb({ mode: 'cesium_only' });
      }
      return { lat: geo.lat, lon: geo.lon, altitudeMeters: camHeight };
    }

    this.auroraUniforms.uTime.value = elapsed;
    this.archBuilder.updateFlags(elapsed, dt);

    // 1. Sync Floating-Origin Three.js Camera to CesiumJS Camera
    this.camera.position.set(0, 0, 0);
    this.camera.up.set(upWC.x, upWC.y, upWC.z);
    this.camera.lookAt(dirWC.x, dirWC.y, dirWC.z);
    if (this.viewer.camera.frustum?.fovy) {
      const fovyDeg = Cesium.Math.toDegrees(this.viewer.camera.frustum.fovy);
      if (Math.abs(this.camera.fov - fovyDeg) > 0.01) {
        this.camera.fov = fovyDeg;
        this.camera.updateProjectionMatrix();
      }
    }

    // Keep sunlight illuminating from camera-upper-right for crisp 3D architectural relief
    this.sunLight.position.set(
      upWC.x * 80000 - dirWC.x * 60000,
      upWC.y * 80000 - dirWC.y * 60000,
      upWC.z * 80000 - dirWC.z * 60000
    );

    // 2. Sync Horizon Occluder & Aurora ECEF Offset
    this.earthOccluder.position.set(-camWC.x, -camWC.y, -camWC.z);
    this.auroraHolder.position.set(-camWC.x, -camWC.y, -camWC.z);

    // 3. Update All 95-Score Architectural Landmarks & 20 World-Famous Cathedrals in Floating-Origin Space!
    for (const node of this.landmarkNodes) {
      const rx = node.originECEF.x - camWC.x;
      const ry = node.originECEF.y - camWC.y;
      const rz = node.originECEF.z - camWC.z;
      const dist = Math.hypot(rx, ry, rz);

      if (dist > 4500000) {
        node.holder.visible = false;
      } else {
        node.holder.visible = true;
        node.holder.position.set(rx, ry, rz);
        let scale = 1.0;
        if (dist > 4500) {
          scale = 1.0 + Math.pow((dist - 4500) / 14000, 0.72);
        }
        node.model.scale.setScalar(scale);

        // Smoothly face 4K 2.5D Photorealistic Architectural Diorama horizontally toward camera!
        const firstChild = node.model.children[0];
        if (firstChild && firstChild.userData?.isBillboard25D && node.east && node.south) {
          const toCamX = -rx * node.east.x - ry * node.east.y - rz * node.east.z;
          const toCamZ = -rx * node.south.x - ry * node.south.y - rz * node.south.z;
          firstChild.rotation.y = Math.atan2(toCamX, toCamZ);
        }

        // Trigger Real-World OpenStreetMap (Overpass API) 3D City Extrusion when zoomed near any city!
        if (dist < 18000 && node.wp) {
          this.archBuilder.loadRealOSM3DCityForLandmark(node);
        }
      }
    }

    // 4. Position Festive Santa Sleigh, Formosan Bear & 4 Galloping Chestnut-Brown Reindeer!
    const srx = curBasis.origin.x - camWC.x;
    const sry = curBasis.origin.y - camWC.y;
    const srz = curBasis.origin.z - camWC.z;
    const sleighDist = Math.hypot(srx, sry, srz);

    this.sleighHolder.position.set(srx, sry, srz);
    this.sleighHolder.quaternion.setFromRotationMatrix(sleighRot);

    const sleighScale = forceChase
      ? 2.85
      : (sleighDist < 2200 ? 2.2 : Math.max(2.2, sleighDist * 0.0038));
    this.sleighInner.scale.setScalar(sleighScale);
    this.sleighInner.position.y = 0;
    this.sleighInner.rotation.z = 0;

    for (const mx of this.sleighMixers) mx.update(dt * 0.85);
    for (const leg of this.fallbackLegs) leg.rotation.x = Math.sin(elapsed * 7.2 + leg.userData.phase) * 0.55;
    this.reindeerSlots.forEach((slot) => {
      const st = elapsed * 3.8 + slot.userData.phase;
      slot.position.y = 0.2 + Math.abs(Math.sin(st)) * 0.35;
      slot.rotation.x = Math.cos(st) * 0.06;
      if (slot.userData.headRig) {
        slot.userData.headRig.position.y = Math.sin(st * 2.0) * 0.28;
        slot.userData.headRig.rotation.x = Math.cos(st * 2.0) * 0.05;
      }
    });
    if (this.santaWaveArm) {
      this.santaWaveArm.rotation.z = -0.35 + Math.sin(elapsed * 4.2) * 0.42;
    }
    if (this.bearThrowArm) {
      this.bearThrowArm.rotation.z = -0.38 + Math.cos(elapsed * 4.2) * 0.48;
      this.bearThrowArm.rotation.x = Math.sin(elapsed * 4.2) * 0.35;
    }

    // Zero-Allocation Pooled 3D Gift-Tossing by BOTH Santa Claus & Formosan Black Bear!
    this.giftSpawnAccum += dt;
    if (this.giftSpawnAccum >= 0.65) {
      this.giftSpawnAccum = 0;
      this._tossAlternate = !this._tossAlternate;
      this._spawnGiftTossFromSleigh(curBasis.origin, rightVec, curBasis.up, orthoForward, sleighScale, this._tossAlternate);
    }
    if (this.giftPool) {
      for (let gi = 0; gi < this.giftPool.length; gi++) {
        const gf = this.giftPool[gi];
        if (!gf.active) continue;
        gf.life += dt;
        if (gf.life >= gf.maxLife) {
          gf.active = false;
          gf.mesh.visible = false;
          continue;
        }
        gf.vel.addScaledVector(gf.upVec, -gf.gravity * dt);
        gf.vel.multiplyScalar(Math.pow(0.65, dt));
        gf.worldPos.addScaledVector(gf.vel, dt);
        gf.mesh.position.set(gf.worldPos.x - camWC.x, gf.worldPos.y - camWC.y, gf.worldPos.z - camWC.z);
        gf.mesh.rotation.y += gf.spinY * dt;
      }
    }

    // 5A. Update Rising Ground-to-Sky Pyrotechnic Rockets ("煙火由下往上放")!
    for (let r = this.risingRockets.length - 1; r >= 0; r--) {
      const rk = this.risingRockets[r];
      rk.elapsed += dt;
      const t = Math.min(1.0, rk.elapsed / rk.duration);
      const easeOut = 1 - Math.pow(1 - t, 1.85);
      const curW = new THREE.Vector3().lerpVectors(rk.startWorld, rk.endWorld, easeOut);
      rk.history.unshift(curW.clone());
      rk.history.pop();

      rk.head.position.set(curW.x - camWC.x, curW.y - camWC.y, curW.z - camWC.z);
      const arr = rk.line.geometry.attributes.position.array;
      for (let j = 0; j < rk.history.length; j++) {
        arr[j * 3] = rk.history[j].x - camWC.x;
        arr[j * 3 + 1] = rk.history[j].y - camWC.y;
        arr[j * 3 + 2] = rk.history[j].z - camWC.z;
      }
      rk.line.geometry.attributes.position.needsUpdate = true;

      if (t >= 1.0) {
        this.scene.remove(rk.line);
        this.scene.remove(rk.head);
        rk.line.geometry.dispose();
        rk.line.material.dispose();
        rk.head.geometry.dispose();
        rk.head.material.dispose();
        if (rk.onApex) rk.onApex();
        this.risingRockets.splice(r, 1);
      }
    }

    // 5B. Update 7-Color Rainbow Prismatic Burst Fireworks ("七彩多彩變化")!
    const tmpHSL = { h: 0, s: 0, l: 0 };
    const tmpCol = new THREE.Color();
    for (let i = this.fireworkBursts.length - 1; i >= 0; i--) {
      const fb = this.fireworkBursts[i];
      fb.life += dt;
      fb.group.position.set(
        fb.originECEF.x - camWC.x,
        fb.originECEF.y - camWC.y,
        fb.originECEF.z - camWC.z
      );

      const drag = fb.hold ? Math.pow(0.09, dt) : Math.pow(0.45, dt);
      const arr = fb.points.geometry.attributes.position.array;
      const colArr = fb.points.geometry.attributes.color.array;
      for (let j = 0; j < fb.velocities.length; j++) {
        const v = fb.velocities[j];
        v.multiplyScalar(drag);
        v.addScaledVector(fb.upVec, -12.5 * dt);
        const rp = fb.relPositions[j];
        rp.addScaledVector(v, dt * 1.8);
        arr[j * 3] = rp.x;
        arr[j * 3 + 1] = rp.y;
        arr[j * 3 + 2] = rp.z;

        if (fb.rainbowShift) {
          tmpCol.setRGB(fb.baseColors[j * 3], fb.baseColors[j * 3 + 1], fb.baseColors[j * 3 + 2]);
          tmpCol.getHSL(tmpHSL);
          tmpCol.setHSL((tmpHSL.h + fb.life * 0.42) % 1.0, 1.0, 0.62);
          colArr[j * 3] = tmpCol.r;
          colArr[j * 3 + 1] = tmpCol.g;
          colArr[j * 3 + 2] = tmpCol.b;
        }
      }
      fb.points.geometry.attributes.position.needsUpdate = true;
      if (fb.rainbowShift) fb.points.geometry.attributes.color.needsUpdate = true;
      fb.points.material.opacity = Math.max(0, 1.0 - Math.pow(fb.life / fb.maxLife, 1.75));

      if (fb.life >= fb.maxLife) {
        this.scene.remove(fb.group);
        fb.points.geometry.dispose();
        fb.points.material.dispose();
        this.fireworkBursts.splice(i, 1);
      }
    }

    // 6. Update Shooting Star Meteors in Floating-Origin Space
    if (Math.random() < dt * this.meteorRate * 0.35) {
      this.spawnWishShootingStar();
    }
    for (let i = this.meteors.length - 1; i >= 0; i--) {
      const mt = this.meteors[i];
      mt.life += dt;
      mt.curECEF.addScaledVector(mt.vel, dt);
      mt.history.unshift(mt.curECEF.clone());
      mt.history.pop();

      const arr = mt.line.geometry.attributes.position.array;
      for (let j = 0; j < mt.history.length; j++) {
        arr[j * 3] = mt.history[j].x - camWC.x;
        arr[j * 3 + 1] = mt.history[j].y - camWC.y;
        arr[j * 3 + 2] = mt.history[j].z - camWC.z;
      }
      mt.line.geometry.attributes.position.needsUpdate = true;
      mt.line.material.opacity = Math.max(0, 1 - mt.life / mt.maxLife);
      if (mt.life >= mt.maxLife) {
        this.scene.remove(mt.line);
        mt.line.geometry.dispose();
        mt.line.material.dispose();
        this.meteors.splice(i, 1);
      }
    }

    this.renderer.render(this.scene, this.camera);
    if (!this.firstFrameRendered) this.firstFrameRendered = true;
    if (this.onFirstFrameOnce) {
      const cb = this.onFirstFrameOnce;
      this.onFirstFrameOnce = null;
      cb({ mode: this.isFallbackGlobe ? 'single_webgl_globe' : 'full_3d' });
    }
    return { lat: geo.lat, lon: geo.lon, altitudeMeters: camHeight };
  }
}
