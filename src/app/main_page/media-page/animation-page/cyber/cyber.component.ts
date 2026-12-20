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
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

interface FlyingCar {
  mesh: THREE.Group;
  axis: 'x' | 'z';
  dir: 1 | -1;
  laneCoord: number;
  altitude: number;
  speed: number;
  pos: number;
  bound: number;
}

interface SearchlightBeam {
  pivot: THREE.Group;
  baseYaw: number;
  phase: number;
  speed: number;
}

interface CloudLayer {
  mesh: THREE.Mesh;
  speedX: number;
  speedZ: number;
}

interface NeonBeacon {
  mat: THREE.MeshBasicMaterial;
  phase: number;
}

@Component({
  selector: 'app-cyber',
  standalone: true,
  templateUrl: './cyber.component.html',
  styleUrl: './cyber.component.scss'
})
export class CyberComponent implements AfterViewInit, OnDestroy {
  @ViewChild('cyberCanvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;

  private readonly isBrowser: boolean;
  private renderer?: THREE.WebGLRenderer;
  private composer?: EffectComposer;
  private bloomPass?: UnrealBloomPass;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private controls?: OrbitControls;
  private resizeObserver?: ResizeObserver;
  private animId = 0;

  private clock = new THREE.Clock();
  private cars: FlyingCar[] = [];
  private searchlights: SearchlightBeam[] = [];
  private clouds: CloudLayer[] = [];
  private beacons: NeonBeacon[] = [];
  private billboards: THREE.MeshBasicMaterial[] = [];
  private rainPoints?: THREE.Points;
  private rainPositions?: Float32Array;

  private disposables: Array<{ dispose: () => void }> = [];
  private pointerNormX = 0;
  private pointerNormY = 0;
  private userInteracting = false;

  constructor(@Inject(PLATFORM_ID) platformId: Object) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) {
      return;
    }
    this.initScene();
    this.animate();
  }

  ngOnDestroy(): void {
    if (!this.isBrowser) {
      return;
    }
    cancelAnimationFrame(this.animId);
    this.resizeObserver?.disconnect();
    this.controls?.dispose();
    for (const item of this.disposables) {
      item.dispose();
    }
    this.disposables = [];
    this.composer?.dispose();
    this.renderer?.dispose();
  }

  onPointerMove(event: MouseEvent): void {
    const rect = this.canvasRef.nativeElement.getBoundingClientRect();
    this.pointerNormX = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNormY = ((event.clientY - rect.top) / rect.height) * 2 - 1;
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
    renderer.toneMappingExposure = 1.18;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer = renderer;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x04030c);
    scene.fog = new THREE.FogExp2(0x080418, 0.0046);
    this.scene = scene;

    const camera = new THREE.PerspectiveCamera(52, width / height, 0.5, 900);
    camera.position.set(0, 62, 138);
    this.camera = camera;

    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.target.set(0, 58, -10);
    controls.maxDistance = 260;
    controls.minDistance = 28;
    controls.maxPolarAngle = Math.PI * 0.56;
    controls.minPolarAngle = Math.PI * 0.16;
    controls.addEventListener('start', () => (this.userInteracting = true));
    controls.addEventListener('end', () => (this.userInteracting = false));
    this.controls = controls;

    // Post-processing for ultra-HD neon bloom (Blade Runner / Cyberpunk 2077 glow)
    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), 0.85, 0.55, 0.42);
    composer.addPass(bloomPass);
    composer.addPass(new OutputPass());
    this.composer = composer;
    this.bloomPass = bloomPass;

    this.buildLighting(scene);
    this.buildSkyAndClouds(scene);
    this.buildGroundAndStreets(scene);
    this.buildMegacity(scene);
    this.buildFlyingTraffic(scene);
    this.buildRain(scene);

    this.resizeObserver = new ResizeObserver(() => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w <= 0 || h <= 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      composer.setSize(w, h);
      bloomPass.setSize(w, h);
    });
    this.resizeObserver.observe(canvas.parentElement ?? canvas);
  }

  private buildLighting(scene: THREE.Scene): void {
    const hemi = new THREE.HemisphereLight(0x28184d, 0x090512, 1.1);
    scene.add(hemi);

    // Cold cyan moonlight / megastructure rim light
    const rimLight = new THREE.DirectionalLight(0x4deeea, 1.4);
    rimLight.position.set(-90, 220, 80);
    rimLight.castShadow = true;
    rimLight.shadow.mapSize.set(2048, 2048);
    rimLight.shadow.camera.near = 20;
    rimLight.shadow.camera.far = 500;
    const d = 160;
    rimLight.shadow.camera.left = -d;
    rimLight.shadow.camera.right = d;
    rimLight.shadow.camera.top = d;
    rimLight.shadow.camera.bottom = -d;
    scene.add(rimLight);

    // Warm Cyberpunk 2077 / Blade Runner city-glow underlights
    const glowLights: Array<[number, number, number, number, number]> = [
      [0xff1e8e, 45, 38, -20, 4.5],
      [0x00f0ff, -55, 48, 25, 4.5],
      [0xffae00, 15, 32, 55, 3.8],
      [0x9d4edd, 0, 115, -45, 5.0]
    ];
    for (const [color, x, y, z, intensity] of glowLights) {
      const pt = new THREE.PointLight(color, intensity, 220, 1.4);
      pt.position.set(x, y, z);
      scene.add(pt);
    }
  }

  private buildSkyAndClouds(scene: THREE.Scene): void {
    // Distant neon horizon glow dome
    const domeGeo = new THREE.SphereGeometry(420, 32, 20);
    const domeTex = this.createSkyGradientTexture();
    const domeMat = new THREE.MeshBasicMaterial({
      map: domeTex,
      side: THREE.BackSide,
      fog: false
    });
    this.disposables.push(domeGeo, domeTex, domeMat);
    scene.add(new THREE.Mesh(domeGeo, domeMat));

    // Layered cloud banks around the upper skyscrapers
    const cloudTex = this.createCloudTexture();
    this.disposables.push(cloudTex);

    const cloudConfigs = [
      { y: 128, size: 540, opacity: 0.32, color: 0x3a1858, sx: 0.9, sz: 0.35 },
      { y: 152, size: 620, opacity: 0.46, color: 0x1a2d54, sx: -0.7, sz: 0.45 },
      { y: 178, size: 700, opacity: 0.62, color: 0x240b36, sx: 0.5, sz: -0.25 }
    ];

    for (const cfg of cloudConfigs) {
      const geo = new THREE.PlaneGeometry(cfg.size, cfg.size);
      const mat = new THREE.MeshBasicMaterial({
        map: cloudTex,
        color: cfg.color,
        transparent: true,
        opacity: cfg.opacity,
        depthWrite: false,
        side: THREE.DoubleSide
      });
      this.disposables.push(geo, mat);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.y = cfg.y;
      scene.add(mesh);
      this.clouds.push({ mesh, speedX: cfg.sx, speedZ: cfg.sz });
    }
  }

  private buildGroundAndStreets(scene: THREE.Scene): void {
    // Rain-slicked dark asphalt base
    const groundGeo = new THREE.PlaneGeometry(520, 520);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x06070d,
      roughness: 0.16,
      metalness: 0.78
    });
    this.disposables.push(groundGeo, groundMat);
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Glowing neon street grid lines in the canyon below
    const roadMatCyan = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
    const roadMatPink = new THREE.MeshBasicMaterial({ color: 0xff1e8e });
    this.disposables.push(roadMatCyan, roadMatPink);

    const streetOffsets = [-72, -36, 0, 36, 72];
    for (const offset of streetOffsets) {
      const hGeo = new THREE.PlaneGeometry(340, 0.7);
      const vGeo = new THREE.PlaneGeometry(0.7, 340);
      this.disposables.push(hGeo, vGeo);

      const hLine = new THREE.Mesh(hGeo, offset === 0 ? roadMatPink : roadMatCyan);
      hLine.rotation.x = -Math.PI / 2;
      hLine.position.set(0, 0.08, offset);
      scene.add(hLine);

      const vLine = new THREE.Mesh(vGeo, offset === 0 ? roadMatCyan : roadMatPink);
      vLine.rotation.x = -Math.PI / 2;
      vLine.position.set(offset, 0.08, 0);
      scene.add(vLine);
    }
  }

  private buildMegacity(scene: THREE.Scene): void {
    // Pre-generate 4 distinct ultra-crisp skyscraper window textures
    const windowTextures = [
      this.createSkyscraperWindowTexture('#00f0ff', '#ff1e8e'),
      this.createSkyscraperWindowTexture('#fcee09', '#00f0ff'), // Edgerunners yellow/cyan
      this.createSkyscraperWindowTexture('#ff2a85', '#ff9e00'), // Blade Runner magenta/amber
      this.createSkyscraperWindowTexture('#7df9ff', '#b5179e')
    ];
    for (const t of windowTextures) {
      this.disposables.push(t);
    }

    const billboardTextures = [
      this.createBillboardTexture('NIGHT CITY', 'サイバーパンク', '#fcee09', '#ff0055'),
      this.createBillboardTexture('TYRELL CORP', '2049 // OFF-WORLD', '#ff9e00', '#00f0ff'),
      this.createBillboardTexture('EDGERUNNERS', 'エッジランナーズ', '#00f0ff', '#fcee09'),
      this.createBillboardTexture('ARASAKA', '企業・荒坂', '#ff1e42', '#ffffff'),
      this.createBillboardTexture('KIBŌ NO MACHI', '未来都市 // 2077', '#b5179e', '#00f0ff')
    ];
    for (const t of billboardTextures) {
      this.disposables.push(t);
    }

    const searchlightGeo = new THREE.ConeGeometry(16, 220, 20, 1, true);
    searchlightGeo.translate(0, 110, 0);
    this.disposables.push(searchlightGeo);

    const spireGeo = new THREE.CylinderGeometry(0.18, 0.7, 1, 8);
    const beaconGeo = new THREE.SphereGeometry(0.85, 8, 8);
    this.disposables.push(spireGeo, beaconGeo);

    // Deterministic pseudo-random helper for dense balanced skyline
    let seed = 42077;
    const rand = (): number => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    const gridCoords = [-108, -72, -36, 0, 36, 72, 108];

    for (const gx of gridCoords) {
      for (const gz of gridCoords) {
        // Leave central canyon avenue open around x=0, z>10 so camera has dramatic sightlines
        if (Math.abs(gx) < 12 && gz > -20 && gz < 120) {
          continue;
        }

        // Multiple towers per block for dense Cyberpunk 2077 / Blade Runner verticality
        const subCount = Math.abs(gx) <= 36 && Math.abs(gz) <= 36 ? 2 : 1;
        for (let s = 0; s < subCount; s++) {
          const bx = gx + (rand() - 0.5) * 16;
          const bz = gz + (rand() - 0.5) * 16;
          const w = 12 + rand() * 14;
          const d = 12 + rand() * 14;

          // Make several iconic megatowers pierce straight into the clouds (y > 140..230)
          const distFromCenter = Math.hypot(bx, bz);
          const isMegaTower = rand() < 0.28 || (distFromCenter < 70 && rand() < 0.45);
          const h = isMegaTower ? 135 + rand() * 95 : 42 + rand() * 82;

          const tex = windowTextures[Math.floor(rand() * windowTextures.length)];
          const mat = new THREE.MeshStandardMaterial({
            color: 0x16192b,
            map: tex,
            emissive: 0xffffff,
            emissiveMap: tex,
            emissiveIntensity: 0.95,
            roughness: 0.28,
            metalness: 0.72
          });
          const geo = new THREE.BoxGeometry(w, h, d);
          this.disposables.push(geo, mat);

          const tower = new THREE.Mesh(geo, mat);
          tower.position.set(bx, h / 2, bz);
          tower.castShadow = true;
          tower.receiveShadow = true;
          scene.add(tower);

          // Stepped upper crown on taller buildings
          let topY = h;
          if (h > 90) {
            const cw = w * 0.66;
            const ch = 18 + rand() * 28;
            const cd = d * 0.66;
            const crownGeo = new THREE.BoxGeometry(cw, ch, cd);
            this.disposables.push(crownGeo);
            const crown = new THREE.Mesh(crownGeo, mat);
            crown.position.set(bx, h + ch / 2, bz);
            scene.add(crown);
            topY += ch;
          }

          // Glowing neon edge trim around rooftop
          const neonColor = [0x00f0ff, 0xff1e8e, 0xfcee09, 0x9d4edd][Math.floor(rand() * 4)];
          const trimGeo = new THREE.BoxGeometry(w * 0.72, 0.85, d * 0.72);
          const trimMat = new THREE.MeshBasicMaterial({ color: neonColor });
          this.disposables.push(trimGeo, trimMat);
          const trim = new THREE.Mesh(trimGeo, trimMat);
          trim.position.set(bx, topY + 0.4, bz);
          scene.add(trim);

          // Rooftop antenna spire & blinking aviation beacon
          if (isMegaTower || rand() < 0.45) {
            const spireH = 14 + rand() * 28;
            const spireMat = new THREE.MeshBasicMaterial({ color: 0x3b425c });
            this.disposables.push(spireMat);
            const spire = new THREE.Mesh(spireGeo, spireMat);
            spire.scale.set(1, spireH, 1);
            spire.position.set(bx, topY + spireH / 2, bz);
            scene.add(spire);

            const beaconMat = new THREE.MeshBasicMaterial({ color: 0xff1e42 });
            this.disposables.push(beaconMat);
            const beacon = new THREE.Mesh(beaconGeo, beaconMat);
            beacon.position.set(bx, topY + spireH, bz);
            scene.add(beacon);
            this.beacons.push({ mat: beaconMat, phase: rand() * Math.PI * 2 });
          }

          // Giant Blade Runner searchlights sweeping into the clouds
          if (isMegaTower && this.searchlights.length < 7 && rand() < 0.45) {
            const beamMat = new THREE.MeshBasicMaterial({
              color: rand() < 0.5 ? 0x00f0ff : 0xff2a85,
              transparent: true,
              opacity: 0.085,
              side: THREE.DoubleSide,
              depthWrite: false,
              blending: THREE.AdditiveBlending
            });
            this.disposables.push(beamMat);
            const pivot = new THREE.Group();
            pivot.position.set(bx, topY, bz);
            const beam = new THREE.Mesh(searchlightGeo, beamMat);
            beam.rotation.z = 0.28 + rand() * 0.16;
            pivot.add(beam);
            scene.add(pivot);
            this.searchlights.push({
              pivot,
              baseYaw: rand() * Math.PI * 2,
              phase: rand() * Math.PI * 2,
              speed: 0.35 + rand() * 0.35
            });
          }

          // Holographic neon billboards mounted on mid/upper facades
          if (rand() < 0.48) {
            const bTex = billboardTextures[Math.floor(rand() * billboardTextures.length)];
            const bw = 11 + rand() * 9;
            const bh = bw * 0.55;
            const bGeo = new THREE.PlaneGeometry(bw, bh);
            const bMat = new THREE.MeshBasicMaterial({
              map: bTex,
              transparent: true,
              opacity: 0.92,
              side: THREE.DoubleSide
            });
            this.disposables.push(bGeo, bMat);
            this.billboards.push(bMat);

            const sign = new THREE.Mesh(bGeo, bMat);
            const side = Math.floor(rand() * 4);
            const mountY = 26 + rand() * Math.min(78, h - 28);
            if (side === 0) {
              sign.position.set(bx, mountY, bz + d / 2 + 0.6);
            } else if (side === 1) {
              sign.position.set(bx, mountY, bz - d / 2 - 0.6);
              sign.rotation.y = Math.PI;
            } else if (side === 2) {
              sign.position.set(bx + w / 2 + 0.6, mountY, bz);
              sign.rotation.y = Math.PI / 2;
            } else {
              sign.position.set(bx - w / 2 - 0.6, mountY, bz);
              sign.rotation.y = -Math.PI / 2;
            }
            scene.add(sign);
          }
        }
      }
    }
  }

  private buildFlyingTraffic(scene: THREE.Scene): void {
    const bodyGeo = new THREE.BoxGeometry(1.4, 0.55, 3.2);
    const lightGeo = new THREE.SphereGeometry(0.26, 6, 6);
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x161922, roughness: 0.3, metalness: 0.9 });
    const headMat = new THREE.MeshBasicMaterial({ color: 0x7df9ff });
    const tailMat = new THREE.MeshBasicMaterial({ color: 0xff1e56 });
    this.disposables.push(bodyGeo, lightGeo, bodyMat, headMat, tailMat);

    const altitudes = [22, 34, 48, 65, 82, 102];
    const avenues = [-72, -36, 0, 36, 72];

    for (let i = 0; i < 42; i++) {
      const car = new THREE.Group();
      const body = new THREE.Mesh(bodyGeo, bodyMat);
      car.add(body);

      const hlLeft = new THREE.Mesh(lightGeo, headMat);
      hlLeft.position.set(-0.45, 0, 1.6);
      const hlRight = new THREE.Mesh(lightGeo, headMat);
      hlRight.position.set(0.45, 0, 1.6);

      const tlLeft = new THREE.Mesh(lightGeo, tailMat);
      tlLeft.position.set(-0.45, 0, -1.6);
      const tlRight = new THREE.Mesh(lightGeo, tailMat);
      tlRight.position.set(0.45, 0, -1.6);

      car.add(hlLeft, hlRight, tlLeft, tlRight);

      const axis: 'x' | 'z' = i % 2 === 0 ? 'z' : 'x';
      const dir: 1 | -1 = i % 4 < 2 ? 1 : -1;
      const laneCoord = avenues[i % avenues.length] + (dir === 1 ? 3.5 : -3.5);
      const altitude = altitudes[i % altitudes.length] + (i % 3) * 2.5;
      const bound = 180;
      const pos = ((i * 37) % (bound * 2)) - bound;

      if (axis === 'z') {
        car.position.set(laneCoord, altitude, pos);
        car.rotation.y = dir === 1 ? 0 : Math.PI;
      } else {
        car.position.set(pos, altitude, laneCoord);
        car.rotation.y = dir === 1 ? Math.PI / 2 : -Math.PI / 2;
      }

      scene.add(car);
      this.cars.push({
        mesh: car,
        axis,
        dir,
        laneCoord,
        altitude,
        speed: 22 + (i % 5) * 7,
        pos,
        bound
      });
    }
  }

  private buildRain(scene: THREE.Scene): void {
    const count = 2200;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 260;
      positions[i * 3 + 1] = Math.random() * 190;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 260;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0x8be9fd,
      size: 0.45,
      transparent: true,
      opacity: 0.42
    });
    this.disposables.push(geo, mat);

    const points = new THREE.Points(geo, mat);
    scene.add(points);
    this.rainPoints = points;
    this.rainPositions = positions;
  }

  private animate = (): void => {
    this.animId = requestAnimationFrame(this.animate);
    if (document.hidden) {
      this.clock.getDelta();
      return;
    }
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.elapsedTime;

    // Gentle cinematic drone camera drift unless user is orbiting
    if (!this.userInteracting && this.controls) {
      const swayX = Math.sin(elapsed * 0.16) * 22 + this.pointerNormX * 8;
      const swayY = 60 + Math.sin(elapsed * 0.22) * 7 - this.pointerNormY * 5;
      const swayZ = 128 + Math.cos(elapsed * 0.14) * 16;
      this.camera.position.lerp(new THREE.Vector3(swayX, swayY, swayZ), 0.03);
      this.controls.target.lerp(new THREE.Vector3(this.pointerNormX * 10, 62, -18), 0.03);
    }
    this.controls?.update();

    // Flying Spinner / AV traffic
    for (const c of this.cars) {
      c.pos += c.dir * c.speed * dt;
      if (c.pos > c.bound) c.pos = -c.bound;
      if (c.pos < -c.bound) c.pos = c.bound;
      if (c.axis === 'z') {
        c.mesh.position.z = c.pos;
      } else {
        c.mesh.position.x = c.pos;
      }
    }

    // Sweeping searchlights into the clouds
    for (const s of this.searchlights) {
      s.pivot.rotation.y = s.baseYaw + Math.sin(elapsed * s.speed + s.phase) * 0.85;
    }

    // Drifting high-altitude clouds
    for (const cl of this.clouds) {
      cl.mesh.position.x = Math.sin(elapsed * 0.04 * cl.speedX) * 28;
      cl.mesh.position.z = Math.cos(elapsed * 0.04 * cl.speedZ) * 28;
    }

    // Blinking rooftop aviation beacons
    for (const b of this.beacons) {
      const on = Math.sin(elapsed * 3.6 + b.phase) > 0.25;
      b.mat.color.setHex(on ? 0xff1e42 : 0x33040b);
    }

    // Subtle neon hologram flicker
    for (let i = 0; i < this.billboards.length; i++) {
      const flicker = Math.sin(elapsed * 9 + i * 2.1) > 0.96 ? 0.62 : 0.94;
      this.billboards[i].opacity = flicker;
    }

    // Falling cyberpunk rain
    if (this.rainPoints && this.rainPositions) {
      for (let i = 1; i < this.rainPositions.length; i += 3) {
        this.rainPositions[i] -= 78 * dt;
        if (this.rainPositions[i] < 0) {
          this.rainPositions[i] = 190;
        }
      }
      this.rainPoints.geometry.attributes['position'].needsUpdate = true;
    }

    this.composer?.render();
  };

  // --- Procedural Ultra-Sharp Textures ---
  private createSkyGradientTexture(): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 512;
    const ctx = c.getContext('2d')!;
    const g = ctx.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0.0, '#03020a');
    g.addColorStop(0.45, '#0b0622');
    g.addColorStop(0.75, '#260b3d');
    g.addColorStop(0.92, '#5a1348');
    g.addColorStop(1.0, '#120824');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 512);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  private createCloudTexture(): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d')!;
    ctx.clearRect(0, 0, 512, 512);

    for (let i = 0; i < 95; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const r = 45 + Math.random() * 95;
      const g = ctx.createRadialGradient(x, y, 4, x, y, r);
      g.addColorStop(0, 'rgba(255, 255, 255, 0.24)');
      g.addColorStop(0.5, 'rgba(200, 170, 255, 0.1)');
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    return new THREE.CanvasTexture(c);
  }

  private createSkyscraperWindowTexture(primaryNeon: string, secondaryNeon: string): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 512;
    const ctx = c.getContext('2d')!;

    ctx.fillStyle = '#090b14';
    ctx.fillRect(0, 0, 256, 512);

    const cols = 16;
    const rows = 48;
    const cellW = 256 / cols;
    const cellH = 512 / rows;

    for (let r = 0; r < rows; r++) {
      // Occasional glowing horizontal neon band across a floor
      if (r % 12 === 0) {
        ctx.fillStyle = r % 24 === 0 ? primaryNeon : secondaryNeon;
        ctx.fillRect(0, r * cellH + 2, 256, 3);
        continue;
      }

      for (let col = 0; col < cols; col++) {
        const litRoll = Math.random();
        if (litRoll < 0.36) {
          if (litRoll < 0.14) ctx.fillStyle = primaryNeon;
          else if (litRoll < 0.24) ctx.fillStyle = secondaryNeon;
          else ctx.fillStyle = '#d6eaff';
          ctx.fillRect(col * cellW + 3, r * cellH + 2, cellW - 6, cellH - 4);
        } else {
          ctx.fillStyle = '#111626';
          ctx.fillRect(col * cellW + 3, r * cellH + 2, cellW - 6, cellH - 4);
        }
      }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  private createBillboardTexture(
    headline: string,
    subtext: string,
    accent: string,
    border: string
  ): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d')!;

    ctx.fillStyle = 'rgba(8, 5, 22, 0.92)';
    ctx.fillRect(0, 0, 512, 256);

    // Neon border frame
    ctx.strokeStyle = border;
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, 496, 240);

    // Scanlines
    ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    for (let y = 0; y < 256; y += 6) {
      ctx.fillRect(0, y, 512, 2);
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = accent;
    ctx.font = 'bold 54px sans-serif';
    ctx.fillText(headline, 256, 118);

    ctx.fillStyle = border;
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText(subtext, 256, 184);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }
}
