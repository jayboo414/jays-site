import { isPlatformBrowser } from '@angular/common';
import {
  AfterViewInit,
  Component,
  ElementRef,
  Inject,
  OnDestroy,
  PLATFORM_ID,
  ViewChild
} from '@angular/core';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

interface Domino {
  pivot: THREE.Group;
  angle: number;
  omega: number;
  triggered: boolean;
  nextIndices: number[];
  contactAngle: number;
  maxAngle: number;
  flashMat: THREE.MeshStandardMaterial;
}

interface ChimeBar {
  mesh: THREE.Mesh;
  mat: THREE.MeshStandardMaterial;
  triggerProgress: number;
  flash: number;
}

interface FlyingEagle {
  group: THREE.Group;
  leftWing: THREE.Group;
  rightWing: THREE.Group;
  offsetX: number;
  offsetY: number;
  offsetZ: number;
  flapPhase: number;
  flapSpeed: number;
}

interface JumpZone {
  start: number;
  end: number;
  height: number;
}

const GRAVITY = 22.0; // m/s^2 scaled for the 100x100 platform
const DOMINO_GRAVITY = 95.0; // snappy real-time cascade speed
const MARBLE_RADIUS = 0.85;
const DOMINO_HEIGHT = 3.6;
const DOMINO_DEPTH = 0.48;

@Component({
  selector: 'app-marble-run',
  standalone: true,
  templateUrl: './marble-run.component.html',
  styleUrl: './marble-run.component.scss'
})
export class MarbleRunComponent implements AfterViewInit, OnDestroy {
  @ViewChild('marbleCanvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;

  private readonly isBrowser: boolean;
  private renderer?: THREE.WebGLRenderer;
  private composer?: EffectComposer;
  private bloomPass?: UnrealBloomPass;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private controls?: OrbitControls;
  private resizeObserver?: ResizeObserver;
  private pmremGenerator?: THREE.PMREMGenerator;
  private envRT?: THREE.WebGLRenderTarget;
  private animId = 0;

  private clock = new THREE.Clock();
  private disposables: Array<{ dispose: () => void }> = [];

  // Marble & physical rolling state
  private marble!: THREE.Mesh;
  private marbleCurve!: THREE.CatmullRomCurve3;
  private trackLength = 1;
  private marbleS = 0;     // arc-length position along track (0 .. trackLength)
  private marbleV = 0;     // tangential speed along track
  private marbleDone = false;

  // Domino cascade & gong physics
  private dominoes: Domino[] = [];
  private gongAngle = 0;
  private gongOmega = 0;
  private gongTriggered = false;
  private resetTimer = 0;
  private phase: 'rolling' | 'dominoes' | 'resetting' = 'rolling';

  // Dynamic elements
  private seesawPivot?: THREE.Group;
  private seesawAngle = 0.14;
  private seesawOmega = 0;
  private chimes: ChimeBar[] = [];
  private eagles: FlyingEagle[] = [];
  private readonly jumpZones: JumpZone[] = [
    { start: 0.42, end: 0.49, height: 5.2 },
    { start: 0.72, end: 0.78, height: 4.5 }
  ];
  private elapsedTotal = 0;
  private gongPivot?: THREE.Group;
  private gongRingMat?: THREE.MeshStandardMaterial;

  constructor(@Inject(PLATFORM_ID) platformId: Object) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;
    this.initScene();
    this.animate();
  }

  ngOnDestroy(): void {
    if (!this.isBrowser) return;
    cancelAnimationFrame(this.animId);
    this.resizeObserver?.disconnect();
    this.controls?.dispose();
    for (const d of this.disposables) {
      d.dispose();
    }
    this.disposables = [];
    this.envRT?.dispose();
    this.pmremGenerator?.dispose();
    this.composer?.dispose();
    this.renderer?.dispose();
  }

  private initScene(): void {
    const canvas = this.canvasRef.nativeElement;
    const width = canvas.clientWidth || window.innerWidth;
    const height = canvas.clientHeight || window.innerHeight - 144;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance'
    });
    const maxDpr = window.innerWidth <= 768 ? 1.5 : 2;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, maxDpr));
    renderer.setSize(width, height, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer = renderer;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x5c1658);
    scene.fog = new THREE.FogExp2(0x5c1658, 0.0032);
    this.scene = scene;

    const pmrem = new THREE.PMREMGenerator(renderer);
    this.pmremGenerator = pmrem;
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.envRT = envRT;
    scene.environment = envRT.texture;

    const camera = new THREE.PerspectiveCamera(50, width / height, 0.5, 450);
    camera.position.set(0, 118, 18);
    this.camera = camera;

    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.target.set(0, 8, 0);
    controls.maxDistance = 180;
    controls.minDistance = 20;
    controls.maxPolarAngle = Math.PI * 0.49;
    this.controls = controls;

    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const bloom = new UnrealBloomPass(new THREE.Vector2(width, height), 0.52, 0.45, 0.75);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());
    this.composer = composer;
    this.bloomPass = bloom;

    this.buildLighting(scene);
    this.buildSunsetSky(scene);
    this.buildPlatform(scene);
    this.buildDownwardTrack(scene);
    this.buildMarble(scene);
    this.buildDominoCascade(scene);
    this.buildFlyingEagles(scene);

    this.resizeObserver = new ResizeObserver(() => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w <= 0 || h <= 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      composer.setSize(w, h);
      bloom.setSize(w, h);
    });
    this.resizeObserver.observe(canvas.parentElement ?? canvas);
  }

  private buildLighting(scene: THREE.Scene): void {
    const hemi = new THREE.HemisphereLight(0xa5b4fc, 0x1e1b2e, 0.9);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff1d6, 2.4);
    key.position.set(45, 78, 48);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.near = 10;
    key.shadow.camera.far = 220;
    const d = 62;
    key.shadow.camera.left = -d;
    key.shadow.camera.right = d;
    key.shadow.camera.top = d;
    key.shadow.camera.bottom = -d;
    key.shadow.bias = -0.0005;
    scene.add(key);

    const rimCyan = new THREE.PointLight(0x38bdf8, 6, 120, 1.1);
    rimCyan.position.set(-38, 36, -34);
    scene.add(rimCyan);

    const rimMagenta = new THREE.PointLight(0xe879f9, 6, 120, 1.1);
    rimMagenta.position.set(38, 20, 34);
    scene.add(rimMagenta);
  }

  private buildSunsetSky(scene: THREE.Scene): void {
    // 360-degree sunset dome using the site's color gradient (#871fc3 -> #8e1c98 -> #ae2206)
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 512;
    const ctx = c.getContext('2d')!;
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0.0, '#460f6b');  // deep violet zenith
    grad.addColorStop(0.28, '#871fc3'); // site purple
    grad.addColorStop(0.48, '#8e1c98'); // site magenta
    grad.addColorStop(0.66, '#ae2206'); // site sunset red-orange
    grad.addColorStop(0.8, '#f59e0b');  // golden sunset horizon glow
    grad.addColorStop(1.0, '#3b0c3d');  // lower twilight wrap
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 512);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const skyGeo = new THREE.SphereGeometry(260, 36, 24);
    const skyMat = new THREE.MeshBasicMaterial({
      map: tex,
      side: THREE.BackSide,
      fog: false
    });
    this.disposables.push(tex, skyGeo, skyMat);
    scene.add(new THREE.Mesh(skyGeo, skyMat));

    // Glowing setting sun orb on the horizon
    const sunGeo = new THREE.SphereGeometry(14, 24, 24);
    const sunMat = new THREE.MeshBasicMaterial({ color: 0xfde047, fog: false });
    this.disposables.push(sunGeo, sunMat);
    const sun = new THREE.Mesh(sunGeo, sunMat);
    sun.position.set(-140, 26, -160);
    scene.add(sun);
  }

  private buildFlyingEagles(scene: THREE.Scene): void {
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x3f2314, roughness: 0.65, metalness: 0.1 });
    const headMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5, metalness: 0.05 });
    const beakMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.3, metalness: 0.4 });
    const bodyGeo = new THREE.ConeGeometry(0.45, 2.1, 8);
    bodyGeo.rotateX(Math.PI / 2);
    const headGeo = new THREE.SphereGeometry(0.36, 12, 12);
    const beakGeo = new THREE.ConeGeometry(0.14, 0.45, 6);
    beakGeo.rotateX(Math.PI / 2);
    const wingGeo = new THREE.BoxGeometry(2.3, 0.08, 0.85);
    const tailGeo = new THREE.ConeGeometry(0.55, 0.9, 4);
    tailGeo.rotateX(-Math.PI / 2);
    this.disposables.push(bodyMat, headMat, beakMat, bodyGeo, headGeo, beakGeo, wingGeo, tailGeo);

    // 5 eagles flying in a classic V-formation over the platform
    const configs = [
      { offsetX: 0, offsetY: 0, offsetZ: 0, flapPhase: 0, flapSpeed: 6.2 },
      { offsetX: -3.4, offsetY: 0.4, offsetZ: -3.4, flapPhase: 0.5, flapSpeed: 6.0 },
      { offsetX: 3.4, offsetY: 0.4, offsetZ: -3.4, flapPhase: 0.8, flapSpeed: 6.1 },
      { offsetX: -6.8, offsetY: 0.8, offsetZ: -6.8, flapPhase: 1.2, flapSpeed: 5.8 },
      { offsetX: 6.8, offsetY: 0.8, offsetZ: -6.8, flapPhase: 1.5, flapSpeed: 5.9 }
    ];

    for (const cfg of configs) {
      const group = new THREE.Group();

      const body = new THREE.Mesh(bodyGeo, bodyMat);
      body.castShadow = true;
      group.add(body);

      const head = new THREE.Mesh(headGeo, headMat);
      head.position.set(0, 0.12, 1.05);
      group.add(head);

      const beak = new THREE.Mesh(beakGeo, beakMat);
      beak.position.set(0, 0.06, 1.45);
      group.add(beak);

      const tail = new THREE.Mesh(tailGeo, headMat);
      tail.scale.set(1, 0.25, 1);
      tail.position.set(0, 0.05, -1.25);
      group.add(tail);

      const leftWing = new THREE.Group();
      leftWing.position.set(-0.25, 0.08, 0.15);
      const lwMesh = new THREE.Mesh(wingGeo, bodyMat);
      lwMesh.position.x = -1.15;
      lwMesh.castShadow = true;
      leftWing.add(lwMesh);
      group.add(leftWing);

      const rightWing = new THREE.Group();
      rightWing.position.set(0.25, 0.08, 0.15);
      const rwMesh = new THREE.Mesh(wingGeo, bodyMat);
      rwMesh.position.x = 1.15;
      rwMesh.castShadow = true;
      rightWing.add(rwMesh);
      group.add(rightWing);

      scene.add(group);
      this.eagles.push({
        group,
        leftWing,
        rightWing,
        offsetX: cfg.offsetX,
        offsetY: cfg.offsetY,
        offsetZ: cfg.offsetZ,
        flapPhase: cfg.flapPhase,
        flapSpeed: cfg.flapSpeed
      });
    }
  }

  private buildPlatform(scene: THREE.Scene): void {
    // 100x100 gray platform with subtle border curb
    const platformGeo = new THREE.BoxGeometry(100, 1.2, 100);
    const platformMat = new THREE.MeshStandardMaterial({
      color: 0x2a2d3a,
      roughness: 0.45,
      metalness: 0.35
    });
    this.disposables.push(platformGeo, platformMat);
    const platform = new THREE.Mesh(platformGeo, platformMat);
    platform.position.y = -0.6;
    platform.receiveShadow = true;
    scene.add(platform);

    const grid = new THREE.GridHelper(100, 40, 0x8e1c98, 0x3b3f52);
    grid.position.y = 0.02;
    scene.add(grid);
  }

  private buildDownwardTrack(scene: THREE.Scene): void {
    // Full-platform strictly monotonically decreasing Y course (-42..+42 in X and Z)
    const pts: THREE.Vector3[] = [];

    // 1. Grand NW Helical Spiral Tower centered at (-30, -30), radius 12 -> 9 (y: 44 -> 31)
    const spiralSteps = 28;
    for (let i = 0; i <= spiralSteps; i++) {
      const u = i / spiralSteps;
      const angle = u * Math.PI * 3.2;
      const radius = 12 - u * 3.0;
      const x = -30 + Math.cos(angle) * radius;
      const z = -30 + Math.sin(angle) * radius;
      const y = 44.0 - u * 13.0;
      pts.push(new THREE.Vector3(x, y, z));
    }

    // 2. Sweeping Cross-Platform Zig-Zag Chutes (y: 31 -> 16)
    pts.push(
      new THREE.Vector3(-12, 28.5, -34),
      new THREE.Vector3(36, 23.5, -28),
      new THREE.Vector3(38, 20.5, -14),
      new THREE.Vector3(-36, 16.0, -6)
    );

    // 3. Center-Platform Tilting See-Saw Bridge (y: 16 -> 10.5)
    pts.push(
      new THREE.Vector3(-22, 13.8, 2),
      new THREE.Vector3(2, 12.1, 8),
      new THREE.Vector3(28, 10.5, 14)
    );

    // 4. Stepped Chime Cascade across SE -> SW (y: 10.5 -> 4.2)
    pts.push(
      new THREE.Vector3(16, 8.2, 22),
      new THREE.Vector3(-12, 6.2, 28),
      new THREE.Vector3(-38, 4.2, 32)
    );

    // 5. Final Launch Chute down to SW corner Domino #0 at (-42, 0.85, 36)
    pts.push(
      new THREE.Vector3(-42, 2.2, 34),
      new THREE.Vector3(-42, 0.92, 36)
    );

    this.marbleCurve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.3);
    this.trackLength = this.marbleCurve.getLength();

    const railMat = new THREE.MeshStandardMaterial({
      color: 0xf5c542,
      roughness: 0.2,
      metalness: 0.92
    });
    const supportMat = new THREE.MeshStandardMaterial({
      color: 0x475569,
      roughness: 0.45,
      metalness: 0.75
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x7dd3fc,
      roughness: 0.12,
      metalness: 0.1,
      transmission: 0.55,
      transparent: true,
      opacity: 0.68
    });
    this.disposables.push(railMat, supportMat, glassMat);

    const railOffset = 0.56;
    const up = new THREE.Vector3(0, 1, 0);
    const railSegments: Array<[number, number]> = [
      [0, this.jumpZones[0].start],
      [this.jumpZones[0].end, this.jumpZones[1].start],
      [this.jumpZones[1].end, 1]
    ];

    for (const [segStart, segEnd] of railSegments) {
      const leftPts: THREE.Vector3[] = [];
      const rightPts: THREE.Vector3[] = [];
      const segSamples = Math.max(24, Math.round((segEnd - segStart) * 240));
      for (let i = 0; i <= segSamples; i++) {
        const t = segStart + ((segEnd - segStart) * i) / segSamples;
        const p = this.marbleCurve.getPointAt(t);
        const tan = this.marbleCurve.getTangentAt(t).normalize();
        const side = new THREE.Vector3().crossVectors(tan, up).normalize();
        leftPts.push(p.clone().addScaledVector(side, -railOffset).add(new THREE.Vector3(0, -0.45, 0)));
        rightPts.push(p.clone().addScaledVector(side, railOffset).add(new THREE.Vector3(0, -0.45, 0)));

        if (i % 16 === 0 && p.y > 2.2) {
          const pillarH = p.y - 0.45;
          const pillarGeo = new THREE.CylinderGeometry(0.24, 0.32, pillarH, 10);
          this.disposables.push(pillarGeo);
          const pillar = new THREE.Mesh(pillarGeo, supportMat);
          pillar.position.set(p.x, pillarH / 2, p.z);
          pillar.castShadow = true;
          pillar.receiveShadow = true;
          scene.add(pillar);
        }
      }

      const leftCurve = new THREE.CatmullRomCurve3(leftPts);
      const rightCurve = new THREE.CatmullRomCurve3(rightPts);
      const leftTube = new THREE.TubeGeometry(leftCurve, segSamples, 0.13, 8, false);
      const rightTube = new THREE.TubeGeometry(rightCurve, segSamples, 0.13, 8, false);
      this.disposables.push(leftTube, rightTube);

      const leftMesh = new THREE.Mesh(leftTube, railMat);
      const rightMesh = new THREE.Mesh(rightTube, railMat);
      leftMesh.castShadow = true;
      rightMesh.castShadow = true;
      scene.add(leftMesh, rightMesh);
    }

    // Glowing takeoff & landing hoops marking the 2 marble jumps
    const jumpRingGeo = new THREE.TorusGeometry(1.25, 0.14, 10, 24);
    const jumpTakeoffMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xea580c,
      emissiveIntensity: 1.5,
      roughness: 0.2,
      metalness: 0.8
    });
    const jumpLandMat = new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x0891b2,
      emissiveIntensity: 1.5,
      roughness: 0.2,
      metalness: 0.8
    });
    this.disposables.push(jumpRingGeo, jumpTakeoffMat, jumpLandMat);
    for (const jz of this.jumpZones) {
      for (const [tVal, mat] of [
        [jz.start, jumpTakeoffMat],
        [jz.end, jumpLandMat]
      ] as const) {
        const jp = this.marbleCurve.getPointAt(tVal);
        const jTan = this.marbleCurve.getTangentAt(tVal).normalize();
        const ring = new THREE.Mesh(jumpRingGeo, mat);
        ring.position.copy(jp);
        ring.lookAt(jp.clone().add(jTan));
        scene.add(ring);
      }
    }

    // Top dispenser gate ring
    const gateGeo = new THREE.TorusGeometry(1.4, 0.2, 12, 28);
    const gateMat = new THREE.MeshStandardMaterial({
      color: 0x00f0ff,
      emissive: 0x00aacc,
      emissiveIntensity: 1.4,
      roughness: 0.2,
      metalness: 0.8
    });
    this.disposables.push(gateGeo, gateMat);
    const gate = new THREE.Mesh(gateGeo, gateMat);
    gate.position.copy(pts[0]).add(new THREE.Vector3(0, 0.6, 0));
    gate.rotation.x = Math.PI / 2;
    scene.add(gate);

    // See-Saw plank at center of bridge (t ~ 0.69)
    const seesawCenter = this.marbleCurve.getPointAt(0.69);
    const seesawPivot = new THREE.Group();
    seesawPivot.position.copy(seesawCenter).add(new THREE.Vector3(0, -0.7, 0));
    const plankGeo = new THREE.BoxGeometry(14, 0.35, 1.8);
    this.disposables.push(plankGeo);
    const plank = new THREE.Mesh(plankGeo, glassMat);
    plank.castShadow = true;
    seesawPivot.add(plank);
    scene.add(seesawPivot);
    this.seesawPivot = seesawPivot;

    // 3 Glowing Chime Bars along the lower cascade
    const chimeTriggers = [0.79, 0.85, 0.91];
    const chimeGeo = new THREE.BoxGeometry(2.8, 0.28, 0.7);
    this.disposables.push(chimeGeo);
    for (const ct of chimeTriggers) {
      const cp = this.marbleCurve.getPointAt(ct);
      const cMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.3,
        roughness: 0.2,
        metalness: 0.8
      });
      this.disposables.push(cMat);
      const bar = new THREE.Mesh(chimeGeo, cMat);
      bar.position.copy(cp).add(new THREE.Vector3(0, -0.75, 0));
      scene.add(bar);
      this.chimes.push({ mesh: bar, mat: cMat, triggerProgress: ct, flash: 0 });
    }
  }

  private buildMarble(scene: THREE.Scene): void {
    const geo = new THREE.SphereGeometry(MARBLE_RADIUS, 32, 32);
    const mat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.06,
      metalness: 1.0,
      envMapIntensity: 1.8
    });
    this.disposables.push(geo, mat);
    const marble = new THREE.Mesh(geo, mat);
    marble.castShadow = true;
    scene.add(marble);
    this.marble = marble;
  }

  private buildDominoCascade(scene: THREE.Scene): void {
    const domW = 1.7;
    const domGeo = new THREE.BoxGeometry(domW, DOMINO_HEIGHT, DOMINO_DEPTH);
    domGeo.translate(0, DOMINO_HEIGHT / 2, 0);
    this.disposables.push(domGeo);

    // Smooth curves sampled uniformly by arc-length (~1.95 units apart) so every domino
    // points directly along the curve tangent and falls straight into the next domino.
    const trunkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-40, 0, 37),
      new THREE.Vector3(-18, 0, 34),
      new THREE.Vector3(6, 0, 36),
      new THREE.Vector3(20, 0, 26),
      new THREE.Vector3(22, 0, 14)
    ]);
    const eastCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(24, 0, 12),
      new THREE.Vector3(38, 0, 4),
      new THREE.Vector3(42, 0, -16),
      new THREE.Vector3(41, 0, -33)
    ]);
    const innerCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(20, 0, 12),
      new THREE.Vector3(10, 0, -2),
      new THREE.Vector3(22, 0, -22),
      new THREE.Vector3(38, 0, -34)
    ]);

    const sampleUniform = (curve: THREE.CatmullRomCurve3, spacing: number): Array<{ pos: THREE.Vector3; tan: THREE.Vector3 }> => {
      const len = curve.getLength();
      const count = Math.max(2, Math.floor(len / spacing));
      const out: Array<{ pos: THREE.Vector3; tan: THREE.Vector3 }> = [];
      for (let i = 0; i <= count; i++) {
        const u = i / count;
        out.push({ pos: curve.getPointAt(u), tan: curve.getTangentAt(u).normalize() });
      }
      return out;
    };

    const trunkSamples = sampleUniform(trunkCurve, 1.95);
    const eastSamples = sampleUniform(eastCurve, 1.95);
    const innerSamples = sampleUniform(innerCurve, 1.95);

    const createDomino = (
      pos: THREE.Vector3,
      tan: THREE.Vector3,
      spacing: number,
      idx: number,
      nextIndices: number[]
    ): void => {
      const yaw = Math.atan2(tan.x, tan.z);
      const hue = (275 + idx * 5) % 360;
      const mat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(`hsl(${hue}, 82%, 56%)`),
        emissive: new THREE.Color(`hsl(${hue}, 82%, 40%)`),
        emissiveIntensity: 0.15,
        roughness: 0.24,
        metalness: 0.45
      });
      this.disposables.push(mat);

      const pivot = new THREE.Group();
      pivot.position.set(pos.x, 0, pos.z);
      pivot.rotation.y = yaw;

      const mesh = new THREE.Mesh(domGeo, mat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      pivot.add(mesh);
      scene.add(pivot);

      const contactAngle = Math.asin(Math.min(0.85, Math.max(0.22, (spacing - DOMINO_DEPTH) / DOMINO_HEIGHT)));
      const maxAngle = nextIndices.length > 0 ? Math.PI * 0.41 : Math.PI * 0.46;

      this.dominoes.push({
        pivot,
        angle: 0,
        omega: 0,
        triggered: false,
        nextIndices,
        contactAngle,
        maxAngle,
        flashMat: mat
      });
    };

    const trunkCount = trunkSamples.length;
    const eastStart = trunkCount;
    const innerStart = trunkCount + eastSamples.length;

    for (let i = 0; i < trunkCount; i++) {
      const s = trunkSamples[i];
      const next = i < trunkCount - 1 ? [i + 1] : [eastStart, innerStart];
      createDomino(s.pos, s.tan, 1.95, i, next);
    }

    for (let i = 0; i < eastSamples.length; i++) {
      const s = eastSamples[i];
      const next = i < eastSamples.length - 1 ? [eastStart + i + 1] : [];
      createDomino(s.pos, s.tan, 1.95, eastStart + i, next);
    }

    for (let i = 0; i < innerSamples.length; i++) {
      const s = innerSamples[i];
      const next = i < innerSamples.length - 1 ? [innerStart + i + 1] : [];
      createDomino(s.pos, s.tan, 1.95, innerStart + i, next);
    }

    // Grand Finale Golden Gong at NE corner (+41, -36)
    const gongPivot = new THREE.Group();
    gongPivot.position.set(41, 6.2, -36);
    const gongGeo = new THREE.CylinderGeometry(2.5, 2.5, 0.45, 32);
    gongGeo.rotateZ(Math.PI / 2);
    const gongMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.25,
      roughness: 0.15,
      metalness: 0.95
    });
    this.disposables.push(gongGeo, gongMat);
    const gongDisc = new THREE.Mesh(gongGeo, gongMat);
    gongDisc.position.y = -3.0;
    gongDisc.castShadow = true;
    gongPivot.add(gongDisc);
    scene.add(gongPivot);

    this.gongPivot = gongPivot;
    this.gongRingMat = gongMat;
  }

  private animate = (): void => {
    this.animId = requestAnimationFrame(this.animate);
    if (document.hidden) {
      this.clock.getDelta();
      return;
    }
    const dt = Math.min(this.clock.getDelta(), 0.04);
    this.elapsedTotal += dt;

    // Update eagles flying in V-formation over the platform
    const leaderAngle = this.elapsedTotal * 0.42;
    const nextAngle = leaderAngle + 0.04;
    const leaderPos = new THREE.Vector3(
      Math.cos(leaderAngle) * 32,
      44 + Math.sin(this.elapsedTotal * 0.9) * 2.5,
      Math.sin(leaderAngle) * 28
    );
    const leaderNext = new THREE.Vector3(
      Math.cos(nextAngle) * 32,
      44 + Math.sin((this.elapsedTotal + 0.08) * 0.9) * 2.5,
      Math.sin(nextAngle) * 28
    );
    const forward = leaderNext.clone().sub(leaderPos).normalize();
    const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();
    const upVec = new THREE.Vector3().crossVectors(right, forward).normalize();

    for (const e of this.eagles) {
      const pos = leaderPos
        .clone()
        .addScaledVector(right, e.offsetX)
        .addScaledVector(upVec, e.offsetY)
        .addScaledVector(forward, e.offsetZ);
      const lookTarget = pos.clone().add(forward);

      e.group.position.copy(pos);
      e.group.lookAt(lookTarget);

      const flap = Math.sin(this.elapsedTotal * e.flapSpeed + e.flapPhase) * 0.52;
      e.leftWing.rotation.z = -flap;
      e.rightWing.rotation.z = flap;
    }

    if (this.phase === 'rolling') {
      // Real rolling sphere physics along spline: a = (5/7) * g * sin(theta) - rolling drag
      const u = Math.min(0.999, Math.max(0.001, this.marbleS / this.trackLength));
      const tan = this.marbleCurve.getTangentAt(u).normalize();
      const sinTheta = -tan.y; // positive when descending
      const accel = (5 / 7) * GRAVITY * sinTheta - 0.045 * this.marbleV;

      this.marbleV = Math.max(2.5, this.marbleV + accel * dt);
      this.marbleS += this.marbleV * dt;

      if (this.marbleS >= this.trackLength) {
        this.marbleS = this.trackLength;
        this.marbleDone = true;
        this.phase = 'dominoes';
        // Impact transfers marble momentum into Domino #0
        if (this.dominoes.length > 0) {
          this.dominoes[0].triggered = true;
          this.dominoes[0].omega = Math.max(9.0, this.marbleV * 0.45);
          this.dominoes[0].flashMat.emissiveIntensity = 1.0;
        }
      }

      const mProg = this.marbleS / this.trackLength;
      const pos = this.marbleCurve.getPointAt(mProg);
      for (const jz of this.jumpZones) {
        if (mProg >= jz.start && mProg <= jz.end) {
          const uJump = (mProg - jz.start) / (jz.end - jz.start);
          pos.y += 4 * jz.height * uJump * (1 - uJump);
          break;
        }
      }
      this.marble.position.copy(pos);

      // True no-slip rotation: dTheta = ds / R = (v * dt) / R
      const spinAxis = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), tan).normalize();
      if (spinAxis.lengthSq() > 0.001) {
        this.marble.rotateOnWorldAxis(spinAxis, (this.marbleV * dt) / MARBLE_RADIUS);
      }

      // Physical spring-damped see-saw tilt under marble weight
      if (this.seesawPivot) {
        const targetTorque = mProg > 0.63 && mProg < 0.71 ? -2.8 : 0.9 * (0.14 - this.seesawAngle);
        this.seesawOmega += targetTorque * dt - 2.2 * this.seesawOmega * dt;
        this.seesawAngle = Math.max(-0.34, Math.min(0.2, this.seesawAngle + this.seesawOmega * dt));
        this.seesawPivot.rotation.z = this.seesawAngle;
      }

      // Chime bars flash when marble crosses them
      for (const ch of this.chimes) {
        if (Math.abs(mProg - ch.triggerProgress) < 0.015) {
          ch.flash = 1;
        }
        ch.flash = Math.max(0, ch.flash - dt * 1.8);
        ch.mat.emissiveIntensity = 0.25 + ch.flash * 2.2;
      }
    } else if (this.phase === 'dominoes') {
      // Real rigid-body gravitational torque on each tipping domino: alpha = (3*g / (2*H)) * sin(angle)
      let anyMoving = false;
      for (let i = 0; i < this.dominoes.length; i++) {
        const d = this.dominoes[i];
        if (!d.triggered) continue;

        if (d.angle < d.maxAngle) {
          const alpha = ((3 * DOMINO_GRAVITY) / (2 * DOMINO_HEIGHT)) * Math.sin(Math.max(0.24, d.angle));
          d.omega += alpha * dt;
          d.angle = Math.min(d.maxAngle, d.angle + d.omega * dt);
          d.pivot.rotation.x = d.angle;
          anyMoving = true;

          // Trigger neighbor(s) at exact geometric contact angle
          if (d.angle >= d.contactAngle) {
            for (const nextIdx of d.nextIndices) {
              const nextDom = this.dominoes[nextIdx];
              if (nextDom && !nextDom.triggered) {
                nextDom.triggered = true;
                nextDom.omega = Math.max(8.5, d.omega * 0.92);
                nextDom.flashMat.emissiveIntensity = 1.0;
              }
            }
          }
        }
      }

      // Strike finale gong when either final wing domino reaches contact
      const lastDom = this.dominoes[this.dominoes.length - 1];
      const wingEnd = this.dominoes.find((d, i) => d.nextIndices.length === 0 && i < this.dominoes.length - 1);
      if (!this.gongTriggered && ((wingEnd && wingEnd.angle >= wingEnd.contactAngle) || (lastDom && lastDom.angle >= lastDom.contactAngle))) {
        this.gongTriggered = true;
        this.gongOmega = 4.6;
      }

      // Damped harmonic pendulum physics for finale gong
      if (this.gongPivot && this.gongRingMat) {
        const gongAlpha = -18.0 * Math.sin(this.gongAngle) - 0.9 * this.gongOmega;
        this.gongOmega += gongAlpha * dt;
        this.gongAngle += this.gongOmega * dt;
        this.gongPivot.rotation.z = this.gongAngle;
        this.gongRingMat.emissiveIntensity = 0.25 + Math.min(2.5, Math.abs(this.gongOmega) * 0.8);
      }

      if (!anyMoving && Math.abs(this.gongOmega) < 0.08) {
        this.resetTimer += dt;
        if (this.resetTimer > 1.2) {
          this.phase = 'resetting';
          this.resetTimer = 0;
        }
      }
    } else {
      // Smoothly stand dominoes back upright before dropping next marble
      let allReset = true;
      for (const d of this.dominoes) {
        d.triggered = false;
        d.omega = 0;
        if (d.angle > 0.005) {
          d.angle = Math.max(0, d.angle - dt * 3.5);
          d.pivot.rotation.x = d.angle;
          allReset = false;
        } else {
          d.angle = 0;
          d.pivot.rotation.x = 0;
          d.flashMat.emissiveIntensity = 0.15;
        }
      }
      if (allReset) {
        this.marbleS = 0;
        this.marbleV = 1.5;
        this.marbleDone = false;
        this.gongTriggered = false;
        this.gongAngle = 0;
        this.gongOmega = 0;
        this.phase = 'rolling';
      }
    }

    this.controls?.update();
    this.composer?.render();
  };
}
