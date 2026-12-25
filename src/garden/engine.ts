import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { PORTALS, REALMS, realmAtT } from './data';
import { createGardenTextures, type GardenTextures } from './textures';
import {
  createLightShaftMaterial,
  createSkyMaterial,
  createWaterMaterial,
  createWaterfallMaterial,
  StorybookFinishShader,
} from './shaders';
import {
  buildAvatarMesh,
  buildBambooCluster,
  buildCollectible,
  buildCrystal,
  buildKoi,
  buildKoiBridge,
  buildLakesidePavilion,
  buildLotus,
  buildMoonGateWall,
  buildMoonPavilion,
  buildMossyBank,
  buildPortalArch,
  buildSakuraTree,
  buildStoneArchBridge,
  buildStoneLantern,
  buildSwan,
  buildThornHazard,
  buildWillowTree,
  buildWisteriaTree,
  createFloatingPetalGeometry,
  createSkyLanternGeometry,
  type AvatarRig,
} from './builders';
import { DEFAULT_AVATAR, getPaletteById, type AvatarConfig } from './rewards';

export type EngineMode = 'explore' | 'playing' | 'paused' | 'gameover' | 'victory';

export interface HudSnapshot {
  t: number;
  realmIndex: number;
  autoWalk: boolean;
  mode: EngineMode;
  score: number;
  lives: number;
  combo: number;
  maxCombo: number;
  orbs: number;
  crystals: number;
  totalCrystals: number;
  dashReady: number; // 0..1
  timeSec: number;
  damageFlash: number;
}

export interface RunFinishSummary {
  victory: boolean;
  score: number;
  orbs: number;
  crystals: number;
  totalCrystals: number;
  maxCombo: number;
  livesRemaining: number;
  timeSec: number;
}

export interface EngineCallbacks {
  onSnapshot: (snap: HudSnapshot) => void;
  onRealmVisit: (realmIndex: number) => void;
  onPortalCross: (label: string, realmIndex: number) => void;
  onCollect: (isCrystal: boolean, combo: number) => void;
  onDash: () => void;
  onHit: () => void;
  onRunFinish: (summary: RunFinishSummary) => void;
  onContextLost?: () => void;
}

const BASE_FOV = 56;
const TRAIL_POINTS: [number, number, number][] = [
  [0, 0.25, 10],
  [2.6, 0.25, -8],
  [-2.2, 0.25, -24],
  [1.4, 0.25, -42],
  [5.2, 0.25, -58],
  [0.2, 0.25, -76],
  [-4.4, 0.25, -94],
  [-0.6, 0.25, -112],
  [3.6, 0.25, -128],
  [0.0, 0.25, -148],
  [0.0, 0.25, -172],
];

interface ActiveCollectible {
  mesh: THREE.Group;
  t: number;
  lane: number;
  isCrystal: boolean;
  collected: boolean;
  worldPos: THREE.Vector3;
}

interface ActiveHazard {
  mesh: THREE.Group;
  t: number;
  laneBase: number;
  phase: number;
  amp: number;
  hitCooldown: number;
  worldPos: THREE.Vector3;
}

function detectSoftwareGl(gl: WebGLRenderingContext | WebGL2RenderingContext): boolean {
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (!ext) return false;
    const rendererStr = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '');
    return /swiftshader|llvmpipe|software|mesa offscreen|angle.*swift/i.test(rendererStr);
  } catch {
    return false;
  }
}

function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export class GardenEngine {
  private container: HTMLElement;
  private cb: EngineCallbacks;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private composer: EffectComposer | null = null;
  private bloomPass: UnrealBloomPass | null = null;
  private finishPass: ShaderPass | null = null;
  private envRT: THREE.WebGLRenderTarget | null = null;
  private textures: GardenTextures;
  private isSoftwareGl: boolean;
  private disposed = false;
  private rafId = 0;
  private afterDrawTimer = 0;

  // Lighting & Sky
  private hemiLight: THREE.HemisphereLight;
  private keyLight: THREE.DirectionalLight;
  private rimLight: THREE.DirectionalLight;
  private companionLight: THREE.PointLight;
  private sanctumLight: THREE.PointLight;
  private fog: THREE.FogExp2;
  private skyMat: THREE.ShaderMaterial;
  private waterMat: THREE.ShaderMaterial;
  private waterfallMat: THREE.ShaderMaterial;
  private portalVeils: THREE.ShaderMaterial[] = [];
  private lightShaftMats: THREE.ShaderMaterial[] = [];
  private moonMesh: THREE.Mesh;

  // Reusable color & vector temporaries (zero GC in render loop)
  private tmpColorA = new THREE.Color();
  private tmpColorB = new THREE.Color();
  private tmpVecA = new THREE.Vector3();
  private tmpVecB = new THREE.Vector3();
  private tmpVecC = new THREE.Vector3();
  private tmpRight = new THREE.Vector3();
  private tmpTan = new THREE.Vector3();
  private tmpUp = new THREE.Vector3(0, 1, 0);
  private tmpPos = new THREE.Vector3();
  private tmpLook = new THREE.Vector3();
  private tmpDummy = new THREE.Object3D();

  // Trail & Actors
  private curve: THREE.CatmullRomCurve3;
  private swans: { group: THREE.Group; cx: number; cz: number; rx: number; rz: number; speed: number; phase: number }[] = [];
  private koiList: { group: THREE.Group; tail: THREE.Mesh; cx: number; cz: number; r: number; speed: number; phase: number }[] = [];
  private floatingCrystals: { group: THREE.Group; baseY: number; phase: number }[] = [];

  // Instanced ambient layers
  private skyLanterns!: THREE.InstancedMesh;
  private skyLanternData: { x: number; y: number; z: number; baseY: number; speed: number; phase: number; scale: number; rot: number }[] = [];
  private waterPetals!: THREE.InstancedMesh;
  private waterPetalData: { x: number; z: number; phase: number; scale: number; rot: number }[] = [];

  // Particle systems
  private petals: THREE.Points;
  private petalPositions: Float32Array;
  private fireflies: THREE.Points;
  private fireflyPositions: Float32Array;
  private trailSparkles: THREE.Points;
  private trailSparklePos: Float32Array;
  private trailSparkleCursor = 0;
  private burstPoints!: THREE.Points;
  private burstPos!: Float32Array;
  private burstVel!: Float32Array;
  private burstLife!: Float32Array;
  private burstCursor = 0;
  private waterfallMist!: THREE.Points;
  private waterfallMistPos!: Float32Array;
  private waterfallMistOrigin = new THREE.Vector3();
  private sanctumMotes!: THREE.Points;
  private sanctumMotePos!: Float32Array;
  private sanctumMoteOrigin = new THREE.Vector3();

  // Avatar
  private avatarConfig: AvatarConfig;
  private avatarRig: AvatarRig;
  private avatarGroup = new THREE.Group();

  // Game objects
  private gameGroup = new THREE.Group();
  private collectibles: ActiveCollectible[] = [];
  private hazards: ActiveHazard[] = [];
  private totalCrystals = 12;

  // Runtime state
  private t = 0.015;
  private targetT = 0.015;
  private autoWalk = false;
  private lookYaw = 0;
  private lookPitch = 0;
  private targetLookYaw = 0;
  private targetLookPitch = 0;
  private dragging = false;
  private lastPointerX = 0;
  private lastPointerY = 0;
  private keys = new Set<string>();
  private lastRealm = 0;
  private lastPortalCrossed = -1;
  private lastSnapshotTime = 0;
  private clockPrev = performance.now();
  private elapsed = 0;

  // Game state
  private mode: EngineMode = 'explore';
  private lane = 0;
  private laneTarget = 0;
  private score = 0;
  private lives = 3;
  private combo = 1;
  private maxCombo = 1;
  private comboTimer = 0;
  private orbs = 0;
  private crystals = 0;
  private invulnTimer = 0;
  private dashTimer = 0;
  private dashCooldown = 0;
  private damageFlash = 0;
  private runTimeSec = 0;
  private currentFov = BASE_FOV;

  // Adaptive pixel ratio
  private slowFrames = 0;
  private maxDpr = 1.35;
  private shadowFrame = 0;

  // Listeners for cleanup
  private boundResize: () => void;
  private boundWheel: (e: WheelEvent) => void;
  private boundPointerDown: (e: PointerEvent) => void;
  private boundPointerMove: (e: PointerEvent) => void;
  private boundPointerUp: () => void;
  private boundKeyDown: (e: KeyboardEvent) => void;
  private boundKeyUp: (e: KeyboardEvent) => void;
  private boundContextLost: (e: Event) => void;

  constructor(container: HTMLElement, initialAvatar: AvatarConfig, callbacks: EngineCallbacks) {
    this.container = container;
    this.cb = callbacks;
    this.avatarConfig = { ...initialAvatar };

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);

    const canvas = document.createElement('canvas');
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    container.appendChild(canvas);

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
      alpha: false,
    });
    this.isSoftwareGl = detectSoftwareGl(this.renderer.getContext());
    this.maxDpr = this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.35);
    this.renderer.setPixelRatio(this.maxDpr);
    this.renderer.setSize(width, height, false);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.92;
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.shadowMap.needsUpdate = true;

    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.textures = createGardenTextures(maxAniso);

    this.scene = new THREE.Scene();
    this.fog = new THREE.FogExp2(REALMS[0].palette.fog, REALMS[0].palette.fogDensity);
    this.scene.fog = this.fog;
    this.scene.background = new THREE.Color(REALMS[0].palette.skyMid);

    // Subtle soft IBL so materials stay grounded and crisp (not washed out)
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRT.texture;
    this.scene.environmentIntensity = 0.24;
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(BASE_FOV, width / height, 0.25, 420);

    // Calmer, richer twilight 3-point lighting for clear silhouettes & contrast
    this.hemiLight = new THREE.HemisphereLight(0xc6d2ea, 0x32423a, 0.78);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xfff1e3, 1.38);
    this.keyLight.position.set(18, 34, 24);
    if (!this.isSoftwareGl) {
      this.keyLight.castShadow = true;
      this.keyLight.shadow.mapSize.set(1024, 1024);
      this.keyLight.shadow.camera.near = 6;
      this.keyLight.shadow.camera.far = 110;
      const d = 28;
      this.keyLight.shadow.camera.left = -d;
      this.keyLight.shadow.camera.right = d;
      this.keyLight.shadow.camera.top = d;
      this.keyLight.shadow.camera.bottom = -d;
      this.keyLight.shadow.bias = -0.0005;
      this.keyLight.shadow.normalBias = 0.03;
    }
    this.scene.add(this.keyLight);
    this.scene.add(this.keyLight.target);

    this.rimLight = new THREE.DirectionalLight(0xffd9f0, 0.72);
    this.rimLight.position.set(-22, 16, -60);
    this.scene.add(this.rimLight);

    // Subtle emissive local light pools (no shadow cost, short radius)
    const initPal = getPaletteById(this.avatarConfig.palette);
    this.companionLight = new THREE.PointLight(new THREE.Color(initPal.glow), 2.4, 16, 1.8);
    this.companionLight.position.set(0, 2.0, 6);
    this.scene.add(this.companionLight);

    this.sanctumLight = new THREE.PointLight(0xaee6ff, 2.8, 28, 1.6);
    this.sanctumLight.position.set(0, 4.5, -80);
    this.scene.add(this.sanctumLight);

    // Sky dome
    this.skyMat = createSkyMaterial();
    const sky = new THREE.Mesh(new THREE.SphereGeometry(280, 32, 20), this.skyMat);
    this.scene.add(sky);

    // Painted watercolor moon
    this.moonMesh = new THREE.Mesh(
      new THREE.CircleGeometry(14, 32),
      new THREE.MeshBasicMaterial({
        map: this.textures.moon,
        color: 0xfff7ea,
        transparent: true,
        fog: false,
      }),
    );
    this.moonMesh.position.set(18, 48, -210);
    this.scene.add(this.moonMesh);

    const moonHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.textures.glowSprite,
        color: 0xffeef6,
        transparent: true,
        opacity: 0.52,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      }),
    );
    moonHalo.scale.set(56, 56, 1);
    moonHalo.position.copy(this.moonMesh.position);
    this.scene.add(moonHalo);

    // Trail spline
    this.curve = new THREE.CatmullRomCurve3(TRAIL_POINTS.map(([x, y, z]) => new THREE.Vector3(x, y, z)));

    // Water plane with procedural normal map + GLSL Fresnel/caustics shader
    this.waterMat = createWaterMaterial(this.textures.waterNormal);
    const water = new THREE.Mesh(new THREE.PlaneGeometry(260, 290, 48, 52), this.waterMat);
    water.rotation.x = -Math.PI / 2;
    water.position.set(0, -0.05, -80);
    this.scene.add(water);

    this.waterfallMat = createWaterfallMaterial();

    // Build garden world
    this.buildTrailAndBanks();
    this.buildInstancedAtmosphere();
    this.buildLandmarks();
    this.buildActors();

    // Particles
    const { petals, petalPositions } = this.buildPetals();
    this.petals = petals;
    this.petalPositions = petalPositions;
    this.scene.add(this.petals);

    const { fireflies, fireflyPositions } = this.buildFireflies();
    this.fireflies = fireflies;
    this.fireflyPositions = fireflyPositions;
    this.scene.add(this.fireflies);

    const { sparkles, sparklePos } = this.buildTrailSparkles();
    this.trailSparkles = sparkles;
    this.trailSparklePos = sparklePos;
    this.scene.add(this.trailSparkles);

    this.buildBurstSystem();
    this.buildLandmarkParticles();

    // Avatar setup
    this.avatarRig = buildAvatarMesh(this.avatarConfig, this.textures);
    this.avatarGroup.add(this.avatarRig.root);
    this.scene.add(this.avatarGroup);
    this.scene.add(this.gameGroup);

    // Post-processing only on hardware GPUs (quarter-res selective bloom + cinema color grading)
    if (!this.isSoftwareGl) {
      this.composer = new EffectComposer(this.renderer);
      this.composer.addPass(new RenderPass(this.scene, this.camera));
      this.bloomPass = new UnrealBloomPass(
        new THREE.Vector2(Math.max(1, width >> 2), Math.max(1, height >> 2)),
        0.24,
        0.42,
        0.82,
      );
      this.composer.addPass(this.bloomPass);
      this.finishPass = new ShaderPass(StorybookFinishShader);
      this.composer.addPass(this.finishPass);
      this.composer.addPass(new OutputPass());
    }

    // Bind events
    this.boundResize = () => this.handleResize();
    this.boundWheel = (e: WheelEvent) => this.handleWheel(e);
    this.boundPointerDown = (e: PointerEvent) => this.handlePointerDown(e);
    this.boundPointerMove = (e: PointerEvent) => this.handlePointerMove(e);
    this.boundPointerUp = () => {
      this.dragging = false;
    };
    this.boundKeyDown = (e: KeyboardEvent) => this.handleKeyDown(e);
    this.boundKeyUp = (e: KeyboardEvent) => this.handleKeyUp(e);
    this.boundContextLost = (e: Event) => {
      e.preventDefault();
      this.cb.onContextLost?.();
    };

    window.addEventListener('resize', this.boundResize);
    canvas.addEventListener('wheel', this.boundWheel, { passive: false });
    canvas.addEventListener('pointerdown', this.boundPointerDown);
    window.addEventListener('pointermove', this.boundPointerMove);
    window.addEventListener('pointerup', this.boundPointerUp);
    window.addEventListener('keydown', this.boundKeyDown);
    window.addEventListener('keyup', this.boundKeyUp);
    canvas.addEventListener('webglcontextlost', this.boundContextLost);

    // Initialize position & start loop
    this.emitSnapshot(true);
    this.loop();
  }

  private buildTrailAndBanks(): void {
    const rng = seeded(42);
    const stoneMat = new THREE.MeshStandardMaterial({
      map: this.textures.stone,
      normalMap: this.textures.stoneNormal,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughnessMap: this.textures.stoneRoughness,
      color: 0xffffff,
      roughness: 1.0,
      metalness: 0.04,
    });
    const slabGeo = new THREE.CylinderGeometry(1.42, 1.62, 0.28, 7);

    // Stepping stones along the spline with per-instance tint variation
    const stoneCount = 92;
    const stoneInst = new THREE.InstancedMesh(slabGeo, stoneMat, stoneCount);
    const stoneTints = [0xc2bcb4, 0xb5afa7, 0xccc6be, 0xa8aba0, 0xbdb6ad];
    const dummy = new THREE.Object3D();
    for (let i = 0; i < stoneCount; i++) {
      const u = i / (stoneCount - 1);
      const pt = this.curve.getPointAt(u);
      const tan = this.curve.getTangentAt(u);
      const sideJitter = (rng() - 0.5) * 0.4;
      dummy.position.set(pt.x + sideJitter, 0.02, pt.z);
      dummy.rotation.set(0, Math.atan2(tan.x, tan.z) + (rng() - 0.5) * 0.35, 0);
      const sx = 1.02 + rng() * 0.38;
      const sz = 0.72 + rng() * 0.26;
      dummy.scale.set(sx, 1, sz);
      dummy.updateMatrix();
      stoneInst.setMatrixAt(i, dummy.matrix);
      this.tmpColorA.setHex(stoneTints[i % stoneTints.length]);
      stoneInst.setColorAt(i, this.tmpColorA);
    }
    stoneInst.receiveShadow = true;
    stoneInst.instanceMatrix.needsUpdate = true;
    if (stoneInst.instanceColor) stoneInst.instanceColor.needsUpdate = true;
    this.scene.add(stoneInst);

    // Richer mossy banks closer to the water edges with PBR normal map & per-instance tint
    const grassMat = new THREE.MeshStandardMaterial({
      map: this.textures.grass,
      normalMap: this.textures.grassNormal,
      normalScale: new THREE.Vector2(0.75, 0.75),
      color: 0xffffff,
      roughness: 0.94,
    });
    const grassTints = [0x4c704e, 0x426646, 0x567954, 0x47684b];
    const moundGeo = new THREE.SphereGeometry(1, 14, 10);
    const meadowSpots: { x: number; z: number; sx: number; sy: number; sz: number }[] = [];
    for (let i = 0; i < 42; i++) {
      const u = i / 41;
      const pt = this.curve.getPointAt(u);
      const side = i % 2 === 0 ? -1 : 1;
      const dist = 10.2 + rng() * 11;
      meadowSpots.push({
        x: pt.x + side * dist,
        z: pt.z + (rng() - 0.5) * 5,
        sx: 8.5 + rng() * 7.5,
        sy: 1.5 + rng() * 2.5,
        sz: 9 + rng() * 8,
      });
    }
    const moundInst = new THREE.InstancedMesh(moundGeo, grassMat, meadowSpots.length);
    for (let i = 0; i < meadowSpots.length; i++) {
      const m = meadowSpots[i];
      dummy.position.set(m.x, -0.45, m.z);
      dummy.rotation.set(0, rng() * Math.PI, 0);
      dummy.scale.set(m.sx, m.sy, m.sz);
      dummy.updateMatrix();
      moundInst.setMatrixAt(i, dummy.matrix);
      this.tmpColorA.setHex(grassTints[i % grassTints.length]);
      moundInst.setColorAt(i, this.tmpColorA);
    }
    moundInst.receiveShadow = true;
    moundInst.instanceMatrix.needsUpdate = true;
    if (moundInst.instanceColor) moundInst.instanceColor.needsUpdate = true;
    this.scene.add(moundInst);

    // Instanced garden flowers & grass tufts on the mossy banks
    const tuftGeo = new THREE.ConeGeometry(0.28, 0.72, 5);
    const tuftMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.82,
    });
    const tuftCount = 320;
    const tuftInst = new THREE.InstancedMesh(tuftGeo, tuftMat, tuftCount);
    const flowerPalette = [0xf29bc0, 0xffe2ee, 0xcab0eb, 0xf5b89e, 0x7eb588];
    for (let i = 0; i < tuftCount; i++) {
      const m = meadowSpots[i % meadowSpots.length];
      const ang = rng() * Math.PI * 2;
      const rad = rng() * 0.72;
      const x = m.x + Math.cos(ang) * m.sx * rad;
      const z = m.z + Math.sin(ang) * m.sz * rad;
      dummy.position.set(x, m.sy * 0.55 - 0.15, z);
      dummy.rotation.set(0, rng() * Math.PI, (rng() - 0.5) * 0.25);
      const sc = 0.65 + rng() * 0.85;
      dummy.scale.set(sc, sc * 0.82, sc);
      dummy.updateMatrix();
      tuftInst.setMatrixAt(i, dummy.matrix);
      this.tmpColorA.setHex(flowerPalette[i % flowerPalette.length]);
      tuftInst.setColorAt(i, this.tmpColorA);
    }
    tuftInst.instanceMatrix.needsUpdate = true;
    if (tuftInst.instanceColor) tuftInst.instanceColor.needsUpdate = true;
    this.scene.add(tuftInst);

    // Distant twilight woodland hills
    const hillMat = new THREE.MeshStandardMaterial({
      color: 0x3b445c,
      roughness: 1,
    });
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const dist = 128 + (i % 3) * 26;
      const hill = new THREE.Mesh(new THREE.SphereGeometry(28 + (i % 4) * 9, 14, 10), hillMat);
      hill.position.set(Math.cos(a) * dist, -4, -80 + Math.sin(a) * dist);
      hill.scale.set(1.5, 0.42 + (i % 3) * 0.12, 1.2);
      this.scene.add(hill);
    }

    // Lush side framing: leaning sakura boughs, wisteria, willows, mossy rocks & climbing flowers on BOTH sides!
    for (let i = 0; i < 28; i++) {
      const u = 0.015 + (i / 27) * 0.94;
      const pt = this.curve.getPointAt(u);
      const side = i % 2 === 0 ? -1 : 1;
      const x = pt.x + side * (6.2 + rng() * 3.8);
      const z = pt.z + (rng() - 0.5) * 3.4;
      const scale = 0.88 + rng() * 0.44;
      if (u > 0.37 && u < 0.62) {
        const tree = buildWisteriaTree(this.textures, 100 + i * 7, scale);
        tree.position.set(x, 0.15, z);
        this.scene.add(tree);
      } else if (i % 5 === 3) {
        const willow = buildWillowTree(this.textures, 440 + i * 9, scale * 0.95);
        willow.position.set(x, 0.1, z);
        this.scene.add(willow);
      } else if (u >= 0.62 && u < 0.84 && i % 4 === 0) {
        const bamboo = buildBambooCluster(200 + i * 11);
        bamboo.position.set(x, 0.15, z);
        this.scene.add(bamboo);
      } else {
        // Lean inward toward the water so pink sakura frames the sky clearly (Images 1, 2, 3)
        const tree = buildSakuraTree(this.textures, 300 + i * 13, scale, -side);
        tree.position.set(x, 0.15, z);
        this.scene.add(tree);
      }

      // Mossy boulders + lush shrubs + bright blossom clusters hugging both pond edges
      if (i % 2 === 0) {
        const bank = buildMossyBank(this.textures, 600 + i * 17, i % 4 === 0 ? 0xf29bc0 : 0xffd0e2);
        bank.position.set(pt.x + side * (4.6 + rng() * 1.4), -0.05, pt.z + (rng() - 0.5) * 2.5);
        bank.rotation.y = rng() * Math.PI * 2;
        this.scene.add(bank);
      }
    }

    // Warm carved stone lanterns closely lining the stepping path
    for (let i = 0; i < 18; i++) {
      const u = 0.03 + (i / 17) * 0.91;
      const pt = this.curve.getPointAt(u);
      const side = i % 2 === 0 ? -1 : 1;
      const lantern = buildStoneLantern(this.textures, 0.85 + rng() * 0.14);
      lantern.position.set(pt.x + side * 3.85, 0.02, pt.z);
      this.scene.add(lantern);
    }

    // Crisp veined lily pads & pink lotus flowers right in foreground pond edges
    const lotusTints = [0xf7a4c6, 0xffd6e6, 0xd9b8f5, 0xffc2b8];
    for (let i = 0; i < 42; i++) {
      const u = rng() * 0.95;
      const pt = this.curve.getPointAt(u);
      const side = rng() > 0.5 ? 1 : -1;
      const dist = 3.2 + rng() * 8.5;
      const lotus = buildLotus(this.textures, 0.58 + rng() * 0.56, lotusTints[i % lotusTints.length]);
      lotus.position.set(pt.x + side * dist, 0.03, pt.z + (rng() - 0.5) * 5);
      lotus.rotation.y = rng() * Math.PI * 2;
      this.scene.add(lotus);
    }
  }

  /**
   * High-impact, single-draw-call InstancedMesh layers:
   * - Glowing drifting sky lanterns floating overhead
   * - Shoreline swaying reeds framing pond edges
   * - Cupped sakura blossom petals floating on the water surface
   */
  private buildInstancedAtmosphere(): void {
    const rng = seeded(909);

    // 1. Floating glowing paper sky lanterns (54 instances)
    const lanternGeo = createSkyLanternGeometry();
    const lanternMat = new THREE.MeshStandardMaterial({
      color: 0xffebd0,
      emissive: 0xffb366,
      emissiveIntensity: 1.45,
      roughness: 0.45,
      metalness: 0.0,
    });
    const lanternCount = 54;
    this.skyLanterns = new THREE.InstancedMesh(lanternGeo, lanternMat, lanternCount);
    const lanternColors = [0xffd8a8, 0xffc09c, 0xffe4b8, 0xffbfd4];
    for (let i = 0; i < lanternCount; i++) {
      const u = rng() * 0.96;
      const pt = this.curve.getPointAt(u);
      const side = rng() > 0.5 ? 1 : -1;
      const x = pt.x + side * (5 + rng() * 24);
      const z = pt.z + (rng() - 0.5) * 18;
      const baseY = 4.2 + rng() * 14;
      const scale = 0.72 + rng() * 0.58;
      this.skyLanternData.push({
        x,
        y: baseY,
        z,
        baseY,
        speed: 0.25 + rng() * 0.35,
        phase: rng() * Math.PI * 2,
        scale,
        rot: rng() * Math.PI * 2,
      });
      this.tmpDummy.position.set(x, baseY, z);
      this.tmpDummy.scale.setScalar(scale);
      this.tmpDummy.rotation.set(0, this.skyLanternData[i].rot, 0);
      this.tmpDummy.updateMatrix();
      this.skyLanterns.setMatrixAt(i, this.tmpDummy.matrix);
      this.tmpColorA.setHex(lanternColors[i % lanternColors.length]);
      this.skyLanterns.setColorAt(i, this.tmpColorA);
    }
    this.skyLanterns.instanceMatrix.needsUpdate = true;
    if (this.skyLanterns.instanceColor) this.skyLanterns.instanceColor.needsUpdate = true;
    this.scene.add(this.skyLanterns);

    // 2. Shoreline reeds (180 instances)
    const reedGeo = new THREE.CylinderGeometry(0.018, 0.048, 1.55, 5);
    reedGeo.translate(0, 0.775, 0);
    const reedMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.8,
      metalness: 0.02,
    });
    const reedCount = 180;
    const reedInst = new THREE.InstancedMesh(reedGeo, reedMat, reedCount);
    const reedPalette = [0x4c7852, 0x5c8c62, 0x3f6949, 0x6c9662];
    for (let i = 0; i < reedCount; i++) {
      const u = rng() * 0.96;
      const pt = this.curve.getPointAt(u);
      const side = i % 2 === 0 ? -1 : 1;
      const dist = 3.5 + rng() * 3.8;
      this.tmpDummy.position.set(pt.x + side * dist, -0.08, pt.z + (rng() - 0.5) * 4);
      const hScale = 0.65 + rng() * 0.85;
      this.tmpDummy.scale.set(1, hScale, 1);
      this.tmpDummy.rotation.set((rng() - 0.5) * 0.2, rng() * Math.PI, (rng() - 0.5) * 0.22);
      this.tmpDummy.updateMatrix();
      reedInst.setMatrixAt(i, this.tmpDummy.matrix);
      this.tmpColorA.setHex(reedPalette[i % reedPalette.length]);
      reedInst.setColorAt(i, this.tmpColorA);
    }
    reedInst.instanceMatrix.needsUpdate = true;
    if (reedInst.instanceColor) reedInst.instanceColor.needsUpdate = true;
    this.scene.add(reedInst);

    // 3. Floating sakura blossom petals on the water surface (220 instances)
    const petalGeo = createFloatingPetalGeometry();
    const petalMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xd47ca0,
      emissiveIntensity: 0.14,
      roughness: 0.52,
      side: THREE.DoubleSide,
    });
    const wPetalCount = 220;
    this.waterPetals = new THREE.InstancedMesh(petalGeo, petalMat, wPetalCount);
    const wPetalTints = [0xffcbe0, 0xf7a4c6, 0xffe6f0, 0xe8b8e0];
    for (let i = 0; i < wPetalCount; i++) {
      const u = rng() * 0.96;
      const pt = this.curve.getPointAt(u);
      const side = rng() > 0.5 ? 1 : -1;
      const x = pt.x + side * (2.1 + rng() * 9.5);
      const z = pt.z + (rng() - 0.5) * 6;
      const scale = 0.72 + rng() * 0.85;
      const rot = rng() * Math.PI * 2;
      this.waterPetalData.push({ x, z, phase: rng() * Math.PI * 2, scale, rot });
      this.tmpDummy.position.set(x, 0.01, z);
      this.tmpDummy.scale.setScalar(scale);
      this.tmpDummy.rotation.set(0, rot, 0);
      this.tmpDummy.updateMatrix();
      this.waterPetals.setMatrixAt(i, this.tmpDummy.matrix);
      this.tmpColorA.setHex(wPetalTints[i % wPetalTints.length]);
      this.waterPetals.setColorAt(i, this.tmpColorA);
    }
    this.waterPetals.instanceMatrix.needsUpdate = true;
    if (this.waterPetals.instanceColor) this.waterPetals.instanceColor.needsUpdate = true;
    this.scene.add(this.waterPetals);
  }

  private buildLandmarks(): void {
    // 4 Iconic Vermilion Torii Portals framing the main trail
    for (const p of PORTALS) {
      const pt = this.curve.getPointAt(p.t);
      const tan = this.curve.getTangentAt(p.t);
      const realm = REALMS[p.entersRealm];
      const { group, veil } = buildPortalArch(this.textures, realm.palette.portalGlow);
      group.position.set(pt.x, 0, pt.z);
      group.rotation.y = Math.atan2(tan.x, tan.z);
      this.scene.add(group);
      this.portalVeils.push(veil);
    }

    // OPENING VIEW (Chapter I — Lily Trail): Both sides richly framed right from the start!
    const p1 = this.curve.getPointAt(0.065);
    const openingPavilion = buildLakesidePavilion(this.textures, 0.92);
    openingPavilion.position.set(p1.x + 8.6, 0, p1.z - 2.5);
    openingPavilion.rotation.y = -Math.PI * 0.34;
    this.scene.add(openingPavilion);

    const openingMoonGate = buildMoonGateWall(this.textures, 'circle', 0.85);
    openingMoonGate.position.set(p1.x - 9.2, 0, p1.z - 7);
    openingMoonGate.rotation.y = Math.PI * 0.38;
    this.scene.add(openingMoonGate);

    const openingStoneBridge = buildStoneArchBridge(this.textures, 0.82);
    openingStoneBridge.position.set(p1.x - 7.8, 0, p1.z - 2.2);
    openingStoneBridge.rotation.y = Math.PI * 0.42;
    this.scene.add(openingStoneBridge);

    // Chapter II: Moon Pavilion + Quatrefoil Flower-Arch Moon Gate Wall (Image 3!)
    const p2 = this.curve.getPointAt(0.28);
    const pavilion = buildMoonPavilion(this.textures);
    pavilion.position.set(p2.x + 11.2, 0.0, p2.z - 2);
    this.scene.add(pavilion);

    const pavBeamMat = createLightShaftMaterial('#ffe8d6', 0.09);
    const pavBeam = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 5.2, 22, 16, 1, true), pavBeamMat);
    pavBeam.position.set(p2.x + 11.2, 12.5, p2.z - 2);
    this.scene.add(pavBeam);
    this.lightShaftMats.push(pavBeamMat);

    const quatrefoilWall = buildMoonGateWall(this.textures, 'quatrefoil', 0.94);
    quatrefoilWall.position.set(p2.x - 10.6, 0, p2.z - 3.5);
    quatrefoilWall.rotation.y = Math.PI * 0.36;
    this.scene.add(quatrefoilWall);

    const swanBridge = buildStoneArchBridge(this.textures, 0.88);
    swanBridge.position.set(p2.x - 8.2, 0, p2.z + 0.5);
    swanBridge.rotation.y = Math.PI * 0.36;
    this.scene.add(swanBridge);

    // Chapter III: Luminous silky waterfall & hovering crystals + lakeside tea pavilion
    const p3 = this.curve.getPointAt(0.5);
    const cliff = new THREE.Mesh(
      new THREE.CylinderGeometry(7.5, 9.5, 16, 10),
      new THREE.MeshStandardMaterial({ map: this.textures.stone, color: 0x627378, roughness: 0.94 }),
    );
    cliff.position.set(p3.x - 15.5, 7, p3.z - 4);
    this.scene.add(cliff);

    const wf = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 13.5), this.waterfallMat);
    wf.position.set(p3.x - 9.4, 6.2, p3.z - 2.5);
    wf.rotation.y = Math.PI * 0.42;
    this.scene.add(wf);

    const wisteriaPav = buildLakesidePavilion(this.textures, 0.88);
    wisteriaPav.position.set(p3.x + 9.5, 0, p3.z - 1.5);
    wisteriaPav.rotation.y = -Math.PI * 0.42;
    this.scene.add(wisteriaPav);

    for (let i = 0; i < 6; i++) {
      const cry = buildCrystal(i % 2 === 0 ? 0x8aeaf5 : 0xcfb0f2, 0.8 + (i % 3) * 0.35);
      const ang = (i / 6) * Math.PI * 2;
      const baseY = 3.2 + (i % 3) * 1.4;
      cry.position.set(p3.x + Math.cos(ang) * 9.5, baseY, p3.z + Math.sin(ang) * 11);
      this.scene.add(cry);
      this.floatingCrystals.push({ group: cry, baseY, phase: i * 1.2 });
    }

    // Chapter IV: Iconic Vermilion Arched Koi Bridge + side tea pavilion (Image 1!)
    const p4 = this.curve.getPointAt(0.72);
    const bridge = buildKoiBridge(this.textures, 0.96);
    bridge.position.set(p4.x - 8.2, 0, p4.z - 1);
    bridge.rotation.y = Math.PI * 0.42;
    this.scene.add(bridge);

    const koiPav = buildLakesidePavilion(this.textures, 0.88);
    koiPav.position.set(p4.x + 9.4, 0, p4.z + 1.2);
    koiPav.rotation.y = -Math.PI * 0.38;
    this.scene.add(koiPav);

    // Chapter V: Celestial Giant Lotus Sanctum framed by twin moon-gate walls
    const endPt = this.curve.getPointAt(0.99);
    const dais = new THREE.Mesh(
      new THREE.CylinderGeometry(8.5, 9.8, 0.7, 24),
      new THREE.MeshStandardMaterial({
        map: this.textures.stone,
        color: 0xd6cfe0,
        emissive: 0x6c528a,
        emissiveIntensity: 0.14,
        roughness: 0.65,
      }),
    );
    dais.position.set(endPt.x, 0.2, endPt.z - 5);
    this.scene.add(dais);

    const giantLotus = buildLotus(this.textures, 3.6, 0xf7a8ce);
    giantLotus.position.set(endPt.x, 0.6, endPt.z - 5);
    this.scene.add(giantLotus);

    const sanctumBeamMat = createLightShaftMaterial('#f7dcf7', 0.14);
    const sanctumBeam = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 7.6, 30, 18, 1, true), sanctumBeamMat);
    sanctumBeam.position.set(endPt.x, 15.0, endPt.z - 5);
    this.scene.add(sanctumBeam);
    this.lightShaftMats.push(sanctumBeamMat);

    const sanctumGateL = buildMoonGateWall(this.textures, 'circle', 0.82);
    sanctumGateL.position.set(endPt.x - 11.5, 0, endPt.z - 4);
    sanctumGateL.rotation.y = Math.PI * 0.4;
    this.scene.add(sanctumGateL);

    const sanctumGateR = buildMoonGateWall(this.textures, 'quatrefoil', 0.82);
    sanctumGateR.position.set(endPt.x + 11.5, 0, endPt.z - 4);
    sanctumGateR.rotation.y = -Math.PI * 0.4;
    this.scene.add(sanctumGateR);

    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const obelisk = buildCrystal(0xd6b5f5, 1.9);
      obelisk.position.set(endPt.x + Math.cos(a) * 11, 2.4, endPt.z - 5 + Math.sin(a) * 11);
      this.scene.add(obelisk);
      this.floatingCrystals.push({ group: obelisk, baseY: 2.6, phase: i * 0.9 });
    }
  }

  private buildActors(): void {
    // Graceful white swans right in foreground Lily Trail AND Swan Lake!
    const p1 = this.curve.getPointAt(0.055);
    const p2 = this.curve.getPointAt(0.28);
    const swanSpecs = [
      { cx: p1.x + 4.8, cz: p1.z - 1.5, rx: 1.9, rz: 2.5, speed: 0.25, phase: 0.4, scale: 0.96 },
      { cx: p1.x - 4.5, cz: p1.z - 4.5, rx: 2.0, rz: 2.4, speed: 0.22, phase: 2.1, scale: 0.9 },
      { cx: p2.x - 5.2, cz: p2.z - 2.0, rx: 2.5, rz: 3.1, speed: 0.28, phase: 0, scale: 1.02 },
      { cx: p2.x + 5.6, cz: p2.z - 3.5, rx: 2.6, rz: 3.2, speed: 0.24, phase: 1.7, scale: 0.94 },
      { cx: p2.x - 4.8, cz: p2.z + 4.2, rx: 2.2, rz: 2.6, speed: 0.3, phase: 3.1, scale: 0.98 },
      { cx: p2.x + 4.9, cz: p2.z + 3.2, rx: 2.4, rz: 2.8, speed: 0.26, phase: 4.5, scale: 0.92 },
    ];
    for (const s of swanSpecs) {
      const swan = buildSwan();
      swan.scale.setScalar(s.scale);
      this.scene.add(swan);
      this.swans.push({
        group: swan,
        cx: s.cx,
        cz: s.cz,
        rx: s.rx,
        rz: s.rz,
        speed: s.speed,
        phase: s.phase,
      });
    }

    // Bright calico koi swimming clearly right beside the path in Opening View & Koi Bridge (Image 1!)
    const p4 = this.curve.getPointAt(0.72);
    const koiZones = [
      { pt: p1, ox: -4.2, oz: 1.5, r: 1.7 },
      { pt: p1, ox: 4.0, oz: 2.5, r: 1.9 },
      { pt: p1, ox: -3.2, oz: -2.5, r: 1.5 },
      { pt: p1, ox: 3.6, oz: -4.8, r: 1.8 },
      { pt: p4, ox: -5.0, oz: -2.0, r: 2.2 },
      { pt: p4, ox: 4.6, oz: -1.5, r: 2.4 },
      { pt: p4, ox: -4.2, oz: 2.8, r: 2.0 },
      { pt: p4, ox: 4.2, oz: 2.4, r: 2.1 },
      { pt: p4, ox: -5.8, oz: 0.2, r: 2.5 },
      { pt: p4, ox: 5.4, oz: -4.0, r: 2.3 },
      { pt: p4, ox: 3.8, oz: 4.8, r: 1.9 },
    ];
    koiZones.forEach((z, i) => {
      const { group, tail } = buildKoi(this.textures, i);
      group.scale.setScalar(0.96 + (i % 3) * 0.16);
      this.scene.add(group);
      this.koiList.push({
        group,
        tail,
        cx: z.pt.x + z.ox,
        cz: z.pt.z + z.oz,
        r: z.r,
        speed: 0.62 + (i % 3) * 0.16,
        phase: i * 0.9,
      });
    });
  }

  private buildPetals(): { petals: THREE.Points; petalPositions: Float32Array } {
    const count = 190;
    const rng = seeded(777);
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rng() - 0.5) * 42;
      pos[i * 3 + 1] = rng() * 14 + 0.5;
      pos[i * 3 + 2] = 12 - rng() * 190;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      map: this.textures.petalSprite,
      color: 0xffd2e4,
      size: 0.72,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
    });
    return { petals: new THREE.Points(geo, mat), petalPositions: pos };
  }

  private buildFireflies(): { fireflies: THREE.Points; fireflyPositions: Float32Array } {
    const count = 160;
    const rng = seeded(888);
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rng() - 0.5) * 40;
      pos[i * 3 + 1] = rng() * 8 + 0.8;
      pos[i * 3 + 2] = 12 - rng() * 188;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      map: this.textures.starSprite,
      color: 0xfff5c9,
      size: 0.64,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    return { fireflies: new THREE.Points(geo, mat), fireflyPositions: pos };
  }

  private buildTrailSparkles(): { sparkles: THREE.Points; sparklePos: Float32Array } {
    const count = 64;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3 + 1] = -50;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      map: this.textures.starSprite,
      color: 0xffe6a6,
      size: 0.58,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    return { sparkles: new THREE.Points(geo, mat), sparklePos: pos };
  }

  private buildBurstSystem(): void {
    const count = 72;
    this.burstPos = new Float32Array(count * 3);
    this.burstVel = new Float32Array(count * 3);
    this.burstLife = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      this.burstPos[i * 3 + 1] = -999;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.burstPos, 3));
    const mat = new THREE.PointsMaterial({
      map: this.textures.starSprite,
      color: 0xfff0c4,
      size: 0.78,
      transparent: true,
      opacity: 0.96,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.burstPoints = new THREE.Points(geo, mat);
    this.scene.add(this.burstPoints);
  }

  private emitBurst(origin: THREE.Vector3, count: number, colorHex: number): void {
    const mat = this.burstPoints.material as THREE.PointsMaterial;
    mat.color.setHex(colorHex);
    const total = this.burstLife.length;
    for (let i = 0; i < count; i++) {
      const idx = this.burstCursor % total;
      this.burstCursor++;
      const i3 = idx * 3;
      this.burstPos[i3] = origin.x;
      this.burstPos[i3 + 1] = origin.y;
      this.burstPos[i3 + 2] = origin.z;
      const theta = Math.random() * Math.PI * 2;
      const up = 0.4 + Math.random() * 1.4;
      const spd = 1.6 + Math.random() * 2.8;
      this.burstVel[i3] = Math.cos(theta) * spd;
      this.burstVel[i3 + 1] = up * spd * 0.7;
      this.burstVel[i3 + 2] = Math.sin(theta) * spd;
      this.burstLife[idx] = 0.55 + Math.random() * 0.35;
    }
    (this.burstPoints.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
  }

  private buildLandmarkParticles(): void {
    const rng = seeded(1234);
    // Chapter III waterfall mist puffs
    const p3 = this.curve.getPointAt(0.5);
    this.waterfallMistOrigin.set(p3.x - 9.0, 0.3, p3.z - 2.5);
    const mistCount = 65;
    this.waterfallMistPos = new Float32Array(mistCount * 3);
    for (let i = 0; i < mistCount; i++) {
      this.waterfallMistPos[i * 3] = this.waterfallMistOrigin.x + (rng() - 0.5) * 6.5;
      this.waterfallMistPos[i * 3 + 1] = rng() * 3.8;
      this.waterfallMistPos[i * 3 + 2] = this.waterfallMistOrigin.z + (rng() - 0.5) * 4.5;
    }
    const mistGeo = new THREE.BufferGeometry();
    mistGeo.setAttribute('position', new THREE.BufferAttribute(this.waterfallMistPos, 3));
    const mistMat = new THREE.PointsMaterial({
      map: this.textures.glowSprite,
      color: 0xdff8ff,
      size: 2.1,
      transparent: true,
      opacity: 0.28,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.waterfallMist = new THREE.Points(mistGeo, mistMat);
    this.scene.add(this.waterfallMist);

    // Chapter V celestial rising motes around giant lotus
    const endPt = this.curve.getPointAt(0.99);
    this.sanctumMoteOrigin.set(endPt.x, 0.6, endPt.z - 5);
    const moteCount = 85;
    this.sanctumMotePos = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      const a = rng() * Math.PI * 2;
      const r = 1.5 + rng() * 10.5;
      this.sanctumMotePos[i * 3] = this.sanctumMoteOrigin.x + Math.cos(a) * r;
      this.sanctumMotePos[i * 3 + 1] = rng() * 16;
      this.sanctumMotePos[i * 3 + 2] = this.sanctumMoteOrigin.z + Math.sin(a) * r;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(this.sanctumMotePos, 3));
    const moteMat = new THREE.PointsMaterial({
      map: this.textures.starSprite,
      color: 0xf7e2ff,
      size: 0.72,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.sanctumMotes = new THREE.Points(moteGeo, moteMat);
    this.scene.add(this.sanctumMotes);
  }

  public updateAvatar(config: AvatarConfig): void {
    this.avatarConfig = { ...config };
    this.avatarGroup.remove(this.avatarRig.root);
    this.avatarRig = buildAvatarMesh(this.avatarConfig, this.textures);
    this.avatarGroup.add(this.avatarRig.root);
    const mat = this.trailSparkles.material as THREE.PointsMaterial;
    mat.color.setHex(this.avatarRig.trailColor);
    mat.map = this.avatarConfig.trail === 'petals' ? this.textures.petalSprite : this.textures.starSprite;
    mat.needsUpdate = true;
    const pal = getPaletteById(this.avatarConfig.palette);
    this.companionLight.color.set(pal.glow);
  }

  public jumpToT(nextT: number): void {
    const clamped = Math.max(0.01, Math.min(0.99, nextT));
    this.targetT = clamped;
    this.t = clamped;
    this.emitSnapshot(true);
  }

  public setAutoWalk(enabled: boolean): void {
    this.autoWalk = enabled;
    this.emitSnapshot(true);
  }

  public startGame(): void {
    this.clearGameObjects();
    this.mode = 'playing';
    this.t = 0.02;
    this.targetT = 0.02;
    this.lane = 0;
    this.laneTarget = 0;
    this.score = 0;
    this.lives = 3;
    this.combo = 1;
    this.maxCombo = 1;
    this.comboTimer = 0;
    this.orbs = 0;
    this.crystals = 0;
    this.invulnTimer = 0;
    this.dashTimer = 0;
    this.dashCooldown = 0;
    this.damageFlash = 0;
    this.runTimeSec = 0;
    this.autoWalk = false;
    this.populateGameCourse();
    this.emitSnapshot(true);
  }

  public pauseGame(): void {
    if (this.mode === 'playing') {
      this.mode = 'paused';
      this.emitSnapshot(true);
    }
  }

  public resumeGame(): void {
    if (this.mode === 'paused') {
      this.mode = 'playing';
      this.clockPrev = performance.now();
      this.emitSnapshot(true);
    }
  }

  public exitToExplore(): void {
    this.clearGameObjects();
    this.mode = 'explore';
    this.damageFlash = 0;
    this.currentFov = BASE_FOV;
    this.camera.fov = BASE_FOV;
    this.camera.updateProjectionMatrix();
    this.emitSnapshot(true);
  }

  public triggerDash(): void {
    if (this.mode !== 'playing' || this.dashCooldown > 0) return;
    this.dashTimer = 0.34;
    this.dashCooldown = 1.65;
    this.invulnTimer = Math.max(this.invulnTimer, 0.38);
    this.emitBurst(this.avatarGroup.position, 18, this.avatarRig.trailColor);
    this.cb.onDash();
  }

  private clearGameObjects(): void {
    while (this.gameGroup.children.length > 0) {
      this.gameGroup.remove(this.gameGroup.children[0]);
    }
    this.collectibles = [];
    this.hazards = [];
  }

  private populateGameCourse(): void {
    const rng = seeded(2026);
    const lanes = [-1.85, 0, 1.85];

    // 36 glowing lantern orbs along the trail
    for (let i = 0; i < 36; i++) {
      const u = 0.055 + (i / 35) * 0.89;
      const lane = lanes[Math.floor(rng() * lanes.length)];
      const mesh = buildCollectible(false, this.textures);
      const pt = this.curve.getPointAt(u);
      const tan = this.curve.getTangentAt(u);
      this.tmpRight.crossVectors(tan, this.tmpUp).normalize();
      const wp = pt.clone().addScaledVector(this.tmpRight, lane);
      wp.y = 1.25;
      mesh.position.copy(wp);
      this.gameGroup.add(mesh);
      this.collectibles.push({ mesh, t: u, lane, isCrystal: false, collected: false, worldPos: wp });
    }

    // 12 rare singing crystals
    for (let i = 0; i < this.totalCrystals; i++) {
      const u = 0.08 + (i / (this.totalCrystals - 1)) * 0.86;
      const lane = lanes[(i + 1) % 3];
      const mesh = buildCollectible(true, this.textures);
      const pt = this.curve.getPointAt(u);
      const tan = this.curve.getTangentAt(u);
      this.tmpRight.crossVectors(tan, this.tmpUp).normalize();
      const wp = pt.clone().addScaledVector(this.tmpRight, lane);
      wp.y = 1.5;
      mesh.position.copy(wp);
      this.gameGroup.add(mesh);
      this.collectibles.push({ mesh, t: u, lane, isCrystal: true, collected: false, worldPos: wp });
    }

    // 15 swaying bramble thorn hazards with fair clearance
    for (let i = 0; i < 15; i++) {
      const u = 0.1 + (i / 14) * 0.82;
      const laneBase = lanes[i % 3];
      const mesh = buildThornHazard();
      const pt = this.curve.getPointAt(u);
      mesh.position.copy(pt);
      this.gameGroup.add(mesh);
      this.hazards.push({
        mesh,
        t: u,
        laneBase,
        phase: rng() * Math.PI * 2,
        amp: i % 2 === 0 ? 1.05 : 0.45,
        hitCooldown: 0,
        worldPos: pt.clone(),
      });
    }
  }

  private handleResize(): void {
    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
    if (this.composer) {
      this.composer.setSize(width, height);
    }
    if (this.bloomPass) {
      this.bloomPass.resolution.set(Math.max(1, width >> 2), Math.max(1, height >> 2));
    }
  }

  private handleWheel(e: WheelEvent): void {
    if (this.mode !== 'explore') return;
    e.preventDefault();
    this.autoWalk = false;
    this.targetT = Math.max(0.01, Math.min(0.99, this.targetT + e.deltaY * 0.00024));
  }

  private handlePointerDown(e: PointerEvent): void {
    this.dragging = true;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
  }

  private handlePointerMove(e: PointerEvent): void {
    if (!this.dragging) return;
    const dx = e.clientX - this.lastPointerX;
    const dy = e.clientY - this.lastPointerY;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
    if (this.mode === 'explore') {
      this.targetLookYaw = Math.max(-0.55, Math.min(0.55, this.targetLookYaw - dx * 0.003));
      this.targetLookPitch = Math.max(-0.22, Math.min(0.28, this.targetLookPitch - dy * 0.002));
    } else if (this.mode === 'playing') {
      this.laneTarget = Math.max(-2.1, Math.min(2.1, this.laneTarget + dx * 0.012));
    }
  }

  private handleKeyDown(e: KeyboardEvent): void {
    const k = e.key.toLowerCase();
    this.keys.add(k);
    if (this.mode === 'playing') {
      if (k === ' ' || k === 'shift') {
        e.preventDefault();
        this.triggerDash();
      } else if (k === 'escape' || k === 'p') {
        this.pauseGame();
      }
    } else if (this.mode === 'paused' && (k === 'escape' || k === 'p')) {
      this.resumeGame();
    }
  }

  private handleKeyUp(e: KeyboardEvent): void {
    this.keys.delete(e.key.toLowerCase());
  }

  private emitSnapshot(force = false): void {
    const now = performance.now();
    if (!force && now - this.lastSnapshotTime < 85) return;
    this.lastSnapshotTime = now;
    this.cb.onSnapshot({
      t: this.t,
      realmIndex: realmAtT(this.t),
      autoWalk: this.autoWalk,
      mode: this.mode,
      score: this.score,
      lives: this.lives,
      combo: this.combo,
      maxCombo: this.maxCombo,
      orbs: this.orbs,
      crystals: this.crystals,
      totalCrystals: this.totalCrystals,
      dashReady: Math.max(0, Math.min(1, 1 - this.dashCooldown / 1.65)),
      timeSec: this.runTimeSec,
      damageFlash: this.damageFlash,
    });
  }

  private updatePalette(dt: number): void {
    const rIdx = realmAtT(this.t);
    const pal = REALMS[rIdx].palette;
    const k = 1 - Math.exp(-dt * 2.2);

    this.skyMat.uniforms.uTop.value.lerp(this.tmpColorA.set(pal.skyTop), k);
    this.skyMat.uniforms.uMid.value.lerp(this.tmpColorA.set(pal.skyMid), k);
    this.skyMat.uniforms.uHorizon.value.lerp(this.tmpColorA.set(pal.skyHorizon), k);
    this.skyMat.uniforms.uAuroraA.value.lerp(this.tmpColorA.set(pal.auroraA), k);
    this.skyMat.uniforms.uAuroraB.value.lerp(this.tmpColorA.set(pal.auroraB), k);

    this.fog.color.lerp(this.tmpColorA.set(pal.fog), k);
    this.fog.density += (pal.fogDensity - this.fog.density) * k;
    (this.scene.background as THREE.Color).lerp(this.tmpColorA.set(pal.skyMid), k);

    this.waterMat.uniforms.uDeep.value.lerp(this.tmpColorA.set(pal.waterDeep), k);
    this.waterMat.uniforms.uShallow.value.lerp(this.tmpColorA.set(pal.waterShallow), k);
    this.waterMat.uniforms.uGlow.value.lerp(this.tmpColorA.set(pal.waterGlow), k);
    this.waterMat.uniforms.uSkyHorizon.value.lerp(this.tmpColorA.set(pal.skyHorizon), k);
    this.waterMat.uniforms.uSkyTop.value.lerp(this.tmpColorA.set(pal.skyTop), k);
    this.waterMat.uniforms.uAurora.value.lerp(this.tmpColorA.set(pal.auroraA), k);
    this.waterMat.uniforms.uMoonColor.value.lerp(this.tmpColorA.set(pal.moonColor), k);

    this.hemiLight.color.lerp(this.tmpColorA.set(pal.hemiSky), k);
    this.hemiLight.groundColor.lerp(this.tmpColorA.set(pal.hemiGround), k);
    this.keyLight.color.lerp(this.tmpColorA.set(pal.keyColor), k);
    this.keyLight.intensity += (pal.keyIntensity - this.keyLight.intensity) * k;
    (this.moonMesh.material as THREE.MeshBasicMaterial).color.lerp(this.tmpColorA.set(pal.moonColor), k);

    // Subtle per-realm color grading shift
    if (this.finishPass) {
      const shadowGrades = [
        [0.95, 0.92, 1.03], // Lily Trail: cool twilight lilac
        [0.96, 0.90, 1.04], // Swan Lake: rose-violet velvet
        [0.88, 0.97, 1.05], // Wisteria: bioluminescent teal shadow
        [0.96, 0.92, 0.95], // Koi Bridge: lantern wood warmth
        [0.94, 0.89, 1.06], // Sanctum: celestial indigo
      ];
      const hiGrades = [
        [1.04, 0.99, 0.96],
        [1.06, 0.98, 1.01],
        [0.96, 1.04, 1.04],
        [1.07, 0.98, 0.92],
        [1.04, 0.97, 1.05],
      ];
      const sg = shadowGrades[rIdx] || shadowGrades[0];
      const hg = hiGrades[rIdx] || hiGrades[0];
      this.finishPass.uniforms.uShadowTint.value.lerp(this.tmpColorB.setRGB(sg[0], sg[1], sg[2]), k);
      this.finishPass.uniforms.uHighlightTint.value.lerp(this.tmpColorB.setRGB(hg[0], hg[1], hg[2]), k);
    }

    // Reposition ambient landmark accent light smoothly between Wisteria Waterfall & Lotus Sanctum
    const sanctumPt = rIdx >= 3 ? this.sanctumMoteOrigin : this.waterfallMistOrigin;
    this.sanctumLight.position.lerp(this.tmpVecC.set(sanctumPt.x, 4.5, sanctumPt.z), k * 0.6);
    this.sanctumLight.color.lerp(this.tmpColorA.set(rIdx >= 3 ? '#e4b8ff' : '#9eeeff'), k);

    if (rIdx !== this.lastRealm) {
      this.lastRealm = rIdx;
      this.cb.onRealmVisit(rIdx);
    }

    for (let i = 0; i < PORTALS.length; i++) {
      if (Math.abs(this.t - PORTALS[i].t) < 0.015 && this.lastPortalCrossed !== i) {
        this.lastPortalCrossed = i;
        this.cb.onPortalCross(PORTALS[i].label, PORTALS[i].entersRealm);
      }
    }
    if (this.lastPortalCrossed >= 0 && Math.abs(this.t - PORTALS[this.lastPortalCrossed].t) > 0.06) {
      this.lastPortalCrossed = -1;
    }
  }

  private stepGameplay(dt: number): void {
    this.runTimeSec += dt;
    this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    this.dashCooldown = Math.max(0, this.dashCooldown - dt);
    this.dashTimer = Math.max(0, this.dashTimer - dt);
    this.damageFlash = Math.max(0, this.damageFlash - dt * 2.8);

    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.combo = 1;
    }

    const left = this.keys.has('arrowleft') || this.keys.has('a');
    const right = this.keys.has('arrowright') || this.keys.has('d');
    if (left) this.laneTarget -= dt * 4.8;
    if (right) this.laneTarget += dt * 4.8;
    this.laneTarget = Math.max(-2.1, Math.min(2.1, this.laneTarget));
    this.lane += (this.laneTarget - this.lane) * (1 - Math.exp(-dt * 11));

    const speed = this.dashTimer > 0 ? 0.056 : 0.025 + this.t * 0.008;
    this.t = Math.min(0.99, this.t + dt * speed);
    this.targetT = this.t;

    // Avatar world pos
    const pt = this.curve.getPointAt(this.t, this.tmpVecA);
    const tan = this.curve.getTangentAt(this.t, this.tmpTan);
    this.tmpRight.crossVectors(tan, this.tmpUp).normalize();
    this.tmpVecB.copy(pt).addScaledVector(this.tmpRight, this.lane);
    this.tmpVecB.y = 0.72 + Math.sin(this.elapsed * 5.2) * 0.14;

    // Check collectibles
    for (const c of this.collectibles) {
      if (c.collected) continue;
      c.mesh.rotation.y += dt * (c.isCrystal ? 2.4 : 1.4);
      c.mesh.position.y = (c.isCrystal ? 1.5 : 1.25) + Math.sin(this.elapsed * 3.0 + c.t * 40) * 0.16;
      if (Math.abs(c.t - this.t) < 0.028) {
        const dist = c.worldPos.distanceTo(this.tmpVecB);
        if (dist < (this.dashTimer > 0 ? 2.1 : 1.45)) {
          c.collected = true;
          c.mesh.visible = false;
          if (c.isCrystal) {
            this.crystals++;
            this.score += 65 * this.combo;
          } else {
            this.orbs++;
            this.score += 20 * this.combo;
          }
          this.combo = Math.min(5, this.combo + 1);
          this.maxCombo = Math.max(this.maxCombo, this.combo);
          this.comboTimer = 3.2;
          this.emitBurst(c.worldPos, c.isCrystal ? 22 : 12, c.isCrystal ? 0x8ef4ff : 0xffd68e);
          this.cb.onCollect(c.isCrystal, this.combo);
        }
      }
    }

    // Check hazards
    for (const h of this.hazards) {
      h.hitCooldown = Math.max(0, h.hitCooldown - dt);
      const hp = this.curve.getPointAt(h.t, this.tmpVecC);
      const hTan = this.curve.getTangentAt(h.t);
      const sway = Math.sin(this.elapsed * 1.9 + h.phase) * h.amp;
      h.worldPos.set(hp.x, 0.08, hp.z);
      const rx = -hTan.z;
      const rz = hTan.x;
      const rLen = Math.hypot(rx, rz) || 1;
      h.worldPos.x += (rx / rLen) * (h.laneBase + sway);
      h.worldPos.z += (rz / rLen) * (h.laneBase + sway);
      h.mesh.position.copy(h.worldPos);
      h.mesh.rotation.y += dt * 0.85;

      if (this.invulnTimer <= 0 && h.hitCooldown <= 0 && Math.abs(h.t - this.t) < 0.024) {
        const dx = h.worldPos.x - this.tmpVecB.x;
        const dz = h.worldPos.z - this.tmpVecB.z;
        if (dx * dx + dz * dz < 1.15 * 1.15) {
          this.lives = Math.max(0, this.lives - 1);
          this.combo = 1;
          this.invulnTimer = 1.4;
          h.hitCooldown = 1.2;
          this.damageFlash = 1;
          this.cb.onHit();
          if (this.lives <= 0) {
            this.mode = 'gameover';
            this.emitSnapshot(true);
            this.cb.onRunFinish({
              victory: false,
              score: this.score,
              orbs: this.orbs,
              crystals: this.crystals,
              totalCrystals: this.totalCrystals,
              maxCombo: this.maxCombo,
              livesRemaining: 0,
              timeSec: this.runTimeSec,
            });
            return;
          }
        }
      }
    }

    if (this.t >= 0.985) {
      this.mode = 'victory';
      this.score += this.lives * 80;
      this.emitSnapshot(true);
      this.cb.onRunFinish({
        victory: true,
        score: this.score,
        orbs: this.orbs,
        crystals: this.crystals,
        totalCrystals: this.totalCrystals,
        maxCombo: this.maxCombo,
        livesRemaining: this.lives,
        timeSec: this.runTimeSec,
      });
    }
  }

  private stepExplore(dt: number): void {
    const fwd = this.keys.has('arrowup') || this.keys.has('w');
    const back = this.keys.has('arrowdown') || this.keys.has('s');
    if (fwd) {
      this.autoWalk = false;
      this.targetT += dt * 0.04;
    } else if (back) {
      this.autoWalk = false;
      this.targetT -= dt * 0.04;
    } else if (this.autoWalk) {
      this.targetT += dt * 0.017;
      if (this.targetT >= 0.99) this.autoWalk = false;
    }
    this.targetT = Math.max(0.01, Math.min(0.99, this.targetT));
    this.t += (this.targetT - this.t) * (1 - Math.exp(-dt * 4.5));
    this.lookYaw += (this.targetLookYaw - this.lookYaw) * (1 - Math.exp(-dt * 6));
    this.lookPitch += (this.targetLookPitch - this.lookPitch) * (1 - Math.exp(-dt * 6));
    if (!this.dragging) {
      this.targetLookYaw *= 1 - Math.min(0.5, dt * 1.2);
      this.targetLookPitch *= 1 - Math.min(0.5, dt * 1.2);
    }
  }

  private updateCameraAndAvatar(dt: number): void {
    const pt = this.curve.getPointAt(this.t, this.tmpPos);
    const tan = this.curve.getTangentAt(this.t, this.tmpTan);
    this.tmpRight.crossVectors(tan, this.tmpUp).normalize();

    if (this.mode === 'playing' || this.mode === 'paused') {
      const avX = pt.x + this.tmpRight.x * this.lane;
      const avZ = pt.z + this.tmpRight.z * this.lane;
      const avY = 0.65 + Math.sin(this.elapsed * 5.2) * 0.14;
      this.avatarGroup.position.set(avX, avY, avZ);
      this.avatarGroup.rotation.y = Math.atan2(-tan.x, -tan.z);
      this.avatarGroup.rotation.z = -(this.laneTarget - this.lane) * 0.18;
      this.avatarGroup.visible = this.invulnTimer <= 0 || Math.floor(this.elapsed * 16) % 2 === 0;

      // Smooth chase camera
      this.tmpVecA.copy(pt).addScaledVector(tan, -7.2).addScaledVector(this.tmpRight, this.lane * 0.45);
      this.tmpVecA.y = 4.25;
      this.camera.position.lerp(this.tmpVecA, 1 - Math.exp(-dt * 7));
      this.tmpLook.copy(this.avatarGroup.position).addScaledVector(tan, 5.5);
      this.tmpLook.y = 1.65;
      this.camera.lookAt(this.tmpLook);

      const targetFov = this.dashTimer > 0 ? BASE_FOV + 8 : BASE_FOV + 2;
      this.currentFov += (targetFov - this.currentFov) * (1 - Math.exp(-dt * 6));
      if (Math.abs(this.camera.fov - this.currentFov) > 0.05) {
        this.camera.fov = this.currentFov;
        this.camera.updateProjectionMatrix();
      }
    } else {
      // Explore mode: companion spirit avatar glides softly ahead of the camera!
      const aheadT = Math.min(0.995, this.t + 0.022);
      const aPt = this.curve.getPointAt(aheadT, this.tmpVecA);
      const aTan = this.curve.getTangentAt(aheadT, this.tmpVecC);
      this.avatarGroup.position.set(
        aPt.x + Math.sin(this.elapsed * 1.1) * 0.55,
        1.15 + Math.sin(this.elapsed * 2.4) * 0.18,
        aPt.z,
      );
      this.avatarGroup.rotation.y = Math.atan2(-aTan.x, -aTan.z) + Math.sin(this.elapsed * 0.8) * 0.12;
      this.avatarGroup.rotation.z = Math.sin(this.elapsed * 1.4) * 0.06;
      this.avatarGroup.visible = true;

      this.tmpVecB.set(pt.x, 3.35, pt.z).addScaledVector(tan, -4.5);
      this.camera.position.lerp(this.tmpVecB, 1 - Math.exp(-dt * 4.5));
      this.tmpLook.copy(pt).addScaledVector(tan, 12);
      this.tmpLook.x += Math.sin(this.lookYaw) * 8;
      this.tmpLook.y = 2.6 + Math.sin(this.lookPitch) * 5;
      this.camera.lookAt(this.tmpLook);

      if (Math.abs(this.camera.fov - BASE_FOV) > 0.1) {
        this.camera.fov += (BASE_FOV - this.camera.fov) * (1 - Math.exp(-dt * 5));
        this.camera.updateProjectionMatrix();
      }
    }

    // Flap avatar wings smoothly
    const flapSpeed = this.mode === 'playing' ? (this.dashTimer > 0 ? 15 : 8.5) : 4.2;
    const flap = Math.sin(this.elapsed * flapSpeed) * 0.34;
    this.avatarRig.wingL.rotation.z = -flap;
    this.avatarRig.wingR.rotation.z = flap;

    // Follow avatar with soft emissive companion PointLight & water reflection pool
    this.companionLight.position.set(
      this.avatarGroup.position.x,
      this.avatarGroup.position.y + 1.1,
      this.avatarGroup.position.z,
    );
    this.waterMat.uniforms.uLanternGlow.value.copy(this.avatarGroup.position);

    // Follow active player area with directional shadow frustum for crisp nearby shadows
    if (!this.isSoftwareGl) {
      this.keyLight.target.position.set(pt.x, 0, pt.z - 8);
      this.keyLight.position.set(pt.x + 18, 30, pt.z + 14);
      this.keyLight.target.updateMatrixWorld();
    }

    // Emit sparkle trail behind avatar
    if (this.trailSparkleCursor >= 0) {
      const i3 = (this.trailSparkleCursor % 64) * 3;
      this.trailSparklePos[i3] = this.avatarGroup.position.x + (Math.random() - 0.5) * 0.45;
      this.trailSparklePos[i3 + 1] = this.avatarGroup.position.y + 0.35 + (Math.random() - 0.5) * 0.35;
      this.trailSparklePos[i3 + 2] = this.avatarGroup.position.z + (Math.random() - 0.5) * 0.45;
      this.trailSparkleCursor++;
      (this.trailSparkles.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    }
    if (this.avatarConfig.trail === 'rainbow') {
      const mat = this.trailSparkles.material as THREE.PointsMaterial;
      mat.color.setHSL((this.elapsed * 0.35) % 1, 0.72, 0.82);
    }
  }

  private updateWorldActors(dt: number): void {
    this.skyMat.uniforms.uTime.value = this.elapsed;
    this.waterMat.uniforms.uTime.value = this.elapsed;
    this.waterfallMat.uniforms.uTime.value = this.elapsed;
    for (const v of this.portalVeils) v.uniforms.uTime.value = this.elapsed;
    for (const s of this.lightShaftMats) s.uniforms.uTime.value = this.elapsed;
    if (this.finishPass) this.finishPass.uniforms.uTime.value = this.elapsed;

    // Swans
    for (const s of this.swans) {
      const a = this.elapsed * s.speed + s.phase;
      const nx = s.cx + Math.cos(a) * s.rx;
      const nz = s.cz + Math.sin(a) * s.rz;
      const dx = -Math.sin(a) * s.rx;
      const dz = Math.cos(a) * s.rz;
      s.group.position.set(nx, Math.sin(a * 2) * 0.04, nz);
      s.group.rotation.y = Math.atan2(dx, dz);
    }

    // Koi
    for (const k of this.koiList) {
      const a = this.elapsed * k.speed + k.phase;
      k.group.position.set(k.cx + Math.cos(a) * k.r, -0.02, k.cz + Math.sin(a) * k.r);
      k.group.rotation.y = Math.atan2(-Math.sin(a), Math.cos(a));
      k.tail.rotation.y = Math.sin(this.elapsed * 7 + k.phase) * 0.42;
    }

    // Floating crystals
    for (const c of this.floatingCrystals) {
      c.group.position.y = c.baseY + Math.sin(this.elapsed * 1.4 + c.phase) * 0.35;
      c.group.rotation.y += dt * 0.45;
    }

    // Gently rising floating sky lanterns (InstancedMesh)
    for (let i = 0; i < this.skyLanternData.length; i++) {
      const d = this.skyLanternData[i];
      d.y += dt * d.speed;
      if (d.y > 24) d.y = 3.2;
      const swayX = Math.sin(this.elapsed * 0.55 + d.phase) * 0.65;
      const swayZ = Math.cos(this.elapsed * 0.42 + d.phase) * 0.45;
      this.tmpDummy.position.set(d.x + swayX, d.y, d.z + swayZ);
      this.tmpDummy.rotation.set(
        Math.sin(this.elapsed * 0.7 + d.phase) * 0.06,
        d.rot + this.elapsed * 0.14,
        Math.cos(this.elapsed * 0.6 + d.phase) * 0.05,
      );
      this.tmpDummy.scale.setScalar(d.scale);
      this.tmpDummy.updateMatrix();
      this.skyLanterns.setMatrixAt(i, this.tmpDummy.matrix);
    }
    this.skyLanterns.instanceMatrix.needsUpdate = true;

    // Gentle bobbing blossom petals resting on the water
    for (let i = 0; i < this.waterPetalData.length; i++) {
      const wp = this.waterPetalData[i];
      const bob = Math.sin(this.elapsed * 1.2 + wp.phase) * 0.018;
      this.tmpDummy.position.set(
        wp.x + Math.sin(this.elapsed * 0.28 + wp.phase) * 0.22,
        0.01 + bob,
        wp.z + Math.cos(this.elapsed * 0.24 + wp.phase) * 0.18,
      );
      this.tmpDummy.rotation.set(0, wp.rot + this.elapsed * 0.08, 0);
      this.tmpDummy.scale.setScalar(wp.scale);
      this.tmpDummy.updateMatrix();
      this.waterPetals.setMatrixAt(i, this.tmpDummy.matrix);
    }
    this.waterPetals.instanceMatrix.needsUpdate = true;

    // Falling petals
    const pArr = this.petalPositions;
    for (let i = 0; i < pArr.length; i += 3) {
      pArr[i] += Math.sin(this.elapsed * 0.8 + i) * dt * 0.48;
      pArr[i + 1] -= dt * 0.56;
      if (pArr[i + 1] < 0.2) pArr[i + 1] = 14;
    }
    (this.petals.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;

    // Gentle firefly drift
    const fArr = this.fireflyPositions;
    for (let i = 0; i < fArr.length; i += 3) {
      fArr[i] += Math.sin(this.elapsed * 0.65 + i * 0.7) * dt * 0.16;
      fArr[i + 1] += Math.sin(this.elapsed * 1.25 + i) * dt * 0.22;
    }
    (this.fireflies.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;

    // Pooled pickup / dash burst particles
    let burstDirty = false;
    for (let i = 0; i < this.burstLife.length; i++) {
      if (this.burstLife[i] <= 0) continue;
      this.burstLife[i] -= dt;
      const i3 = i * 3;
      if (this.burstLife[i] <= 0) {
        this.burstPos[i3 + 1] = -999;
      } else {
        this.burstPos[i3] += this.burstVel[i3] * dt;
        this.burstPos[i3 + 1] += this.burstVel[i3 + 1] * dt;
        this.burstPos[i3 + 2] += this.burstVel[i3 + 2] * dt;
        this.burstVel[i3 + 1] -= 3.2 * dt;
      }
      burstDirty = true;
    }
    if (burstDirty) {
      (this.burstPoints.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    }

    // Waterfall mist rising puffs
    const mArr = this.waterfallMistPos;
    for (let i = 0; i < mArr.length; i += 3) {
      mArr[i + 1] += dt * (0.65 + (i % 5) * 0.14);
      mArr[i] += Math.sin(this.elapsed + i) * dt * 0.18;
      if (mArr[i + 1] > 4.2) {
        mArr[i + 1] = 0.2;
      }
    }
    (this.waterfallMist.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;

    // Celestial lotus sanctum rising motes
    const sArr = this.sanctumMotePos;
    for (let i = 0; i < sArr.length; i += 3) {
      sArr[i + 1] += dt * (0.45 + (i % 4) * 0.16);
      sArr[i] += Math.cos(this.elapsed * 0.7 + i) * dt * 0.15;
      if (sArr[i + 1] > 16.5) sArr[i + 1] = 0.6;
    }
    (this.sanctumMotes.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
  }

  private loop = (): void => {
    if (this.disposed) return;
    const now = performance.now();
    const rawDt = Math.min(0.05, Math.max(0.001, (now - this.clockPrev) / 1000));
    this.clockPrev = now;
    this.elapsed += rawDt;

    if (this.mode === 'playing') {
      this.stepGameplay(rawDt);
    } else if (this.mode === 'explore') {
      this.stepExplore(rawDt);
    }

    this.updatePalette(rawDt);
    this.updateCameraAndAvatar(rawDt);
    this.updateWorldActors(rawDt);
    this.emitSnapshot(false);

    if (!this.isSoftwareGl && (this.shadowFrame++ & 15) === 0) {
      this.renderer.shadowMap.needsUpdate = true;
    }

    if (this.composer && !this.isSoftwareGl) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }

    // Adaptive DPR safeguard for slower GPUs
    if (!this.isSoftwareGl) {
      if (rawDt > 0.028) {
        this.slowFrames++;
        if (this.slowFrames > 24 && this.maxDpr > 0.75) {
          this.maxDpr = Math.max(0.75, this.maxDpr - 0.15);
          this.renderer.setPixelRatio(this.maxDpr);
          this.handleResize();
          this.slowFrames = 0;
        }
      } else {
        this.slowFrames = Math.max(0, this.slowFrames - 1);
      }
    }

    if (this.isSoftwareGl) {
      this.afterDrawTimer = window.setTimeout(() => {
        this.rafId = requestAnimationFrame(this.loop);
      }, 16);
    } else {
      this.rafId = requestAnimationFrame(this.loop);
    }
  };

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    clearTimeout(this.afterDrawTimer);
    window.removeEventListener('resize', this.boundResize);
    window.removeEventListener('pointermove', this.boundPointerMove);
    window.removeEventListener('pointerup', this.boundPointerUp);
    window.removeEventListener('keydown', this.boundKeyDown);
    window.removeEventListener('keyup', this.boundKeyUp);
    const canvas = this.renderer.domElement;
    canvas.removeEventListener('wheel', this.boundWheel);
    canvas.removeEventListener('pointerdown', this.boundPointerDown);
    canvas.removeEventListener('webglcontextlost', this.boundContextLost);
    this.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).geometry) {
        (obj as THREE.Mesh).geometry.dispose();
      }
      const mat = (obj as THREE.Mesh).material;
      if (Array.isArray(mat)) {
        mat.forEach((m) => m.dispose());
      } else if (mat) {
        mat.dispose();
      }
    });
    this.envRT?.dispose();
    this.textures.dispose();
    this.composer?.dispose();
    this.renderer.dispose();
    if (canvas.parentElement === this.container) {
      this.container.removeChild(canvas);
    }
  }
}

export { DEFAULT_AVATAR };
