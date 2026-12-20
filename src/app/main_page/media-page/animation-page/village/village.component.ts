import { isPlatformBrowser } from '@angular/common';
import {
  AfterViewInit,
  Component,
  ElementRef,
  Inject,
  OnDestroy,
  PLATFORM_ID,
  ViewChild,
} from '@angular/core';
import { getProject, ISheet, ISheetObject, IProject, types } from '@theatre/core';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

interface VillageCube {
  basePos: THREE.Vector3;
  baseScale: THREE.Vector3;
  velocity: THREE.Vector3;
  rotAxis: THREE.Vector3;
  rotSpeed: number;
  delay: number; // 0..0.45 staggered fracture wave
  floorY: number;
}

// Baked 5-second continuously looping Theatre.js state (definitionVersion 0.4.0 for @theatre/core 0.7.x)
const THEATRE_STATE = {
  definitionVersion: '0.4.0',
  revisionHistory: ['rev-italian-village-1'],
  sheetsById: {
    ItalianVillageScene: {
      staticOverrides: {
        byObject: {},
      },
      sequence: {
        type: 'PositionalSequence',
        length: 5,
        subUnitsPerUnit: 30,
        tracksByObject: {
          Director: {
            trackIdByPropPath: {
              '["crumble"]': 't-crumble',
              '["cameraOrbit"]': 't-orbit',
              '["sunElevation"]': 't-sun',
            },
            trackData: {
              't-crumble': {
                type: 'BasicKeyframedTrack',
                keyframes: [
                  { id: 'c0', position: 0.0, value: 0, connectedRight: true, handles: [0.5, 0, 0.5, 0] },
                  { id: 'c1', position: 0.85, value: 0, connectedRight: true, handles: [0.6, 0, 0.4, 0.25] },
                  { id: 'c2', position: 2.65, value: 1, connectedRight: true, handles: [0.4, 1, 0.6, 1] },
                  { id: 'c3', position: 3.15, value: 1, connectedRight: true, handles: [0.5, 1, 0.4, 0.85] },
                  { id: 'c4', position: 4.85, value: 0, connectedRight: true, handles: [0.5, 0, 0.5, 0] },
                  { id: 'c5', position: 5.0, value: 0, connectedRight: false, handles: [0.5, 0, 0.5, 0] },
                ],
              },
              't-orbit': {
                type: 'BasicKeyframedTrack',
                keyframes: [
                  { id: 'o0', position: 0.0, value: -0.28, connectedRight: true, handles: [0.5, 0, 0.5, 0] },
                  { id: 'o1', position: 2.5, value: 0.28, connectedRight: true, handles: [0.5, 0, 0.5, 0] },
                  { id: 'o2', position: 5.0, value: -0.28, connectedRight: false, handles: [0.5, 0, 0.5, 0] },
                ],
              },
              't-sun': {
                type: 'BasicKeyframedTrack',
                keyframes: [
                  { id: 's0', position: 0.0, value: 34, connectedRight: true, handles: [0.5, 0, 0.5, 0] },
                  { id: 's1', position: 2.5, value: 26, connectedRight: true, handles: [0.5, 0, 0.5, 0] },
                  { id: 's2', position: 5.0, value: 34, connectedRight: false, handles: [0.5, 0, 0.5, 0] },
                ],
              },
            },
          },
        },
      },
    },
  },
};

let cachedProject: IProject | null = null;
let cachedSheet: ISheet | null = null;
let cachedDirector: ISheetObject<{
  crumble: number;
  cameraOrbit: number;
  sunElevation: number;
}> | null = null;

@Component({
  selector: 'app-village',
  standalone: true,
  templateUrl: './village.component.html',
  styleUrl: './village.component.scss',
})
export class VillageComponent implements AfterViewInit, OnDestroy {
  @ViewChild('villageCanvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;

  private readonly isBrowser: boolean;
  private renderer?: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private sunLight!: THREE.DirectionalLight;
  private seaMesh!: THREE.Mesh;
  private seaBaseY!: Float32Array;
  private shipGroup?: THREE.Group;
  private cubesInstanced!: THREE.InstancedMesh;
  private cubesData: VillageCube[] = [];

  private project?: IProject;
  private sheet?: ISheet;
  private unsubscribeTheatre?: () => void;
  private animFrameId: number | null = null;
  private resizeObserver?: ResizeObserver;
  private pmremGenerator?: THREE.PMREMGenerator;
  private envRT?: THREE.WebGLRenderTarget;

  private currentCrumble = 0;
  private currentSunElev = 34;

  private readonly dummy = new THREE.Object3D();
  private readonly tempQuat = new THREE.Quaternion();

  constructor(@Inject(PLATFORM_ID) platformId: Object) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;

    this.initThree();
    this.buildEnvironment();
    this.buildItalianVillageCubes();
    this.initTheatre();

    const canvas = this.canvasRef.nativeElement;
    this.resizeObserver = new ResizeObserver(() => this.onResize());
    this.resizeObserver.observe(canvas);
    this.onResize();

    this.renderLoop(performance.now());
  }

  ngOnDestroy(): void {
    if (this.animFrameId !== null && this.isBrowser) {
      cancelAnimationFrame(this.animFrameId);
    }
    this.unsubscribeTheatre?.();
    this.sheet?.sequence.pause();
    this.resizeObserver?.disconnect();
    this.scene?.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry?.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material?.dispose();
        }
      }
    });
    this.envRT?.dispose();
    this.pmremGenerator?.dispose();
    this.renderer?.dispose();
  }

  private initThree(): void {
    const canvas = this.canvasRef.nativeElement;
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    const maxDpr = window.innerWidth <= 768 ? 1.5 : 2;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer = renderer;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#8ec5e8');
    scene.fog = new THREE.FogExp2('#a6d1ea', 0.0085);
    this.scene = scene;

    // Realistic PBR bounce reflections via PMREM RoomEnvironment
    this.pmremGenerator = new THREE.PMREMGenerator(renderer);
    this.envRT = this.pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = this.envRT.texture;
    scene.environmentIntensity = 0.45;

    const camera = new THREE.PerspectiveCamera(44, 16 / 9, 0.5, 240);
    camera.position.set(16.5, 16.5, 42.0);
    camera.lookAt(0, 4.2, 2.5);
    this.camera = camera;

    // Ultra HD 4K Golden-Hour Mediterranean Sunlight + Shadows
    const sun = new THREE.DirectionalLight('#fff0d2', 3.4);
    sun.position.set(24, 28, 18);
    sun.castShadow = true;
    sun.shadow.mapSize.set(4096, 4096);
    sun.shadow.camera.near = 4;
    sun.shadow.camera.far = 90;
    sun.shadow.camera.left = -28;
    sun.shadow.camera.right = 28;
    sun.shadow.camera.top = 26;
    sun.shadow.camera.bottom = -18;
    sun.shadow.bias = -0.00025;
    sun.shadow.normalBias = 0.025;
    sun.shadow.radius = 2.2;
    scene.add(sun);
    this.sunLight = sun;

    // Sky / Sea hemisphere fill
    const hemi = new THREE.HemisphereLight('#9bd4f5', '#3d6370', 0.85);
    scene.add(hemi);

    // Subtle warm cliff bounce fill light
    const bounce = new THREE.DirectionalLight('#ffd7a8', 0.55);
    bounce.position.set(-18, 8, 16);
    scene.add(bounce);
  }

  /** Shared terrain height function so cliffs, houses, trees, and falling cubes align on the exact ground. */
  private getCliffHeight(worldX: number, worldZ: number): number {
    // cliffMesh is positioned at (0, 0, -6) with local z in [-26, 26] -> worldZ in [-32, 20]
    const x = worldX;
    const z = worldZ + 6;
    const tBack = THREE.MathUtils.clamp((13 - z) / 34, 0, 1);
    const ridge =
      Math.pow(tBack, 1.35) * 24 +
      Math.sin(x * 0.16) * 2.2 * tBack +
      Math.cos(z * 0.28 + x * 0.11) * 1.3;
    const cove = Math.exp(-(x * x) / 140) * Math.max(0, (z - 2) * 0.65);
    return Math.max(-1.6, ridge - cove);
  }

  private buildEnvironment(): void {
    // 1. Mediterranean Sea with vertex animation
    const seaGeo = new THREE.PlaneGeometry(180, 140, 96, 72);
    seaGeo.rotateX(-Math.PI / 2);
    const pos = seaGeo.attributes['position'] as THREE.BufferAttribute;
    this.seaBaseY = new Float32Array(pos.count);
    for (let i = 0; i < pos.count; i++) {
      this.seaBaseY[i] = pos.getY(i);
    }
    const seaMat = new THREE.MeshStandardMaterial({
      color: '#12789e',
      roughness: 0.14,
      metalness: 0.18,
      flatShading: false,
    });
    const sea = new THREE.Mesh(seaGeo, seaMat);
    sea.position.set(0, 0, 26);
    sea.receiveShadow = true;
    this.scene.add(sea);
    this.seaMesh = sea;

    // 2. Sculpted Italian Coastal Mountain & Terraced Limestone Cliffs
    const mountainMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.9,
      metalness: 0.04,
      flatShading: true,
    });

    const cliffGeo = new THREE.PlaneGeometry(78, 52, 78, 52);
    cliffGeo.rotateX(-Math.PI / 2);
    const cPos = cliffGeo.attributes['position'] as THREE.BufferAttribute;
    const colors = new Float32Array(cPos.count * 3);
    const colRock = new THREE.Color('#a6967c');
    const colLimestone = new THREE.Color('#c7b89d');
    const colGrass = new THREE.Color('#5b7a3d');
    const colPeak = new THREE.Color('#7f7568');
    const tmpCol = new THREE.Color();

    for (let i = 0; i < cPos.count; i++) {
      const x = cPos.getX(i);
      const z = cPos.getZ(i);
      const y = this.getCliffHeight(x, z - 6);
      cPos.setY(i, y);

      if (y < 1.2) {
        tmpCol.copy(colRock);
      } else if (y > 14.5) {
        tmpCol.copy(colPeak).lerp(colGrass, 0.35);
      } else if ((Math.sin(x * 0.35 + z * 0.25) > 0.15) && y > 3) {
        tmpCol.copy(colGrass);
      } else {
        tmpCol.copy(colLimestone).lerp(colRock, (i % 5) * 0.08);
      }
      colors[i * 3] = tmpCol.r;
      colors[i * 3 + 1] = tmpCol.g;
      colors[i * 3 + 2] = tmpCol.b;
    }
    cliffGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    cliffGeo.computeVertexNormals();

    const cliffMesh = new THREE.Mesh(cliffGeo, mountainMat);
    cliffMesh.position.set(0, 0, -6);
    cliffMesh.castShadow = true;
    cliffMesh.receiveShadow = true;
    this.scene.add(cliffMesh);

    // 3. Stone Pier & Retaining Terraces along the waterfront
    const stoneMat = new THREE.MeshStandardMaterial({
      color: '#bfb199',
      roughness: 0.85,
      metalness: 0.05,
    });
    const pier = new THREE.Mesh(new THREE.BoxGeometry(5.5, 2.2, 8.5), stoneMat);
    pier.position.set(4.5, -0.25, 11.5);
    pier.castShadow = true;
    pier.receiveShadow = true;
    this.scene.add(pier);

    // Moored wooden Italian fishing boats floating on the sea surface
    this.addBoat(-3.5, 0.12, 13.5, '#d9534f', 0.35);
    this.addBoat(9.5, 0.12, 14.2, '#2d7db8', -0.25);

    // Wooden harbor dock, sailing ship, cobblestone roads, and coastal statue
    this.addDock(3.2, 9.2);
    this.shipGroup = this.addShip(-16, 0.2, 17.8);
    this.addRoads();
    this.addStatue(-1.5, 5.2);

    // 4. Mediterranean Cypress & Olive Trees grounded on exact cliff height
    const trunkMat = new THREE.MeshStandardMaterial({ color: '#5c4028', roughness: 0.9 });
    const cypressMat = new THREE.MeshStandardMaterial({ color: '#2e5930', roughness: 0.85 });
    const oliveMat = new THREE.MeshStandardMaterial({ color: '#6b8c4e', roughness: 0.85 });

    const treeSpots: [number, number, boolean][] = [
      [-12.5, 2.5, true],
      [-14.0, 0.5, false],
      [-9.5, -5.5, true],
      [-7.2, -7.2, true],
      [9.5, 1.2, false],
      [12.2, -2.5, true],
      [14.0, -4.8, false],
      [2.5, -9.8, true],
      [-2.8, -10.2, false],
      [6.5, -7.5, true],
    ];
    for (const [tx, tz, isCypress] of treeSpots) {
      const ty = Math.max(0.1, this.getCliffHeight(tx, tz) - 0.15);
      const grp = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 1.2, 6), trunkMat);
      trunk.position.y = 0.6;
      trunk.castShadow = true;
      grp.add(trunk);

      if (isCypress) {
        const foliage = new THREE.Mesh(new THREE.ConeGeometry(0.65, 3.2, 8), cypressMat);
        foliage.position.y = 2.3;
        foliage.castShadow = true;
        foliage.receiveShadow = true;
        grp.add(foliage);
      } else {
        const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(1.05, 1), oliveMat);
        crown.scale.set(1.2, 0.85, 1.1);
        crown.position.y = 1.65;
        crown.castShadow = true;
        crown.receiveShadow = true;
        grp.add(crown);
      }
      grp.position.set(tx, ty, tz);
      this.scene.add(grp);
    }
  }

  private addBoat(x: number, y: number, z: number, hullColor: string, rotY: number): void {
    const grp = new THREE.Group();
    const hull = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.45, 2.4),
      new THREE.MeshStandardMaterial({ color: hullColor, roughness: 0.6 })
    );
    hull.castShadow = true;
    hull.receiveShadow = true;
    grp.add(hull);

    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 0.15, 2.0),
      new THREE.MeshStandardMaterial({ color: '#e6d3b3', roughness: 0.8 })
    );
    deck.position.y = 0.22;
    deck.castShadow = true;
    grp.add(deck);

    grp.position.set(x, y, z);
    grp.rotation.y = rotY;
    this.scene.add(grp);
  }

  private addDock(x: number, startZ: number): void {
    const grp = new THREE.Group();
    const woodMat = new THREE.MeshStandardMaterial({ color: '#7c5333', roughness: 0.85 });
    const darkWoodMat = new THREE.MeshStandardMaterial({ color: '#4a301d', roughness: 0.9 });
    const lanternMat = new THREE.MeshStandardMaterial({
      color: '#fde047',
      emissive: '#f59e0b',
      emissiveIntensity: 0.9
    });

    const dockLen = 6.6;
    const dockW = 2.0;

    // Timber planks along pier
    for (let pz = 0; pz < dockLen; pz += 0.42) {
      const plank = new THREE.Mesh(new THREE.BoxGeometry(dockW, 0.14, 0.36), woodMat);
      plank.position.set(0, 0.55, pz);
      plank.castShadow = true;
      plank.receiveShadow = true;
      grp.add(plank);
    }

    // Side stringer rails
    for (const sx of [-dockW / 2 + 0.08, dockW / 2 - 0.08]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, dockLen), darkWoodMat);
      rail.position.set(sx, 0.44, dockLen / 2 - 0.2);
      grp.add(rail);
    }

    // Pilings & mooring bollards
    for (let pz = 0.4; pz <= dockLen - 0.3; pz += 1.9) {
      for (const sx of [-dockW / 2 + 0.12, dockW / 2 - 0.12]) {
        const piling = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 1.8, 8), darkWoodMat);
        piling.position.set(sx, -0.05, pz);
        piling.castShadow = true;
        grp.add(piling);
      }
    }

    // Harbor lantern post at tip of dock
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.4, 6), darkWoodMat);
    post.position.set(dockW / 2 - 0.15, 1.25, dockLen - 0.4);
    grp.add(post);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.3, 0.24), lanternMat);
    lamp.position.set(dockW / 2 - 0.15, 2.0, dockLen - 0.4);
    grp.add(lamp);

    grp.position.set(x, 0, startZ);
    this.scene.add(grp);
  }

  private addShip(x: number, y: number, z: number): THREE.Group {
    const grp = new THREE.Group();
    const hullMat = new THREE.MeshStandardMaterial({ color: '#5c341d', roughness: 0.72 });
    const trimMat = new THREE.MeshStandardMaterial({ color: '#d4a373', roughness: 0.7 });
    const sailMat = new THREE.MeshStandardMaterial({
      color: '#fefce8',
      roughness: 0.8,
      side: THREE.DoubleSide
    });
    const flagMat = new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.6 });

    // Hull & bow
    const hull = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.1, 1.9), hullMat);
    hull.position.y = 0.45;
    hull.castShadow = true;
    hull.receiveShadow = true;
    grp.add(hull);

    const bow = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1.9, 4), hullMat);
    bow.rotation.z = -Math.PI / 2;
    bow.rotation.x = Math.PI / 4;
    bow.position.set(3.7, 0.52, 0);
    bow.castShadow = true;
    grp.add(bow);

    // Raised stern cabin
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.85, 1.65), trimMat);
    cabin.position.set(-1.85, 1.25, 0);
    cabin.castShadow = true;
    grp.add(cabin);

    // Tall main mast + yardarms + billowing sails
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 5.0, 8), trimMat);
    mast.position.set(0.3, 3.2, 0);
    mast.castShadow = true;
    grp.add(mast);

    const mainSail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.7, 2.6), sailMat);
    mainSail.position.set(0.45, 3.3, 0);
    mainSail.castShadow = true;
    grp.add(mainSail);

    const foreMast = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 3.6, 8), trimMat);
    foreMast.position.set(2.1, 2.5, 0);
    grp.add(foreMast);

    const foreSail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.9, 1.8), sailMat);
    foreSail.position.set(2.22, 2.6, 0);
    foreSail.castShadow = true;
    grp.add(foreSail);

    const flag = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.35, 0.06), flagMat);
    flag.position.set(-0.05, 5.6, 0);
    grp.add(flag);

    grp.position.set(x, y, z);
    this.scene.add(grp);
    return grp;
  }

  private addRoads(): void {
    const stoneMat = new THREE.MeshStandardMaterial({ color: '#b8afa2', roughness: 0.92 });
    const trimMat = new THREE.MeshStandardMaterial({ color: '#9c9284', roughness: 0.95 });

    const placeRoadSegment = (rx: number, rz: number, w: number, d: number, rotY = 0) => {
      const ry = Math.max(0.14, this.getCliffHeight(rx, rz) + 0.05);
      const slab = new THREE.Mesh(new THREE.BoxGeometry(w, 0.14, d), stoneMat);
      slab.position.set(rx, ry, rz);
      slab.rotation.y = rotY;
      slab.receiveShadow = true;
      this.scene.add(slab);
    };

    // Main winding coastal village road
    for (let x = -11.5; x <= 10.5; x += 1.15) {
      const z = 5.4 + Math.sin(x * 0.28) * 1.15;
      placeRoadSegment(x, z, 1.35, 1.25, Math.cos(x * 0.28) * -0.25);
    }

    // Spur road leading straight down to the harbor dock (x = 3.2)
    for (let z = 5.6; z <= 9.0; z += 0.85) {
      const ry = Math.max(0.14, this.getCliffHeight(3.2, z) + 0.05);
      const step = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.16, 0.95), trimMat);
      step.position.set(3.2, ry, z);
      step.receiveShadow = true;
      this.scene.add(step);
    }
  }

  private addStatue(x: number, z: number): void {
    const grp = new THREE.Group();
    const stoneMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.65 });
    const bronzeMat = new THREE.MeshStandardMaterial({
      color: '#b45309',
      roughness: 0.42,
      metalness: 0.45
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: '#facc15',
      emissive: '#d97706',
      emissiveIntensity: 0.35,
      roughness: 0.3
    });

    // Tiered stone pedestal
    const base1 = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.35, 1.6), stoneMat);
    base1.position.y = 0.18;
    base1.castShadow = true;
    base1.receiveShadow = true;
    grp.add(base1);

    const base2 = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.95, 1.1), stoneMat);
    base2.position.y = 0.82;
    base2.castShadow = true;
    base2.receiveShadow = true;
    grp.add(base2);

    // Bronze figure
    const robe = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.36, 1.15, 10), bronzeMat);
    robe.position.y = 1.88;
    robe.castShadow = true;
    grp.add(robe);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), bronzeMat);
    head.position.y = 2.65;
    head.castShadow = true;
    grp.add(head);

    // Raised arm holding golden torch/laurel
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.65, 6), bronzeMat);
    arm.position.set(0.28, 2.5, 0.05);
    arm.rotation.z = -0.45;
    grp.add(arm);

    const torch = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), goldMat);
    torch.position.set(0.42, 2.82, 0.05);
    grp.add(torch);

    const y = Math.max(0.2, this.getCliffHeight(x, z));
    grp.position.set(x, y, z);
    this.scene.add(grp);
  }

  private buildItalianVillageCubes(): void {
    // Define staggered cliffside Italian village buildings + central Campanile bell tower
    interface HouseSpec {
      cx: number;
      baseY: number;
      cz: number;
      wCubes: number;
      hCubes: number;
      dCubes: number;
      wallColor: string;
      roofColor: string;
      isTower?: boolean;
    }

    const houses: HouseSpec[] = [
      // Waterfront lower row
      { cx: -7.5, baseY: 1.4, cz: 5.8, wCubes: 5, hCubes: 5, dCubes: 4, wallColor: '#e89b72', roofColor: '#b54c2e' },
      { cx: -3.2, baseY: 1.2, cz: 6.4, wCubes: 5, hCubes: 6, dCubes: 4, wallColor: '#f2cf66', roofColor: '#c25736' },
      { cx: 1.2, baseY: 1.3, cz: 6.0, wCubes: 4, hCubes: 5, dCubes: 4, wallColor: '#f5ead6', roofColor: '#b54c2e' },
      { cx: 5.5, baseY: 1.5, cz: 5.5, wCubes: 5, hCubes: 6, dCubes: 4, wallColor: '#e67e6e', roofColor: '#ad4428' },

      // Mid-cliff terrace row
      { cx: -9.5, baseY: 3.6, cz: 1.8, wCubes: 5, hCubes: 6, dCubes: 4, wallColor: '#f0b865', roofColor: '#b84f30' },
      { cx: -5.0, baseY: 3.8, cz: 1.4, wCubes: 5, hCubes: 7, dCubes: 4, wallColor: '#e88b7d', roofColor: '#b54c2e' },
      { cx: -0.6, baseY: 4.0, cz: 1.2, wCubes: 4, hCubes: 10, dCubes: 4, wallColor: '#f3e5cf', roofColor: '#9e3e24', isTower: true }, // Campanile bell tower
      { cx: 3.8, baseY: 3.7, cz: 1.6, wCubes: 5, hCubes: 6, dCubes: 4, wallColor: '#9dc4b5', roofColor: '#b54c2e' },
      { cx: 8.4, baseY: 3.5, cz: 2.0, wCubes: 5, hCubes: 5, dCubes: 4, wallColor: '#f2c66d', roofColor: '#c25736' },

      // Upper cliffside row
      { cx: -7.2, baseY: 6.6, cz: -3.2, wCubes: 5, hCubes: 6, dCubes: 4, wallColor: '#f5ead6', roofColor: '#b54c2e' },
      { cx: -2.6, baseY: 7.0, cz: -3.8, wCubes: 5, hCubes: 6, dCubes: 4, wallColor: '#e3876b', roofColor: '#ad4428' },
      { cx: 2.2, baseY: 6.8, cz: -3.5, wCubes: 5, hCubes: 6, dCubes: 4, wallColor: '#f0cb6e', roofColor: '#b54c2e' },
      { cx: 6.8, baseY: 6.4, cz: -3.0, wCubes: 5, hCubes: 5, dCubes: 4, wallColor: '#e89b72', roofColor: '#c25736' },

      // High ridge villas
      { cx: -4.8, baseY: 9.8, cz: -8.0, wCubes: 5, hCubes: 5, dCubes: 4, wallColor: '#f0b865', roofColor: '#b54c2e' },
      { cx: 0.4, baseY: 10.2, cz: -8.4, wCubes: 6, hCubes: 6, dCubes: 4, wallColor: '#f5ead6', roofColor: '#9e3e24' },
    ];

    const cubeSize = 0.62;
    const rawCubes: { data: VillageCube; color: THREE.Color }[] = [];

    const shutterCol = new THREE.Color('#2c5234');
    const stoneTrimCol = new THREE.Color('#d6cbb8');

    for (const h of houses) {
      // Sample terrain at the 4 footprint corners so the building sits solidly on the slope (never floating)
      const hw = (h.wCubes * cubeSize) / 2;
      const hd = (h.dCubes * cubeSize) / 2;
      const minCornerY = Math.min(
        this.getCliffHeight(h.cx - hw, h.cz - hd),
        this.getCliffHeight(h.cx + hw, h.cz - hd),
        this.getCliffHeight(h.cx - hw, h.cz + hd),
        this.getCliffHeight(h.cx + hw, h.cz + hd),
        this.getCliffHeight(h.cx, h.cz)
      );
      const maxCornerY = Math.max(
        this.getCliffHeight(h.cx - hw, h.cz - hd),
        this.getCliffHeight(h.cx + hw, h.cz - hd),
        this.getCliffHeight(h.cx - hw, h.cz + hd),
        this.getCliffHeight(h.cx + hw, h.cz + hd)
      );
      // Anchor base below the lowest corner, and extend height if slope is steep
      const groundedBaseY = Math.max(0.25, minCornerY - 0.15);
      const slopeExtraLayers = Math.max(0, Math.ceil((maxCornerY - minCornerY) / cubeSize));
      const totalH = h.hCubes + slopeExtraLayers;

      const wallCol = new THREE.Color(h.wallColor);
      const roofCol = new THREE.Color(h.roofColor);

      for (let iy = 0; iy < totalH; iy++) {
        const isRoof = iy === totalH - 1;
        const isBase = iy <= slopeExtraLayers;
        for (let ix = 0; ix < h.wCubes; ix++) {
          for (let iz = 0; iz < h.dCubes; iz++) {
            const isOuter =
              ix === 0 || ix === h.wCubes - 1 || iz === 0 || iz === h.dCubes - 1 || isRoof || isBase;
            if (!isOuter) continue;

            if (h.isTower && iy >= totalH - 2 && (ix === 0 || ix === h.wCubes - 1) && (iz === 0 || iz === h.dCubes - 1)) {
              continue;
            }

            const px = h.cx + (ix - (h.wCubes - 1) / 2) * cubeSize;
            const py = groundedBaseY + iy * cubeSize;
            const pz = h.cz + (iz - (h.dCubes - 1) / 2) * cubeSize;

            let col = wallCol.clone();
            if (isRoof) {
              col = roofCol.clone();
            } else if (isBase) {
              col = stoneTrimCol.clone();
            } else if (iz === h.dCubes - 1 && iy % 2 === 1 && ix > 0 && ix < h.wCubes - 1 && ix % 2 === 1) {
              // Dark green Italian shutters on front facade
              col = shutterCol.clone();
            } else {
              // Subtle stucco variation
              col.offsetHSL(0, 0, ((ix + iy + iz) % 3 - 1) * 0.02);
            }

            // Deterministic crumble trajectory per cube
            const hash = Math.sin(px * 12.9898 + py * 78.233 + pz * 37.719) * 43758.5453;
            const r1 = hash - Math.floor(hash);
            const r2 = ((hash * 1.7) % 1 + 1) % 1;
            const r3 = ((hash * 2.3) % 1 + 1) % 1;

            // Cascade wave from lower-seaward houses up to upper cliff + bottom-to-top per building
            const wave = THREE.MathUtils.clamp((6.5 - pz) * 0.022 + iy * 0.018, 0, 0.42);

            rawCubes.push({
              color: col,
              data: {
                basePos: new THREE.Vector3(px, py, pz),
                baseScale: new THREE.Vector3(0.98, 0.98, 0.98),
                velocity: new THREE.Vector3(
                  (r1 - 0.5) * 7.5,
                  1.5 + r2 * 4.5,
                  3.5 + r3 * 8.5 // tumble seaward down the cliff!
                ),
                rotAxis: new THREE.Vector3(r1 - 0.5, r2 - 0.5, r3 - 0.5).normalize(),
                rotSpeed: 3.5 + r2 * 7.5,
                delay: wave,
                floorY: Math.max(0.25, groundedBaseY),
              },
            });
          }
        }
      }
    }

    const boxGeo = new THREE.BoxGeometry(cubeSize, cubeSize, cubeSize);
    const boxMat = new THREE.MeshStandardMaterial({
      roughness: 0.72,
      metalness: 0.05,
    });

    const inst = new THREE.InstancedMesh(boxGeo, boxMat, rawCubes.length);
    inst.castShadow = true;
    inst.receiveShadow = true;

    for (let i = 0; i < rawCubes.length; i++) {
      const c = rawCubes[i];
      this.cubesData.push(c.data);
      inst.setColorAt(i, c.color);
      this.dummy.position.copy(c.data.basePos);
      this.dummy.scale.copy(c.data.baseScale);
      this.dummy.rotation.set(0, 0, 0);
      this.dummy.updateMatrix();
      inst.setMatrixAt(i, this.dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;

    this.scene.add(inst);
    this.cubesInstanced = inst;
  }

  private initTheatre(): void {
    if (!cachedProject || !cachedSheet || !cachedDirector) {
      cachedProject = getProject('VillageProject', { state: THEATRE_STATE });
      cachedSheet = cachedProject.sheet('ItalianVillageScene');
      cachedDirector = cachedSheet.object('Director', {
        crumble: types.number(0, { range: [0, 1] }),
        cameraOrbit: types.number(-0.28, { range: [-1, 1] }),
        sunElevation: types.number(34, { range: [10, 70] }),
      });
    }

    this.project = cachedProject;
    this.sheet = cachedSheet;

    this.unsubscribeTheatre = cachedDirector.onValuesChange((vals) => {
      this.currentCrumble = vals.crumble;
      this.currentSunElev = vals.sunElevation;
    });

    this.project.ready.then(() => {
      if (!this.sheet) return;
      this.sheet.sequence.position = 0;
      this.sheet.sequence.play({
        iterationCount: Infinity,
        range: [0, 5],
      });
    });
  }

  private updateCubes(crumble: number): void {
    if (!this.cubesInstanced) return;

    for (let i = 0; i < this.cubesData.length; i++) {
      const c = this.cubesData[i];
      // Staggered local progress 0..1
      const localT = THREE.MathUtils.clamp((crumble - c.delay) / (1 - c.delay), 0, 1);

      if (localT <= 0.0001) {
        this.dummy.position.copy(c.basePos);
        this.dummy.rotation.set(0, 0, 0);
        this.dummy.scale.copy(c.baseScale);
      } else {
        // Ballistic tumble with gravity & cliff bounce
        const t = localT * 1.45;
        let px = c.basePos.x + c.velocity.x * t;
        let pz = c.basePos.z + c.velocity.z * t;
        let py = c.basePos.y + c.velocity.y * t - 0.5 * 14.5 * t * t;

        const groundY = Math.max(0.28, this.getCliffHeight(px, pz) + 0.28);
        if (py < groundY) {
          const bounce = (groundY - py) * 0.28;
          py = groundY + Math.min(0.65, bounce);
        }

        this.dummy.position.set(px, py, pz);
        this.tempQuat.setFromAxisAngle(c.rotAxis, localT * c.rotSpeed);
        this.dummy.quaternion.copy(this.tempQuat);
        const s = 1 - localT * 0.12;
        this.dummy.scale.set(s, s, s);
      }

      this.dummy.updateMatrix();
      this.cubesInstanced.setMatrixAt(i, this.dummy.matrix);
    }

    this.cubesInstanced.instanceMatrix.needsUpdate = true;
  }

  private renderLoop = (nowMs: number): void => {
    if (document.hidden) {
      this.animFrameId = requestAnimationFrame(this.renderLoop);
      return;
    }
    const tSec = nowMs * 0.001;

    // 1. Animate Mediterranean Sea waves
    if (this.seaMesh) {
      const pos = this.seaMesh.geometry.attributes['position'] as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const z = pos.getZ(i);
        const wave =
          Math.sin(x * 0.22 + tSec * 1.8) * 0.16 +
          Math.cos(z * 0.28 + tSec * 1.4) * 0.12;
        pos.setY(i, this.seaBaseY[i] + wave);
      }
      pos.needsUpdate = true;
      this.seaMesh.geometry.computeVertexNormals();
    }

    // 2. Animate sailing ship cruising across the harbor
    if (this.shipGroup) {
      this.shipGroup.position.x += 0.028;
      if (this.shipGroup.position.x > 22) {
        this.shipGroup.position.x = -22;
      }
      this.shipGroup.position.y = 0.16 + Math.sin(tSec * 1.6) * 0.14;
      this.shipGroup.rotation.z = Math.sin(tSec * 1.2) * 0.04;
      this.shipGroup.rotation.x = Math.cos(tSec * 1.4) * 0.03;
    }

    // 3. Update cube crumble from Theatre.js (stationary camera, no panning)
    this.updateCubes(this.currentCrumble);

    // 4. Golden-hour sun elevation driven by Theatre.js
    const elevRad = THREE.MathUtils.degToRad(this.currentSunElev);
    this.sunLight.position.set(
      24,
      Math.sin(elevRad) * 46,
      Math.cos(elevRad) * 26
    );

    this.renderer?.render(this.scene, this.camera);
    this.animFrameId = requestAnimationFrame(this.renderLoop);
  };

  private onResize(): void {
    const canvas = this.canvasRef.nativeElement;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    this.camera.aspect = rect.width / rect.height;
    this.camera.updateProjectionMatrix();
    this.renderer?.setSize(rect.width, rect.height, false);
  }
}
