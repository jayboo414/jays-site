import { isPlatformBrowser } from '@angular/common';
import {
  AfterViewInit,
  Component,
  ElementRef,
  HostListener,
  Inject,
  NgZone,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
  ViewChild
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { GameInstructionsComponent } from '../../../../../../misc/game-instructions/game-instructions.component';
import { MuteButtonComponent } from '../../../../../../misc/mute-button/mute-button.component';
import { SoundEffectsService } from '../../../../../../services/sound-effects.service';
import { UserDataService } from '../../../../../../services/user-data.service';
import { AchievementsService } from '../../../../../../services/achievements.service';

interface DieBody {
  group: THREE.Group;
  mesh: THREE.Mesh;
  labelSprite: THREE.Sprite;
  labelTex: THREE.CanvasTexture;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  rotVel: THREE.Vector3;
  value: number;
  settled: boolean;
}

const DIE_COLORS = [0x871fc3, 0xae2206, 0x0ea5e9, 0x10b981, 0xf59e0b];

@Component({
  selector: 'app-dice',
  standalone: true,
  imports: [FormsModule, GameInstructionsComponent, MuteButtonComponent],
  templateUrl: './dice.component.html',
  styleUrl: './dice.component.scss'
})
export class DiceComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('diceCanvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;

  showInstructions = true;
  diceCount = 2;
  sidesCount = 6;

  isRolling = false;
  results: number[] = [];
  rollSum = 0;

  // Persistent all-time stats
  totalDiceRolled = 0;
  allTimeSum = 0;
  totalSessions = 0;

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
  private diceBodies: DieBody[] = [];
  private sharedDisposables: Array<{ dispose: () => void }> = [];
  private diceDisposables: Array<{ dispose: () => void }> = [];

  constructor(
    @Inject(PLATFORM_ID) platformId: Object,
    private ngZone: NgZone,
    private userData: UserDataService,
    private sfx: SoundEffectsService,
    private achievements: AchievementsService
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    this.showInstructions = !this.userData.shouldSkipInstructions('dice');
    this.totalDiceRolled = this.userData.getStat('diceTotalRolled');
    this.allTimeSum = this.userData.getStat('diceSumAllTime');
    this.totalSessions = this.userData.getStat('diceGamesPlayed');
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;
    this.initScene();
    this.spawnDice(false);
    this.animate();
  }

  ngOnDestroy(): void {
    if (!this.isBrowser) return;
    cancelAnimationFrame(this.animId);
    this.resizeObserver?.disconnect();
    this.controls?.dispose();
    this.clearDiceBodies();
    for (const d of this.sharedDisposables) {
      d.dispose();
    }
    this.sharedDisposables = [];
    this.envRT?.dispose();
    this.pmremGenerator?.dispose();
    this.composer?.dispose();
    this.renderer?.dispose();
  }

  get allTimeAverage(): string {
    if (this.totalDiceRolled === 0) return '0.00';
    return (this.allTimeSum / this.totalDiceRolled).toFixed(2);
  }

  onInstructionsStart(): void {
    this.showInstructions = false;
  }

  setDiceCount(n: number): void {
    if (this.isRolling) return;
    this.diceCount = Math.max(1, Math.min(5, n));
    if (this.isBrowser && this.scene) {
      this.spawnDice(false);
    }
  }

  onSidesChange(val: number): void {
    if (this.isRolling) return;
    const clamped = Math.max(1, Math.min(20, Math.round(Number(val) || 6)));
    this.sidesCount = clamped;
    if (this.isBrowser && this.scene) {
      this.spawnDice(false);
    }
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (this.showInstructions) return;
    if (event.key === ' ' && (event.target as HTMLElement)?.tagName !== 'INPUT') {
      event.preventDefault();
      this.rollDice();
    }
  }

  rollDice(): void {
    if (this.showInstructions || this.isRolling) return;

    this.isRolling = true;
    this.results = [];
    this.rollSum = 0;
    this.sfx.playFlip();

    if (this.isBrowser && this.scene) {
      this.spawnDice(true);
    }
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
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer = renderer;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x140b24);
    scene.fog = new THREE.FogExp2(0x140b24, 0.015);
    this.scene = scene;

    const pmrem = new THREE.PMREMGenerator(renderer);
    this.pmremGenerator = pmrem;
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.envRT = envRT;
    scene.environment = envRT.texture;

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.5, 160);
    camera.position.set(0, 14, 18);
    this.camera = camera;

    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.target.set(0, 1.2, 0);
    controls.maxDistance = 34;
    controls.minDistance = 8;
    controls.maxPolarAngle = Math.PI * 0.46;
    this.controls = controls;

    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const bloom = new UnrealBloomPass(new THREE.Vector2(width, height), 0.35, 0.4, 0.8);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());
    this.composer = composer;
    this.bloomPass = bloom;

    // Studio & Casino Table Lighting
    scene.add(new THREE.HemisphereLight(0xfde68a, 0x1e1035, 0.9));

    const key = new THREE.DirectionalLight(0xfff5e0, 2.2);
    key.position.set(10, 24, 12);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.near = 2;
    key.shadow.camera.far = 60;
    const d = 14;
    key.shadow.camera.left = -d;
    key.shadow.camera.right = d;
    key.shadow.camera.top = d;
    key.shadow.camera.bottom = -d;
    scene.add(key);

    const rimPurple = new THREE.PointLight(0x871fc3, 5, 35);
    rimPurple.position.set(-12, 8, -8);
    scene.add(rimPurple);

    const rimRed = new THREE.PointLight(0xae2206, 5, 35);
    rimRed.position.set(12, 8, 8);
    scene.add(rimRed);

    // Casino Felt Table & Mahogany Rim
    const feltGeo = new THREE.CylinderGeometry(13, 13, 0.8, 48);
    const feltMat = new THREE.MeshStandardMaterial({
      color: 0x14532d,
      roughness: 0.82,
      metalness: 0.05
    });
    const rimGeo = new THREE.TorusGeometry(13.2, 0.65, 16, 64);
    rimGeo.rotateX(Math.PI / 2);
    const rimMat = new THREE.MeshStandardMaterial({
      color: 0x451a03,
      roughness: 0.35,
      metalness: 0.25
    });
    this.sharedDisposables.push(feltGeo, feltMat, rimGeo, rimMat);

    const felt = new THREE.Mesh(feltGeo, feltMat);
    felt.position.y = -0.4;
    felt.receiveShadow = true;
    scene.add(felt);

    const rim = new THREE.Mesh(rimGeo, rimMat);
    rim.position.y = 0.2;
    rim.receiveShadow = true;
    scene.add(rim);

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

  private clearDiceBodies(): void {
    for (const b of this.diceBodies) {
      this.scene?.remove(b.group);
      b.labelTex.dispose();
    }
    this.diceBodies = [];
    for (const d of this.diceDisposables) {
      d.dispose();
    }
    this.diceDisposables = [];
  }

  private createDieGeometry(sides: number): THREE.BufferGeometry {
    if (sides === 4) return new THREE.TetrahedronGeometry(1.45, 0);
    if (sides === 6) return new THREE.BoxGeometry(1.9, 1.9, 1.9);
    if (sides === 8) return new THREE.OctahedronGeometry(1.45, 0);
    if (sides === 12) return new THREE.DodecahedronGeometry(1.38, 0);
    if (sides === 20) return new THREE.IcosahedronGeometry(1.42, 0);
    if (sides === 1) return new THREE.SphereGeometry(1.2, 24, 24);
    if (sides === 2) return new THREE.CylinderGeometry(1.2, 1.2, 0.35, 32);
    // Clean faceted prism for custom side counts (3, 5, 7, 9, 10, 11, 13..19)
    return new THREE.CylinderGeometry(1.15, 1.15, 1.8, sides);
  }

  private spawnDice(launch: boolean): void {
    this.clearDiceBodies();

    const geo = this.createDieGeometry(this.sidesCount);
    this.diceDisposables.push(geo);

    const spacing = 3.2;
    const startX = -((this.diceCount - 1) * spacing) / 2;

    for (let i = 0; i < this.diceCount; i++) {
      const mat = new THREE.MeshStandardMaterial({
        color: DIE_COLORS[i % DIE_COLORS.length],
        roughness: 0.22,
        metalness: 0.35
      });
      this.diceDisposables.push(mat);

      const group = new THREE.Group();
      const mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);

      const rolledVal = Math.floor(Math.random() * this.sidesCount) + 1;
      const labelTex = this.createValueBadgeTexture(launch ? '?' : String(rolledVal));
      const spriteMat = new THREE.SpriteMaterial({ map: labelTex, transparent: true, depthTest: false });
      this.diceDisposables.push(spriteMat);

      const labelSprite = new THREE.Sprite(spriteMat);
      labelSprite.position.set(0, 2.2, 0);
      labelSprite.scale.set(1.8, 1.8, 1);
      group.add(labelSprite);

      const x = startX + i * spacing;
      const y = launch ? 6.5 + Math.random() * 2.5 : 1.15;
      const z = launch ? (Math.random() - 0.5) * 3.0 : 0;
      group.position.set(x, y, z);

      this.scene.add(group);

      this.diceBodies.push({
        group,
        mesh,
        labelSprite,
        labelTex,
        pos: new THREE.Vector3(x, y, z),
        vel: launch
          ? new THREE.Vector3((Math.random() - 0.5) * 5.5, 4 + Math.random() * 4, (Math.random() - 0.5) * 5.5)
          : new THREE.Vector3(0, 0, 0),
        rotVel: launch
          ? new THREE.Vector3(
              (Math.random() - 0.5) * 18,
              (Math.random() - 0.5) * 18,
              (Math.random() - 0.5) * 18
            )
          : new THREE.Vector3(0, 0, 0),
        value: rolledVal,
        settled: !launch
      });
    }
  }

  private createValueBadgeTexture(text: string): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d')!;
    ctx.clearRect(0, 0, 128, 128);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
    ctx.strokeStyle = '#ffd54f';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(64, 64, 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 50px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 64, 66);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  private updateBadgeTexture(body: DieBody, text: string): void {
    const nextTex = this.createValueBadgeTexture(text);
    (body.labelSprite.material as THREE.SpriteMaterial).map = nextTex;
    (body.labelSprite.material as THREE.SpriteMaterial).needsUpdate = true;
    body.labelTex.dispose();
    body.labelTex = nextTex;
  }

  private animate = (): void => {
    this.animId = requestAnimationFrame(this.animate);
    const dt = Math.min(this.clock.getDelta(), 0.04);

    if (this.isRolling) {
      let allSettled = true;
      const gravity = -28;
      const floorY = 1.05;

      for (const b of this.diceBodies) {
        if (b.settled) continue;

        b.vel.y += gravity * dt;
        b.pos.addScaledVector(b.vel, dt);

        b.mesh.rotation.x += b.rotVel.x * dt;
        b.mesh.rotation.y += b.rotVel.y * dt;
        b.mesh.rotation.z += b.rotVel.z * dt;

        // Bounce off felt table
        if (b.pos.y <= floorY) {
          b.pos.y = floorY;
          if (Math.abs(b.vel.y) > 1.4) {
            b.vel.y = -b.vel.y * 0.45;
            b.vel.x *= 0.72;
            b.vel.z *= 0.72;
            b.rotVel.multiplyScalar(0.65);
          } else {
            b.vel.set(0, 0, 0);
            b.rotVel.set(0, 0, 0);
            b.settled = true;
            this.updateBadgeTexture(b, String(b.value));
          }
        }

        // Keep dice inside table rim
        const dist = Math.hypot(b.pos.x, b.pos.z);
        if (dist > 10.5) {
          const scale = 10.5 / dist;
          b.pos.x *= scale;
          b.pos.z *= scale;
          b.vel.x *= -0.5;
          b.vel.z *= -0.5;
        }

        b.group.position.copy(b.pos);
        if (!b.settled) allSettled = false;
      }

      if (allSettled) {
        this.ngZone.run(() => this.finishRoll());
      }
    } else {
      // Gentle idle rotation when resting
      for (const b of this.diceBodies) {
        b.mesh.rotation.y += dt * 0.35;
      }
    }

    this.controls?.update();
    this.composer?.render();
  };

  private finishRoll(): void {
    this.isRolling = false;
    this.results = this.diceBodies.map((b) => b.value);
    this.rollSum = this.results.reduce((acc, v) => acc + v, 0);

    this.totalDiceRolled = this.userData.addStat('diceTotalRolled', this.results.length);
    this.allTimeSum = this.userData.addStat('diceSumAllTime', this.rollSum);
    this.totalSessions = this.userData.incrementStat('diceGamesPlayed');

    if (this.results.length === 2 && this.results[0] === 1 && this.results[1] === 1) {
      this.achievements.trackEvent('snake_eyes');
    }
    if (this.rollSum > 27) {
      this.achievements.trackEvent('high_roller');
    }

    this.sfx.playScore();
  }
}
