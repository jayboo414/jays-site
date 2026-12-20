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

type AnimalKind = 'chicken' | 'cow' | 'pig' | 'sheep';
type EmoteKind = 'heart' | 'note' | 'alert' | 'question';

interface PenRect {
  kind: AnimalKind;
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Animal {
  kind: AnimalKind;
  variant: number; // color / pattern variation
  pen: PenRect;
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  state: 'idle' | 'walk' | 'graze' | 'excited';
  stateTimer: number;
  animPhase: number;
  hopY: number;
  hopVel: number;
  emote: EmoteKind | null;
  emoteTimer: number;
  cooldown: number;
}

interface CropStalk {
  kind: 'wheat' | 'corn';
  x: number;
  y: number;
  phase: number;
  rustle: number;
}

interface AppleTree {
  x: number;
  y: number;
  apples: { dx: number; dy: number }[];
  shakeTimer: number;
}

interface PixelParticle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
  gravity: number;
}

interface GrassDetail {
  x: number;
  y: number;
  type: 'tuft' | 'flowerW' | 'flowerY' | 'clover';
}

interface Butterfly {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  phase: number;
}

interface TallGrass {
  x: number;
  y: number;
  phase: number;
  rustle: number;
  height: number;
}

interface BlueberryBush {
  x: number;
  y: number;
  berries: { dx: number; dy: number }[];
  shakeTimer: number;
}

interface WildRabbit {
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  hopPhase: number;
  hopZ: number;
  variant: number;
}

interface Songbird {
  species: 'bluejay' | 'cardinal';
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  wingPhase: number;
  state: 'fly' | 'perch';
  stateTimer: number;
}

interface SpecialtyFlower {
  kind: 'rose' | 'dandelion' | 'peony' | 'sunflower';
  x: number;
  y: number;
  phase: number;
}

interface Horse {
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  variant: 0 | 1;
  state: 'idle' | 'walk' | 'trot' | 'graze';
  stateTimer: number;
  animPhase: number;
  hopY: number;
  hopVel: number;
  emote: EmoteKind | null;
  emoteTimer: number;
  cooldown: number;
}

interface OakTree {
  x: number;
  y: number;
  shakeTimer: number;
}

const PIXEL_SCALE = 4;

@Component({
  selector: 'app-farm',
  standalone: true,
  templateUrl: './farm.component.html',
  styleUrl: './farm.component.scss',
})
export class FarmComponent implements AfterViewInit, OnDestroy {
  @ViewChild('farmCanvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;

  private ctx!: CanvasRenderingContext2D;
  private animFrameId: number | null = null;
  private lastTime = 0;
  private readonly isBrowser: boolean;

  private gridW = 320;
  private gridH = 180;

  private pens: PenRect[] = [];
  private animals: Animal[] = [];
  private crops: CropStalk[] = [];
  private trees: AppleTree[] = [];
  private particles: PixelParticle[] = [];
  private grassDetails: GrassDetail[] = [];
  private butterflies: Butterfly[] = [];
  private tallGrass: TallGrass[] = [];
  private blueberryBushes: BlueberryBush[] = [];
  private wildRabbits: WildRabbit[] = [];
  private songbirds: Songbird[] = [];
  private specialtyFlowers: SpecialtyFlower[] = [];
  private horses: Horse[] = [];
  private oakTrees: OakTree[] = [];
  private grassPatches: Array<{ x: number; y: number; w: number; h: number; c: string }> = [];
  private rabbitSpawnTimer = 5;

  private mouseX = -999;
  private mouseY = -999;
  private mouseActive = false;
  private resizeObserver?: ResizeObserver;

  constructor(@Inject(PLATFORM_ID) platformId: Object) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;
    const canvas = this.canvasRef.nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    this.ctx = ctx;

    this.resizeCanvas();
    this.resizeObserver = new ResizeObserver(() => this.resizeCanvas());
    this.resizeObserver.observe(canvas);

    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  ngOnDestroy(): void {
    if (this.animFrameId !== null && this.isBrowser) {
      cancelAnimationFrame(this.animFrameId);
    }
    this.resizeObserver?.disconnect();
  }

  private resizeCanvas(): void {
    const canvas = this.canvasRef.nativeElement;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(160, Math.floor(rect.width / PIXEL_SCALE));
    const h = Math.max(100, Math.floor(rect.height / PIXEL_SCALE));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      this.gridW = w;
      this.gridH = h;
      this.ctx.imageSmoothingEnabled = false;
      this.buildWorld();
    }
  }

  private buildWorld(): void {
    const W = this.gridW;
    const H = this.gridH;

    this.pens = [];
    this.animals = [];
    this.crops = [];
    this.trees = [];
    this.particles = [];
    this.grassDetails = [];
    this.butterflies = [];
    this.tallGrass = [];
    this.blueberryBushes = [];
    this.wildRabbits = [];
    this.songbirds = [];
    this.specialtyFlowers = [];
    this.horses = [];
    this.oakTrees = [];
    this.grassPatches = [];
    this.rabbitSpawnTimer = 4 + Math.random() * 5;

    // Left ~60% of the farm holds 4 cozy fenced pens in a 2x2 grid
    const farmAreaW = Math.floor(W * 0.58);
    const padX = Math.max(10, Math.floor(farmAreaW * 0.06));
    const padY = Math.max(10, Math.floor(H * 0.08));
    const gapX = Math.max(10, Math.floor(farmAreaW * 0.06));
    const gapY = Math.max(10, Math.floor(H * 0.08));

    const penW = Math.floor((farmAreaW - padX * 2 - gapX) / 2);
    const penH = Math.floor((H - padY * 2 - gapY) / 2);

    const chickenPen: PenRect = { kind: 'chicken', x: padX, y: padY, w: penW, h: penH };
    const cowPen: PenRect = { kind: 'cow', x: padX + penW + gapX, y: padY, w: penW, h: penH };
    const pigPen: PenRect = { kind: 'pig', x: padX, y: padY + penH + gapY, w: penW, h: penH };
    const sheepPen: PenRect = { kind: 'sheep', x: padX + penW + gapX, y: padY + penH + gapY, w: penW, h: penH };
    this.pens = [chickenPen, cowPen, pigPen, sheepPen];

    // Spawn animals in each pen
    this.spawnAnimals(chickenPen, 5);
    this.spawnAnimals(cowPen, 3);
    this.spawnAnimals(pigPen, 4);
    this.spawnAnimals(sheepPen, 4);

    // Right ~42% holds Orchard (apple trees) + Rows of Wheat + Rows of Corn
    const rightStart = farmAreaW + 6;
    const rightW = W - rightStart - 8;

    // Apple trees along top-right & bottom-right orchard pockets
    const treeY1 = Math.floor(H * 0.2);
    const treeY2 = Math.floor(H * 0.85);
    const treeCols = Math.max(2, Math.floor(rightW / 34));
    for (let i = 0; i < treeCols; i++) {
      const tx = rightStart + 14 + Math.floor((i * (rightW - 22)) / Math.max(1, treeCols - 1));
      this.trees.push(this.makeAppleTree(tx, treeY1 + (i % 2 === 0 ? -2 : 3)));
      this.trees.push(this.makeAppleTree(tx + ((i % 2 === 0) ? 2 : -2), treeY2 + (i % 2 === 0 ? 2 : -3)));
    }

    // Middle band on the right: Rows of Wheat & Rows of Corn
    const fieldTop = Math.floor(H * 0.34);
    const fieldBot = Math.floor(H * 0.69);
    const midX = rightStart + Math.floor(rightW * 0.48);

    // Wheat rows (left half of crop area)
    for (let ry = fieldTop; ry <= fieldBot; ry += 10) {
      for (let rx = rightStart + 4; rx <= midX - 6; rx += 6) {
        this.crops.push({
          kind: 'wheat',
          x: rx + ((ry / 10) % 2) * 2,
          y: ry,
          phase: rx * 0.15 + ry * 0.08,
          rustle: 0,
        });
      }
    }

    // Corn rows (right half of crop area)
    for (let ry = fieldTop; ry <= fieldBot; ry += 12) {
      for (let rx = midX + 6; rx <= W - 12; rx += 8) {
        this.crops.push({
          kind: 'corn',
          x: rx + ((ry / 12) % 2) * 2,
          y: ry,
          phase: rx * 0.12 + ry * 0.1,
          rustle: 0,
        });
      }
    }

    // Scattered meadow & pen wildflowers, clovers & grass tufts
    const detailCount = Math.floor((W * H) / 68);
    const types: GrassDetail['type'][] = ['tuft', 'tuft', 'tuft', 'tuft', 'flowerW', 'flowerY', 'clover'];
    for (let i = 0; i < detailCount; i++) {
      const gx = Math.floor(Math.random() * (W - 8)) + 4;
      const gy = Math.floor(Math.random() * (H - 8)) + 4;
      // Avoid crops area
      if (gx >= rightStart && gy >= fieldTop - 6 && gy <= fieldBot + 4) continue;
      this.grassDetails.push({
        x: gx,
        y: gy,
        type: types[i % types.length],
      });
    }

    // Textured grass patches across both meadow & pens
    const patchColors = ['#65b242', '#7ecc54', '#5ca43a', '#85d45d'];
    const patchCount = Math.floor((W * H) / 210);
    for (let i = 0; i < patchCount; i++) {
      const px = Math.floor(Math.random() * (W - 14)) + 4;
      const py = Math.floor(Math.random() * (H - 12)) + 4;
      if (px >= rightStart - 2 && py >= fieldTop - 6 && py <= fieldBot + 4) continue;
      this.grassPatches.push({
        x: px,
        y: py,
        w: 4 + (i % 5) * 2,
        h: 2 + (i % 3),
        c: patchColors[i % patchColors.length],
      });
    }

    // Gentle butterflies
    const bColors = ['#ffe566', '#ffa3c8', '#9ee8ff', '#ffffff'];
    for (let i = 0; i < 6; i++) {
      this.butterflies.push({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 14,
        vy: (Math.random() - 0.5) * 10,
        color: bColors[i % bColors.length],
        phase: Math.random() * Math.PI * 2,
      });
    }

    const isInsidePenOrCrop = (px: number, py: number, margin = 3): boolean => {
      if (px >= rightStart - margin && py >= fieldTop - 8 && py <= fieldBot + 6) return true;
      for (const pen of this.pens) {
        if (
          px >= pen.x - margin &&
          px <= pen.x + pen.w + margin &&
          py >= pen.y - margin &&
          py <= pen.y + pen.h + margin
        ) {
          return true;
        }
      }
      return false;
    };

    // Blueberry bushes in cozy meadow & orchard pockets
    const bushSpots = [
      { x: rightStart + 10, y: Math.floor(H * 0.12) },
      { x: rightStart + Math.floor(rightW * 0.52), y: Math.floor(H * 0.11) },
      { x: W - 18, y: Math.floor(H * 0.25) },
      { x: rightStart + 14, y: Math.floor(H * 0.92) },
      { x: rightStart + Math.floor(rightW * 0.56), y: Math.floor(H * 0.91) },
      { x: W - 20, y: Math.floor(H * 0.77) },
      { x: Math.floor(farmAreaW * 0.5), y: Math.floor(H * 0.06) },
      { x: Math.floor(farmAreaW * 0.5), y: Math.floor(H * 0.94) },
    ];
    for (const spot of bushSpots) {
      if (isInsidePenOrCrop(spot.x, spot.y, 6)) continue;
      this.blueberryBushes.push({
        x: spot.x,
        y: spot.y,
        berries: [
          { dx: -4, dy: -6 },
          { dx: 0, dy: -8 },
          { dx: 4, dy: -6 },
          { dx: -2, dy: -4 },
          { dx: 3, dy: -3 },
        ],
        shakeTimer: 0,
      });
    }

    // Wavy tall grass clumps across the meadow AND inside pens
    const tallCount = Math.floor((W * H) / 195);
    for (let i = 0; i < tallCount; i++) {
      const gx = Math.floor(Math.random() * (W - 12)) + 6;
      const gy = Math.floor(Math.random() * (H - 12)) + 8;
      if (gx >= rightStart - 2 && gy >= fieldTop - 8 && gy <= fieldBot + 6) continue;
      this.tallGrass.push({
        x: gx,
        y: gy,
        phase: gx * 0.09 + gy * 0.06,
        rustle: 0,
        height: 4 + (i % 3),
      });
    }

    // Extra large oak trees framing the meadow & orchard edges
    const oakCandidates = [
      { x: Math.max(20, Math.floor(farmAreaW * 0.5)), y: Math.max(28, Math.floor(H * 0.16)) },
      { x: Math.max(22, W - 26), y: Math.max(30, Math.floor(H * 0.22)) },
      { x: Math.max(22, rightStart + Math.floor(rightW * 0.52)), y: Math.min(H - 10, Math.floor(H * 0.93)) },
      { x: 18, y: Math.min(H - 10, Math.floor(H * 0.94)) },
    ];
    for (const oc of oakCandidates) {
      if (isInsidePenOrCrop(oc.x, oc.y, 4)) continue;
      this.oakTrees.push({ x: oc.x, y: oc.y, shakeTimer: 0 });
    }
    if (this.oakTrees.length === 0) {
      this.oakTrees.push({ x: W - 24, y: Math.floor(H * 0.2), shakeTimer: 0 });
    }

    // 2 horses that roam the whole farm scene
    for (let i = 0; i < 2; i++) {
      const hx = i === 0 ? Math.floor(W * 0.35) : Math.floor(W * 0.72);
      const hy = i === 0 ? Math.floor(H * 0.5) : Math.floor(H * 0.25);
      this.horses.push({
        x: hx,
        y: hy,
        vx: (i === 0 ? 1 : -1) * 14,
        vy: 3,
        facing: i === 0 ? 1 : -1,
        variant: i as 0 | 1,
        state: 'walk',
        stateTimer: 2 + Math.random() * 2,
        animPhase: i * 1.7,
        hopY: 0,
        hopVel: 0,
        emote: null,
        emoteTimer: 0,
        cooldown: 0,
      });
    }

    // Sparse roses, dandelions, peonies, and sunflowers across the meadow
    const flowerKinds: SpecialtyFlower['kind'][] = ['rose', 'dandelion', 'peony', 'sunflower'];
    const targetFlowers = 16;
    let attempts = 0;
    while (this.specialtyFlowers.length < targetFlowers && attempts < 200) {
      attempts++;
      const fx = Math.floor(Math.random() * (W - 18)) + 9;
      const fy = Math.floor(Math.random() * (H - 18)) + 11;
      if (isInsidePenOrCrop(fx, fy, 4)) continue;
      if (this.specialtyFlowers.some((f) => Math.hypot(f.x - fx, f.y - fy) < 16)) continue;
      this.specialtyFlowers.push({
        kind: flowerKinds[this.specialtyFlowers.length % flowerKinds.length],
        x: fx,
        y: fy,
        phase: fx * 0.1 + fy * 0.07,
      });
    }

    // Blue jays & cardinals flying and perching around the farm
    const speciesList: Songbird['species'][] = ['bluejay', 'cardinal', 'bluejay', 'cardinal'];
    for (let i = 0; i < speciesList.length; i++) {
      const vx = (Math.random() < 0.5 ? 1 : -1) * (18 + Math.random() * 10);
      this.songbirds.push({
        species: speciesList[i],
        x: Math.random() * W,
        y: 16 + Math.random() * Math.max(20, H - 32),
        z: 8 + Math.random() * 10,
        vx,
        vy: (Math.random() - 0.5) * 8,
        facing: vx >= 0 ? 1 : -1,
        wingPhase: Math.random() * Math.PI * 2,
        state: i % 2 === 0 ? 'fly' : 'perch',
        stateTimer: 2 + Math.random() * 4,
      });
      if (this.songbirds[i].state === 'perch') {
        this.songbirds[i].z = 0;
      }
    }
  }

  private makeAppleTree(x: number, y: number): AppleTree {
    return {
      x,
      y,
      apples: [
        { dx: -5, dy: -18 },
        { dx: 4, dy: -19 },
        { dx: -2, dy: -13 },
        { dx: 5, dy: -12 },
      ],
      shakeTimer: 0,
    };
  }

  private spawnAnimals(pen: PenRect, count: number): void {
    const pad = 12;
    for (let i = 0; i < count; i++) {
      const ax = pen.x + pad + Math.random() * Math.max(8, pen.w - pad * 2);
      const ay = pen.y + pad + 4 + Math.random() * Math.max(8, pen.h - pad * 2 - 4);
      this.animals.push({
        kind: pen.kind,
        variant: i % 3,
        pen,
        x: ax,
        y: ay,
        vx: 0,
        vy: 0,
        facing: Math.random() < 0.5 ? 1 : -1,
        state: Math.random() < 0.5 ? 'idle' : 'graze',
        stateTimer: 1 + Math.random() * 2.5,
        animPhase: Math.random() * Math.PI * 2,
        hopY: 0,
        hopVel: 0,
        emote: null,
        emoteTimer: 0,
        cooldown: 0,
      });
    }
  }

  // ---------- Mouse Interaction ----------

  onMouseMove(event: MouseEvent): void {
    const rect = this.canvasRef.nativeElement.getBoundingClientRect();
    this.mouseX = ((event.clientX - rect.left) / rect.width) * this.gridW;
    this.mouseY = ((event.clientY - rect.top) / rect.height) * this.gridH;
    this.mouseActive = true;

    // Rustle crops when cursor passes over
    for (const c of this.crops) {
      const d = Math.hypot(c.x - this.mouseX, c.y - 4 - this.mouseY);
      if (d < 12) {
        c.rustle = Math.max(c.rustle, 1 - d / 12);
      }
    }

    // Gentle proximity reaction from animals
    for (const a of this.animals) {
      const d = Math.hypot(a.x - this.mouseX, a.y - this.mouseY);
      if (d < 26 && a.cooldown <= 0) {
        a.facing = this.mouseX >= a.x ? 1 : -1;
        if (d < 14) {
          // Scurry away slightly if cursor gets very close
          const dx = a.x - this.mouseX;
          const dy = a.y - this.mouseY;
          const len = Math.hypot(dx, dy) || 1;
          const speed = a.kind === 'chicken' ? 28 : 18;
          a.vx = (dx / len) * speed;
          a.vy = (dy / len) * speed;
          a.facing = a.vx >= 0 ? 1 : -1;
          a.state = 'walk';
          a.stateTimer = 0.7;
          a.hopVel = Math.max(a.hopVel, 26);
          a.emote = a.kind === 'chicken' ? 'alert' : 'question';
          a.emoteTimer = 1.0;
          a.cooldown = 0.85;
        } else if (a.state !== 'excited') {
          a.emote = 'question';
          a.emoteTimer = 0.75;
          a.cooldown = 1.1;
        }
      }
    }
  }

  onMouseLeave(): void {
    this.mouseActive = false;
  }

  onClick(event: MouseEvent): void {
    const rect = this.canvasRef.nativeElement.getBoundingClientRect();
    const cx = ((event.clientX - rect.left) / rect.width) * this.gridW;
    const cy = ((event.clientY - rect.top) / rect.height) * this.gridH;

    // 1. React animals near click
    for (const a of this.animals) {
      const d = Math.hypot(a.x - cx, a.y - cy);
      if (d < 44) {
        a.state = 'excited';
        a.stateTimer = 1.2;
        a.hopVel = 42 + Math.random() * 14;
        a.emote = d < 22 ? 'heart' : 'note';
        a.emoteTimer = 1.6;
        a.cooldown = 0.4;

        const dx = a.x - cx;
        const dy = a.y - cy;
        const len = Math.hypot(dx, dy) || 1;
        const burst = a.kind === 'chicken' ? 32 : 20;
        a.vx = (dx / len) * burst;
        a.vy = (dy / len) * burst;
        a.facing = a.vx >= 0 ? 1 : -1;

        this.spawnAnimalBurst(a);
      }
    }

    // 1b. React roaming horses near click
    for (const h of this.horses) {
      const d = Math.hypot(h.x - cx, h.y - cy);
      if (d < 44) {
        h.state = 'trot';
        h.stateTimer = 1.6;
        h.hopVel = 38;
        h.emote = d < 22 ? 'heart' : 'note';
        h.emoteTimer = 1.5;
        const dx = h.x - cx;
        const dy = h.y - cy;
        const len = Math.hypot(dx, dy) || 1;
        h.vx = (dx / len) * 26;
        h.vy = (dy / len) * 18;
        h.facing = h.vx >= 0 ? 1 : -1;
      }
    }

    // 2. Shake oak trees near click & drop acorns + leaves
    for (const ok of this.oakTrees) {
      if (Math.hypot(ok.x - cx, ok.y - 20 - cy) < 28) {
        ok.shakeTimer = 0.65;
        for (let i = 0; i < 6; i++) {
          this.particles.push({
            x: ok.x + (Math.random() - 0.5) * 22,
            y: ok.y - 22 + (Math.random() - 0.5) * 10,
            z: 10,
            vx: (Math.random() - 0.5) * 20,
            vy: (Math.random() - 0.5) * 10,
            vz: 14,
            color: i === 0 ? '#92400e' : i % 2 === 0 ? '#3f9142' : '#74c658',
            size: i === 0 ? 2 : 1,
            life: 1.1,
            maxLife: 1.1,
            gravity: 35,
          });
        }
      }
    }

    // 2. Shake apple trees near click & drop pixel apple + leaves
    for (const t of this.trees) {
      const d = Math.hypot(t.x - cx, t.y - 14 - cy);
      if (d < 22) {
        t.shakeTimer = 0.6;
        this.particles.push({
          x: t.x + (Math.random() - 0.5) * 10,
          y: t.y - 12,
          z: 10,
          vx: (Math.random() - 0.5) * 14,
          vy: (Math.random() - 0.5) * 6,
          vz: 12,
          color: '#e83b3b',
          size: 2,
          life: 1.4,
          maxLife: 1.4,
          gravity: 95,
        });
        for (let i = 0; i < 4; i++) {
          this.particles.push({
            x: t.x + (Math.random() - 0.5) * 14,
            y: t.y - 16 + (Math.random() - 0.5) * 6,
            z: 8,
            vx: (Math.random() - 0.5) * 18,
            vy: (Math.random() - 0.5) * 8,
            vz: 15,
            color: i % 2 === 0 ? '#56ab4c' : '#76c95b',
            size: 1,
            life: 0.9,
            maxLife: 0.9,
            gravity: 30,
          });
        }
      }
    }

    // 2b. Shake blueberry bushes on click
    for (const b of this.blueberryBushes) {
      if (Math.hypot(b.x - cx, b.y - 5 - cy) < 16) {
        b.shakeTimer = 0.45;
        for (let i = 0; i < 3; i++) {
          this.particles.push({
            x: b.x + (Math.random() - 0.5) * 8,
            y: b.y - 5,
            z: 5,
            vx: (Math.random() - 0.5) * 14,
            vy: (Math.random() - 0.5) * 6,
            vz: 16,
            color: i % 2 === 0 ? '#2563eb' : '#60a5fa',
            size: 1,
            life: 0.9,
            maxLife: 0.9,
            gravity: 75,
          });
        }
      }
    }

    // 3. Rustle crops near click
    for (const c of this.crops) {
      const d = Math.hypot(c.x - cx, c.y - 4 - cy);
      if (d < 22) {
        c.rustle = 1.2;
        if (Math.random() < 0.35) {
          this.particles.push({
            x: c.x,
            y: c.y - 5,
            z: 4,
            vx: (Math.random() - 0.5) * 16,
            vy: (Math.random() - 0.5) * 8,
            vz: 20,
            color: c.kind === 'wheat' ? '#f2c94c' : '#73c24f',
            size: 1,
            life: 0.7,
            maxLife: 0.7,
            gravity: 40,
          });
        }
      }
    }
  }

  private spawnAnimalBurst(a: Animal): void {
    const color =
      a.kind === 'chicken'
        ? '#ffffff'
        : a.kind === 'pig'
          ? '#a67449'
          : a.kind === 'sheep'
            ? '#fff7e6'
            : '#f5f5dc';
    for (let i = 0; i < 4; i++) {
      this.particles.push({
        x: a.x + (Math.random() - 0.5) * 6,
        y: a.y,
        z: 3,
        vx: (Math.random() - 0.5) * 24,
        vy: (Math.random() - 0.5) * 12,
        vz: 24 + Math.random() * 14,
        color,
        size: 1,
        life: 0.65,
        maxLife: 0.65,
        gravity: 75,
      });
    }
  }

  // ---------- Main Loop ----------

  private loop = (now: number): void => {
    if (document.hidden) {
      this.lastTime = now;
      this.animFrameId = requestAnimationFrame(this.loop);
      return;
    }
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;
    const tSec = now / 1000;

    this.update(dt, tSec);
    this.render(tSec);

    this.animFrameId = requestAnimationFrame(this.loop);
  };

  private update(dt: number, tSec: number): void {
    // Update animals
    for (const a of this.animals) {
      a.animPhase += dt * (a.state === 'walk' || a.state === 'excited' ? 10 : 3);
      if (a.cooldown > 0) a.cooldown -= dt;
      if (a.emoteTimer > 0) {
        a.emoteTimer -= dt;
        if (a.emoteTimer <= 0) a.emote = null;
      }

      // Hop physics
      if (a.hopY > 0 || a.hopVel !== 0) {
        a.hopY += a.hopVel * dt;
        a.hopVel -= 140 * dt;
        if (a.hopY <= 0) {
          a.hopY = 0;
          a.hopVel = 0;
        }
      }

      a.stateTimer -= dt;
      if (a.stateTimer <= 0) {
        const roll = Math.random();
        if (roll < 0.45) {
          a.state = 'walk';
          const angle = Math.random() * Math.PI * 2;
          const spd = a.kind === 'chicken' ? 14 : 9;
          a.vx = Math.cos(angle) * spd;
          a.vy = Math.sin(angle) * spd * 0.7;
          a.facing = a.vx >= 0 ? 1 : -1;
          a.stateTimer = 1.2 + Math.random() * 2.0;
        } else if (roll < 0.75) {
          a.state = 'graze';
          a.vx = 0;
          a.vy = 0;
          a.stateTimer = 1.5 + Math.random() * 2.5;
        } else {
          a.state = 'idle';
          a.vx = 0;
          a.vy = 0;
          a.stateTimer = 1.0 + Math.random() * 2.0;
        }
      }

      // Apply movement and keep inside pen bounds
      if (a.state === 'walk' || a.state === 'excited') {
        a.x += a.vx * dt;
        a.y += a.vy * dt;
        if (a.state === 'excited') {
          a.vx *= 0.94;
          a.vy *= 0.94;
        }
      }

      const marginX = 9;
      const minY = a.pen.y + 12;
      const maxY = a.pen.y + a.pen.h - 6;
      const minX = a.pen.x + marginX;
      const maxX = a.pen.x + a.pen.w - marginX;

      if (a.x < minX) {
        a.x = minX;
        a.vx = Math.abs(a.vx);
        a.facing = 1;
      } else if (a.x > maxX) {
        a.x = maxX;
        a.vx = -Math.abs(a.vx);
        a.facing = -1;
      }
      if (a.y < minY) {
        a.y = minY;
        a.vy = Math.abs(a.vy);
      } else if (a.y > maxY) {
        a.y = maxY;
        a.vy = -Math.abs(a.vy);
      }
    }

    // Animal-to-animal interactions within the same pen (greet, hop, emote, playful bounce)
    for (let i = 0; i < this.animals.length; i++) {
      const a = this.animals[i];
      if (a.cooldown > 0) continue;
      for (let j = i + 1; j < this.animals.length; j++) {
        const b = this.animals[j];
        if (b.pen !== a.pen || b.cooldown > 0) continue;
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < 13) {
          a.facing = b.x >= a.x ? 1 : -1;
          b.facing = a.x >= b.x ? 1 : -1;
          a.cooldown = 4.5 + Math.random() * 4;
          b.cooldown = 4.5 + Math.random() * 4;

          const roll = Math.random();
          if (roll < 0.45) {
            // Friendly greeting hop + hearts
            a.hopVel = 36;
            b.hopVel = 34;
            a.emote = 'heart';
            b.emote = 'heart';
            a.emoteTimer = 1.4;
            b.emoteTimer = 1.4;
            a.vx = 0;
            a.vy = 0;
            b.vx = 0;
            b.vy = 0;
            a.state = 'idle';
            b.state = 'idle';
            a.stateTimer = 1.0;
            b.stateTimer = 1.0;
          } else if (roll < 0.8) {
            // Playful sing/dance bounce
            a.hopVel = 42;
            b.hopVel = 24;
            a.emote = 'note';
            b.emote = 'heart';
            a.emoteTimer = 1.5;
            b.emoteTimer = 1.5;
            a.state = 'excited';
            a.stateTimer = 0.8;
          } else {
            // Surprised startle + playful scatter
            a.hopVel = 45;
            b.hopVel = 45;
            a.emote = 'alert';
            b.emote = 'alert';
            a.emoteTimer = 1.1;
            b.emoteTimer = 1.1;
            const dirX = a.x <= b.x ? -1 : 1;
            a.vx = dirX * 16;
            b.vx = -dirX * 16;
            a.state = 'excited';
            b.state = 'excited';
            a.stateTimer = 0.9;
            b.stateTimer = 0.9;
          }
          break;
        }
      }
    }

    // Update crops rustle
    for (const c of this.crops) {
      if (c.rustle > 0) c.rustle = Math.max(0, c.rustle - dt * 2.2);
    }

    // Update tall grass rustle (and gentle mouse brushing)
    for (const g of this.tallGrass) {
      if (this.mouseActive && Math.hypot(g.x - this.mouseX, g.y - this.mouseY) < 14) {
        g.rustle = Math.max(g.rustle, 0.9);
      } else if (g.rustle > 0) {
        g.rustle = Math.max(0, g.rustle - dt * 2.4);
      }
    }

    // Update tree & blueberry bush shakes
    for (const tr of this.trees) {
      if (tr.shakeTimer > 0) tr.shakeTimer = Math.max(0, tr.shakeTimer - dt);
    }
    for (const ok of this.oakTrees) {
      if (ok.shakeTimer > 0) ok.shakeTimer = Math.max(0, ok.shakeTimer - dt);
    }
    for (const b of this.blueberryBushes) {
      if (b.shakeTimer > 0) b.shakeTimer = Math.max(0, b.shakeTimer - dt);
    }

    // Update 2 roaming horses across the whole scene
    for (const h of this.horses) {
      h.animPhase += dt * (h.state === 'trot' ? 14 : h.state === 'walk' ? 9 : 3);
      if (h.cooldown > 0) h.cooldown -= dt;
      if (h.emoteTimer > 0) {
        h.emoteTimer -= dt;
        if (h.emoteTimer <= 0) h.emote = null;
      }
      if (h.hopY > 0 || h.hopVel !== 0) {
        h.hopY += h.hopVel * dt;
        h.hopVel -= 140 * dt;
        if (h.hopY <= 0) {
          h.hopY = 0;
          h.hopVel = 0;
        }
      }
      if (this.mouseActive && h.cooldown <= 0 && Math.hypot(h.x - this.mouseX, h.y - this.mouseY) < 16) {
        h.state = 'trot';
        h.stateTimer = 1.1;
        h.emote = 'alert';
        h.emoteTimer = 0.9;
        h.cooldown = 1.2;
        const dx = h.x - this.mouseX;
        const dy = h.y - this.mouseY;
        const len = Math.hypot(dx, dy) || 1;
        h.vx = (dx / len) * 26;
        h.vy = (dy / len) * 18;
        h.facing = h.vx >= 0 ? 1 : -1;
      }
      h.stateTimer -= dt;
      if (h.stateTimer <= 0) {
        const roll = Math.random();
        if (roll < 0.65) {
          h.state = roll < 0.2 ? 'trot' : 'walk';
          const ang = Math.random() * Math.PI * 2;
          const spd = h.state === 'trot' ? 24 : 13;
          h.vx = Math.cos(ang) * spd;
          h.vy = Math.sin(ang) * spd * 0.72;
          h.facing = h.vx >= 0 ? 1 : -1;
          h.stateTimer = 2.0 + Math.random() * 2.8;
        } else if (roll < 0.85) {
          h.state = 'graze';
          h.vx = 0;
          h.vy = 0;
          h.stateTimer = 1.8 + Math.random() * 2.2;
        } else {
          h.state = 'idle';
          h.vx = 0;
          h.vy = 0;
          h.stateTimer = 1.2 + Math.random() * 1.8;
        }
      }
      if (h.state === 'walk' || h.state === 'trot') {
        h.x += h.vx * dt;
        h.y += h.vy * dt;
      }
      if (h.x < 10) { h.x = 10; h.vx = Math.abs(h.vx); h.facing = 1; }
      else if (h.x > this.gridW - 10) { h.x = this.gridW - 10; h.vx = -Math.abs(h.vx); h.facing = -1; }
      if (h.y < 14) { h.y = 14; h.vy = Math.abs(h.vy); }
      else if (h.y > this.gridH - 8) { h.y = this.gridH - 8; h.vy = -Math.abs(h.vy); }
    }

    // Rare wild rabbits hopping across the screen
    this.rabbitSpawnTimer -= dt;
    if (this.rabbitSpawnTimer <= 0) {
      this.rabbitSpawnTimer = 14 + Math.random() * 14;
      if (this.wildRabbits.length < 1) {
        const fromLeft = Math.random() < 0.5;
        const speed = 28 + Math.random() * 12;
        this.wildRabbits.push({
          x: fromLeft ? -8 : this.gridW + 8,
          y: 18 + Math.random() * Math.max(20, this.gridH - 30),
          vx: fromLeft ? speed : -speed,
          vy: (Math.random() - 0.5) * 4,
          facing: fromLeft ? 1 : -1,
          hopPhase: 0,
          hopZ: 0,
          variant: Math.floor(Math.random() * 3),
        });
      }
    }

    for (let i = this.wildRabbits.length - 1; i >= 0; i--) {
      const r = this.wildRabbits[i];
      r.hopPhase += dt * 11;
      r.hopZ = Math.abs(Math.sin(r.hopPhase)) * 4.5;
      r.x += r.vx * dt;
      r.y += r.vy * dt;
      if (r.y < 14) {
        r.y = 14;
        r.vy = Math.abs(r.vy);
      } else if (r.y > this.gridH - 8) {
        r.y = this.gridH - 8;
        r.vy = -Math.abs(r.vy);
      }
      if (r.x < -14 || r.x > this.gridW + 14) {
        this.wildRabbits.splice(i, 1);
      }
    }

    // Update blue jays & cardinals
    for (const bird of this.songbirds) {
      bird.stateTimer -= dt;
      if (bird.state === 'perch') {
        const startled =
          this.mouseActive && Math.hypot(bird.x - this.mouseX, bird.y - this.mouseY) < 16;
        if (bird.stateTimer <= 0 || startled) {
          bird.state = 'fly';
          const vx = (Math.random() < 0.5 ? 1 : -1) * (20 + Math.random() * 12);
          bird.vx = vx;
          bird.vy = (Math.random() - 0.5) * 10;
          bird.facing = vx >= 0 ? 1 : -1;
          bird.stateTimer = 3.5 + Math.random() * 4.5;
        }
      } else {
        bird.wingPhase += dt * 18;
        bird.z = Math.min(18, bird.z + dt * 14);
        bird.x += bird.vx * dt;
        bird.y += (bird.vy + Math.sin(tSec * 2 + bird.wingPhase * 0.1) * 3) * dt;

        if (bird.x < -10) bird.x = this.gridW + 9;
        if (bird.x > this.gridW + 10) bird.x = -9;
        if (bird.y < 14) {
          bird.y = 14;
          bird.vy = Math.abs(bird.vy);
        } else if (bird.y > this.gridH - 12) {
          bird.y = this.gridH - 12;
          bird.vy = -Math.abs(bird.vy);
        }

        if (bird.stateTimer <= 0) {
          bird.state = 'perch';
          bird.z = 0;
          bird.stateTimer = 2.5 + Math.random() * 4;
        }
      }
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.vz -= p.gravity * dt;
      if (p.z < 0) {
        p.z = 0;
        p.vz = -p.vz * 0.4;
        p.vx *= 0.6;
        p.vy *= 0.6;
      }
    }

    // Update butterflies
    for (const b of this.butterflies) {
      b.phase += dt * 12;
      b.x += (b.vx + Math.sin(tSec * 2 + b.phase) * 4) * dt;
      b.y += (b.vy + Math.cos(tSec * 1.7 + b.phase) * 3) * dt;
      if (b.x < -6) b.x = this.gridW + 5;
      if (b.x > this.gridW + 6) b.x = -5;
      if (b.y < -6) b.y = this.gridH + 5;
      if (b.y > this.gridH + 6) b.y = -5;
    }
  }

  // ---------- Pixel-Art Rendering ----------

  private render(tSec: number): void {
    const ctx = this.ctx;
    const W = this.gridW;
    const H = this.gridH;

    // 1. Cozy Stardew/Animal Crossing meadow grass
    ctx.fillStyle = '#73be4d';
    ctx.fillRect(0, 0, W, H);

    // Subtle grass bands / texture patches
    ctx.fillStyle = '#6ab346';
    for (let y = 0; y < H; y += 16) {
      for (let x = ((y / 16) % 2) * 16; x < W; x += 32) {
        ctx.fillRect(x, y, 16, 8);
      }
    }

    // 2. Cozy golden-tan dirt paths around the pens & crop rows
    this.drawPaths(ctx);

    // 3. Pen interiors (soil, mud puddle, hay bales, troughs, top fence)
    for (const pen of this.pens) {
      this.drawPenBackground(ctx, pen);
    }

    // 3b. Mottled grass patches & dense tufts/wildflowers in AND out of pens
    for (const gp of this.grassPatches) {
      ctx.fillStyle = gp.c;
      ctx.fillRect(gp.x, gp.y, gp.w, gp.h);
    }
    for (const g of this.grassDetails) {
      if (g.type === 'tuft') {
        ctx.fillStyle = '#4e9132';
        ctx.fillRect(g.x, g.y, 1, 2);
        ctx.fillRect(g.x + 2, g.y + 1, 1, 1);
        ctx.fillStyle = '#8ad362';
        ctx.fillRect(g.x + 1, g.y - 1, 1, 1);
      } else if (g.type === 'clover') {
        ctx.fillStyle = '#8ad362';
        ctx.fillRect(g.x, g.y, 2, 1);
        ctx.fillRect(g.x + 1, g.y - 1, 1, 2);
      } else {
        ctx.fillStyle = '#5a9e39';
        ctx.fillRect(g.x, g.y + 1, 1, 1);
        ctx.fillStyle = g.type === 'flowerW' ? '#fffbe6' : '#ffd84d';
        ctx.fillRect(g.x, g.y, 1, 1);
      }
    }

    for (const pen of this.pens) {
      this.drawFenceTop(ctx, pen);
    }

    // 5. Tilled soil rows under wheat & corn
    this.drawCropSoil(ctx);

    // 6. Depth-sorted entities (crops, animals, trees) by Y coordinate
    type DrawItem = { y: number; draw: () => void };
    const drawList: DrawItem[] = [];

    for (const c of this.crops) {
      drawList.push({ y: c.y, draw: () => this.drawCrop(ctx, c, tSec) });
    }
    for (const g of this.tallGrass) {
      drawList.push({ y: g.y, draw: () => this.drawTallGrass(ctx, g, tSec) });
    }
    for (const f of this.specialtyFlowers) {
      drawList.push({ y: f.y, draw: () => this.drawSpecialtyFlower(ctx, f, tSec) });
    }
    for (const b of this.blueberryBushes) {
      drawList.push({ y: b.y, draw: () => this.drawBlueberryBush(ctx, b) });
    }
    for (const r of this.wildRabbits) {
      drawList.push({ y: r.y, draw: () => this.drawWildRabbit(ctx, r) });
    }
    for (const bird of this.songbirds) {
      drawList.push({ y: bird.y + (bird.state === 'fly' ? 1000 : 0), draw: () => this.drawSongbird(ctx, bird) });
    }
    for (const a of this.animals) {
      drawList.push({ y: a.y, draw: () => this.drawAnimal(ctx, a) });
    }
    for (const h of this.horses) {
      drawList.push({ y: h.y, draw: () => this.drawHorse(ctx, h) });
    }
    for (const tr of this.trees) {
      drawList.push({ y: tr.y, draw: () => this.drawAppleTree(ctx, tr) });
    }
    for (const ok of this.oakTrees) {
      drawList.push({ y: ok.y, draw: () => this.drawOakTree(ctx, ok) });
    }

    drawList.sort((a, b) => a.y - b.y);
    for (const item of drawList) item.draw();

    // 7. Bottom & side fences (drawn after animals inside pens for crisp 2.5D depth)
    for (const pen of this.pens) {
      this.drawFenceSidesAndBottom(ctx, pen);
    }

    // 8. Particles & butterflies
    for (const p of this.particles) {
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y - p.z), p.size, p.size);
    }
    for (const b of this.butterflies) {
      const wing = Math.sin(b.phase) > 0 ? 2 : 1;
      ctx.fillStyle = b.color;
      ctx.fillRect(Math.round(b.x) - wing, Math.round(b.y), wing, 1);
      ctx.fillRect(Math.round(b.x) + 1, Math.round(b.y), wing, 1);
    }
  }

  private drawPaths(ctx: CanvasRenderingContext2D): void {
    if (this.pens.length < 4) return;
    const p0 = this.pens[0];
    const p1 = this.pens[1];
    const p2 = this.pens[2];

    const midX = Math.floor((p0.x + p0.w + p1.x) / 2) - 3;
    const midY = Math.floor((p0.y + p0.h + p2.y) / 2) - 3;
    const rightPathX = p1.x + p1.w + 3;

    ctx.fillStyle = '#d4a66a';
    // Horizontal path between top & bottom pens
    ctx.fillRect(p0.x - 4, midY, rightPathX - p0.x + 12, 7);
    // Vertical path between left & right pens
    ctx.fillRect(midX, p0.y - 4, 7, p2.y + p2.h - p0.y + 8);
    // Vertical path separating pens from crops/orchard
    ctx.fillRect(rightPathX, 6, 7, this.gridH - 12);

    // Warm pebble highlights on path
    ctx.fillStyle = '#e4bc82';
    for (let x = p0.x; x < rightPathX; x += 11) {
      ctx.fillRect(x, midY + 2, 2, 1);
      ctx.fillRect(x + 5, midY + 4, 1, 1);
    }
    for (let y = 10; y < this.gridH - 12; y += 10) {
      ctx.fillRect(rightPathX + 2, y, 2, 1);
      ctx.fillRect(midX + 2, y, 1, 1);
    }
  }

  private drawPenBackground(ctx: CanvasRenderingContext2D, pen: PenRect): void {
    // Cozy worn pasture inside pen
    ctx.fillStyle = pen.kind === 'pig' ? '#8ab850' : '#7ec956';
    ctx.fillRect(pen.x + 2, pen.y + 4, pen.w - 4, pen.h - 6);

    if (pen.kind === 'chicken') {
      // Tiny wooden coop in top-left corner of pen
      const cx = pen.x + 6;
      const cy = pen.y + 5;
      ctx.fillStyle = '#b9483b'; // red roof
      ctx.fillRect(cx, cy, 12, 5);
      ctx.fillStyle = '#993429';
      ctx.fillRect(cx + 1, cy + 4, 10, 1);
      ctx.fillStyle = '#d89b5a'; // wood walls
      ctx.fillRect(cx + 1, cy + 5, 10, 6);
      ctx.fillStyle = '#4e311d'; // coop door
      ctx.fillRect(cx + 4, cy + 7, 4, 4);
      // Water trough & cozy cushion
      this.drawWaterTrough(ctx, pen.x + pen.w - 17, pen.y + 7);
      this.drawCushion(ctx, pen.x + 7, pen.y + pen.h - 11, '#f43f5e', '#ffe4e6');
    } else if (pen.kind === 'cow') {
      // Hay bale, water trough & cushion
      const hx = pen.x + pen.w - 16;
      const hy = pen.y + 7;
      ctx.fillStyle = '#e5b842';
      ctx.fillRect(hx, hy, 10, 6);
      ctx.fillStyle = '#c4912c';
      ctx.fillRect(hx, hy + 4, 10, 2);
      ctx.fillStyle = '#b57b39';
      ctx.fillRect(hx + 3, hy, 1, 6);
      ctx.fillRect(hx + 7, hy, 1, 6);
      this.drawWaterTrough(ctx, pen.x + 6, pen.y + 8);
      this.drawCushion(ctx, pen.x + pen.w - 16, pen.y + pen.h - 11, '#3b82f6', '#dbeafe');
    } else if (pen.kind === 'pig') {
      // Cozy mud puddle, water trough & cushion
      const mx = pen.x + Math.floor(pen.w * 0.55);
      const my = pen.y + Math.floor(pen.h * 0.45);
      ctx.fillStyle = '#7c5333';
      ctx.fillRect(mx, my, 16, 9);
      ctx.fillRect(mx - 2, my + 2, 20, 5);
      ctx.fillStyle = '#996a44';
      ctx.fillRect(mx + 2, my + 2, 10, 4);
      this.drawWaterTrough(ctx, pen.x + 7, pen.y + 8);
      this.drawCushion(ctx, pen.x + 7, pen.y + pen.h - 11, '#f59e0b', '#fef3c7');
    } else if (pen.kind === 'sheep') {
      // Clover patch, water trough & cushion
      ctx.fillStyle = '#9ae06e';
      ctx.fillRect(pen.x + 8, pen.y + 10, 12, 8);
      this.drawWaterTrough(ctx, pen.x + pen.w - 18, pen.y + 8);
      this.drawCushion(ctx, pen.x + pen.w - 16, pen.y + pen.h - 11, '#a855f7', '#f3e8ff');
    }
  }

  private drawWaterTrough(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    ctx.fillStyle = '#5c3a21';
    ctx.fillRect(x, y, 12, 5);
    ctx.fillStyle = '#7a4f2b';
    ctx.fillRect(x + 1, y, 10, 1);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(x + 1, y + 1, 10, 3);
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(x + 2, y + 2, 4, 1);
  }

  private drawCushion(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    primaryColor: string,
    trimColor: string
  ): void {
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.fillRect(x, y + 4, 10, 2);
    ctx.fillStyle = trimColor;
    ctx.fillRect(x, y, 10, 5);
    ctx.fillStyle = primaryColor;
    ctx.fillRect(x + 1, y + 1, 8, 3);
    ctx.fillStyle = trimColor;
    ctx.fillRect(x + 4, y + 2, 2, 1);
  }

  private drawFenceTop(ctx: CanvasRenderingContext2D, pen: PenRect): void {
    // Top wooden rail + posts
    ctx.fillStyle = '#b97b45';
    ctx.fillRect(pen.x, pen.y + 1, pen.w, 2);
    ctx.fillStyle = '#8c582c';
    ctx.fillRect(pen.x, pen.y + 3, pen.w, 1);
    for (let x = pen.x; x <= pen.x + pen.w - 2; x += 8) {
      this.drawFencePost(ctx, x, pen.y);
    }
  }

  private drawFenceSidesAndBottom(ctx: CanvasRenderingContext2D, pen: PenRect): void {
    // Left and right rails
    ctx.fillStyle = '#a36836';
    ctx.fillRect(pen.x, pen.y + 2, 2, pen.h - 2);
    ctx.fillRect(pen.x + pen.w - 2, pen.y + 2, 2, pen.h - 2);
    for (let y = pen.y + 8; y < pen.y + pen.h - 4; y += 8) {
      this.drawFencePost(ctx, pen.x, y);
      this.drawFencePost(ctx, pen.x + pen.w - 2, y);
    }

    // Bottom rail with a cute gate gap in the middle
    const gateLeft = pen.x + Math.floor(pen.w / 2) - 5;
    const gateRight = gateLeft + 10;
    ctx.fillStyle = '#b97b45';
    ctx.fillRect(pen.x, pen.y + pen.h - 3, gateLeft - pen.x, 2);
    ctx.fillRect(gateRight, pen.y + pen.h - 3, pen.x + pen.w - gateRight, 2);
    ctx.fillStyle = '#8c582c';
    ctx.fillRect(pen.x, pen.y + pen.h - 1, gateLeft - pen.x, 1);
    ctx.fillRect(gateRight, pen.y + pen.h - 1, pen.x + pen.w - gateRight, 1);

    for (let x = pen.x; x <= pen.x + pen.w - 2; x += 8) {
      if (x > gateLeft + 1 && x < gateRight - 2) continue;
      this.drawFencePost(ctx, x, pen.y + pen.h - 4);
    }
  }

  private drawFencePost(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    ctx.fillStyle = '#8c582c';
    ctx.fillRect(x, y, 2, 5);
    ctx.fillStyle = '#d4945a';
    ctx.fillRect(x, y, 2, 1);
  }

  private drawCropSoil(ctx: CanvasRenderingContext2D): void {
    if (this.crops.length === 0) return;
    ctx.fillStyle = '#99643a';
    for (const c of this.crops) {
      ctx.fillRect(Math.round(c.x) - 2, Math.round(c.y) - 1, 5, 3);
    }
  }

  private drawCrop(ctx: CanvasRenderingContext2D, c: CropStalk, tSec: number): void {
    const sway = Math.round(Math.sin(tSec * 2.6 + c.phase) * (0.7 + c.rustle * 1.8));
    const x = Math.round(c.x);
    const y = Math.round(c.y);

    if (c.kind === 'wheat') {
      // Base green stem + tall golden wheat head
      ctx.fillStyle = '#73a83b';
      ctx.fillRect(x, y - 3, 1, 3);
      ctx.fillRect(x + 1, y - 2, 1, 2);
      ctx.fillStyle = '#e5b842';
      ctx.fillRect(x + sway, y - 6, 2, 3);
      ctx.fillStyle = '#ffe175';
      ctx.fillRect(x + sway, y - 7, 1, 2);
    } else {
      // Tall lush corn stalk with bright yellow corn cob & tassel
      ctx.fillStyle = '#3d8c40';
      ctx.fillRect(x, y - 7, 2, 7);
      ctx.fillStyle = '#59ab4b';
      ctx.fillRect(x - 1 + sway, y - 5, 1, 2);
      ctx.fillRect(x + 2 + sway, y - 6, 1, 2);
      // Yellow corn cob
      ctx.fillStyle = '#ffd93d';
      ctx.fillRect(x + 1 + sway, y - 5, 2, 3);
      // Top tassel
      ctx.fillStyle = '#e8c468';
      ctx.fillRect(x + sway, y - 9, 2, 2);
    }
  }

  private drawAppleTree(ctx: CanvasRenderingContext2D, tr: AppleTree): void {
    const jiggle = tr.shakeTimer > 0 ? Math.round(Math.sin(tr.shakeTimer * 55) * 1.5) : 0;
    const x = Math.round(tr.x);
    const y = Math.round(tr.y);

    // Soft ground shadow
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.fillRect(x - 7, y - 1, 14, 3);

    // Sturdy brown trunk
    ctx.fillStyle = '#7a4b29';
    ctx.fillRect(x - 2, y - 9, 4, 9);
    ctx.fillStyle = '#99623a';
    ctx.fillRect(x - 1, y - 9, 1, 8);

    // Layered Animal Crossing style rounded leafy canopy
    const cx = x + jiggle;
    ctx.fillStyle = '#357a38';
    ctx.fillRect(cx - 9, y - 20, 18, 12);
    ctx.fillRect(cx - 7, y - 23, 14, 17);

    ctx.fillStyle = '#4ea345';
    ctx.fillRect(cx - 8, y - 21, 16, 10);
    ctx.fillRect(cx - 5, y - 24, 10, 4);

    ctx.fillStyle = '#6ec458';
    ctx.fillRect(cx - 6, y - 22, 9, 5);

    // Bright red pixel apples
    for (const ap of tr.apples) {
      ctx.fillStyle = '#e03131';
      ctx.fillRect(cx + ap.dx, y + ap.dy, 2, 2);
      ctx.fillStyle = '#ff8787';
      ctx.fillRect(cx + ap.dx, y + ap.dy, 1, 1);
    }
  }

  private drawAnimal(ctx: CanvasRenderingContext2D, a: Animal): void {
    const x = Math.round(a.x);
    const y = Math.round(a.y);
    const drawY = Math.round(y - a.hopY);
    const step = a.state === 'walk' || a.state === 'excited' ? (Math.sin(a.animPhase) > 0 ? 1 : 0) : 0;
    const headBob = a.state === 'graze' ? 1 : 0;

    // Ground shadow
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(x - 3, y, 6, 2);

    ctx.save();
    ctx.translate(x, drawY);
    ctx.scale(a.facing, 1);

    if (a.kind === 'chicken') {
      const body = a.variant === 0 ? '#ffffff' : a.variant === 1 ? '#e8b878' : '#ffe36e';
      const shade = a.variant === 0 ? '#cbd5e1' : a.variant === 1 ? '#b87f3e' : '#e0b32b';
      const wing = a.variant === 0 ? '#e2e8f0' : a.variant === 1 ? '#c99352' : '#f2c94c';
      // Legs & toes
      ctx.fillStyle = '#e8932c';
      ctx.fillRect(-2, -1, 1, 1);
      ctx.fillRect(1, -1 - step, 1, 1);
      // Tail feathers
      ctx.fillStyle = shade;
      ctx.fillRect(-4, -5, 1, 2);
      ctx.fillRect(-5, -6, 1, 1);
      // Body + belly shading
      ctx.fillStyle = body;
      ctx.fillRect(-3, -5, 5, 4);
      ctx.fillRect(-2, -6 + headBob, 4, 2);
      ctx.fillStyle = shade;
      ctx.fillRect(-3, -2, 4, 1);
      // Wing & feather highlight
      ctx.fillStyle = wing;
      ctx.fillRect(-2, -4, 3, 2);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-1, -4, 1, 1);
      // Comb, Wattle & Beak
      ctx.fillStyle = '#e03b3b';
      ctx.fillRect(0, -7 + headBob, 2, 1);
      ctx.fillRect(1, -4 + headBob, 1, 1);
      ctx.fillStyle = '#f2a93b';
      ctx.fillRect(2, -5 + headBob, 2, 1);
      // Eye
      ctx.fillStyle = '#1e1e1e';
      ctx.fillRect(1, -6 + headBob, 1, 1);
    } else if (a.kind === 'cow') {
      const coat = a.variant === 2 ? '#b37447' : '#ffffff';
      const shade = a.variant === 2 ? '#8f5933' : '#e2e8f0';
      const spot = a.variant === 2 ? '#61381b' : '#2c2c2c';
      // Swishing tail
      ctx.fillStyle = spot;
      ctx.fillRect(-6, -6 + step, 1, 3);
      // Legs & hooves
      ctx.fillStyle = coat;
      ctx.fillRect(-4, -2, 2, 2);
      ctx.fillRect(2, -2 - step, 2, 2);
      ctx.fillStyle = '#292524';
      ctx.fillRect(-4, -1, 2, 1);
      ctx.fillRect(2, -1 - step, 2, 1);
      // Body + belly shadow
      ctx.fillStyle = coat;
      ctx.fillRect(-5, -7, 9, 5);
      ctx.fillStyle = shade;
      ctx.fillRect(-5, -3, 8, 1);
      // Detailed spots & saddle patch
      ctx.fillStyle = spot;
      ctx.fillRect(-4, -7, 3, 2);
      ctx.fillRect(-1, -5, 2, 2);
      ctx.fillRect(2, -6, 2, 2);
      // Udder detail
      ctx.fillStyle = '#f9a8d4';
      ctx.fillRect(-1, -2, 2, 1);
      // Head, ear, snout & horns
      ctx.fillStyle = coat;
      ctx.fillRect(3, -9 + headBob, 4, 4);
      ctx.fillStyle = spot;
      ctx.fillRect(2, -9 + headBob, 1, 1); // ear
      ctx.fillStyle = '#f4b6c2';
      ctx.fillRect(5, -6 + headBob, 3, 2);
      ctx.fillStyle = '#be185d';
      ctx.fillRect(7, -6 + headBob, 1, 1); // nostril
      ctx.fillStyle = '#d4c392';
      ctx.fillRect(3, -10 + headBob, 1, 1);
      ctx.fillRect(5, -10 + headBob, 1, 1);
      // Eye
      ctx.fillStyle = '#1e1e1e';
      ctx.fillRect(5, -8 + headBob, 1, 1);
    } else if (a.kind === 'pig') {
      const skin = a.variant === 1 ? '#f59ab0' : '#ffb3c6';
      const shade = '#d96b88';
      const rim = '#ffd1dc';
      // Legs & hooves
      ctx.fillStyle = shade;
      ctx.fillRect(-3, -2, 1, 2);
      ctx.fillRect(2, -2 - step, 1, 2);
      ctx.fillStyle = '#4a2c2a';
      ctx.fillRect(-3, -1, 1, 1);
      ctx.fillRect(2, -1 - step, 1, 1);
      // Body + top rim + belly shade
      ctx.fillStyle = skin;
      ctx.fillRect(-4, -6, 8, 4);
      ctx.fillStyle = rim;
      ctx.fillRect(-3, -6, 6, 1);
      ctx.fillStyle = shade;
      ctx.fillRect(-4, -3, 7, 1);
      // Curly tail
      ctx.fillStyle = shade;
      ctx.fillRect(-5, -5, 1, 1);
      ctx.fillRect(-6, -6, 1, 1);
      // Head, floppy ear & snout
      ctx.fillStyle = skin;
      ctx.fillRect(2, -8 + headBob, 4, 5);
      ctx.fillStyle = shade;
      ctx.fillRect(2, -8 + headBob, 2, 1); // ear
      ctx.fillRect(5, -5 + headBob, 2, 2); // snout
      ctx.fillStyle = '#9d174d';
      ctx.fillRect(6, -5 + headBob, 1, 1); // nostril
      // Eye
      ctx.fillStyle = '#1e1e1e';
      ctx.fillRect(4, -7 + headBob, 1, 1);
    } else if (a.kind === 'sheep') {
      const wool = a.variant === 2 ? '#e6dec8' : '#fffdf5';
      const woolShade = a.variant === 2 ? '#c7bda3' : '#e2dcc8';
      // Legs
      ctx.fillStyle = '#333333';
      ctx.fillRect(-3, -2, 1, 2);
      ctx.fillRect(2, -2 - step, 1, 2);
      // Fluffy layered wool body
      ctx.fillStyle = wool;
      ctx.fillRect(-4, -7, 8, 5);
      ctx.fillRect(-3, -8, 6, 1);
      ctx.fillRect(-5, -6, 1, 3);
      ctx.fillStyle = woolShade;
      ctx.fillRect(-4, -3, 7, 1);
      ctx.fillRect(-2, -6, 2, 1);
      ctx.fillRect(1, -5, 2, 1);
      // Dark face & ear
      ctx.fillStyle = '#2e2e2e';
      ctx.fillRect(3, -6 + headBob, 3, 3);
      ctx.fillRect(2, -6 + headBob, 1, 1);
      // Wool tuft on head
      ctx.fillStyle = wool;
      ctx.fillRect(3, -7 + headBob, 2, 1);
      // Eye
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(4, -5 + headBob, 1, 1);
    }

    ctx.restore();

    // Floating pixel emote bubble
    if (a.emote) {
      this.drawEmote(ctx, x, drawY - 12, a.emote);
    }
  }

  private drawEmote(ctx: CanvasRenderingContext2D, x: number, y: number, emote: EmoteKind): void {
    // Tiny white speech pill
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x - 3, y - 5, 7, 6);
    ctx.fillRect(x - 1, y + 1, 2, 1);

    if (emote === 'heart') {
      ctx.fillStyle = '#e83b5c';
      ctx.fillRect(x - 2, y - 4, 2, 2);
      ctx.fillRect(x + 1, y - 4, 2, 2);
      ctx.fillRect(x - 1, y - 3, 3, 2);
      ctx.fillRect(x, y - 1, 1, 1);
    } else if (emote === 'note') {
      ctx.fillStyle = '#2d82d6';
      ctx.fillRect(x - 1, y - 2, 2, 2);
      ctx.fillRect(x, y - 4, 1, 3);
      ctx.fillRect(x + 1, y - 4, 1, 1);
    } else if (emote === 'alert') {
      ctx.fillStyle = '#e83b3b';
      ctx.fillRect(x, y - 4, 1, 2);
      ctx.fillRect(x, y - 1, 1, 1);
    } else {
      ctx.fillStyle = '#d97706';
      ctx.fillRect(x - 1, y - 4, 2, 1);
      ctx.fillRect(x, y - 3, 1, 1);
      ctx.fillRect(x, y - 1, 1, 1);
    }
  }

  private drawTallGrass(ctx: CanvasRenderingContext2D, g: TallGrass, tSec: number): void {
    const sway = Math.round(Math.sin(tSec * 2.5 + g.phase) * (0.9 + g.rustle * 1.6));
    const x = Math.round(g.x);
    const y = Math.round(g.y);
    const h = g.height;

    ctx.fillStyle = '#478d31';
    ctx.fillRect(x - 1, y - 2, 1, 2);
    ctx.fillRect(x + 1, y - 2, 1, 2);
    ctx.fillRect(x + 3, y - 1, 1, 1);

    ctx.fillStyle = '#5fb041';
    ctx.fillRect(x - 1 + sway, y - h, 1, h - 1);
    ctx.fillRect(x + 1 + sway, y - h - 1, 1, h);
    ctx.fillRect(x + 3 + sway, y - h + 1, 1, h - 2);

    ctx.fillStyle = '#8ad362';
    ctx.fillRect(x + 1 + sway, y - h - 1, 1, 1);
    ctx.fillRect(x - 1 + sway, y - h, 1, 1);
  }

  private drawBlueberryBush(ctx: CanvasRenderingContext2D, b: BlueberryBush): void {
    const jiggle = b.shakeTimer > 0 ? Math.round(Math.sin(b.shakeTimer * 55) * 1.2) : 0;
    const x = Math.round(b.x) + jiggle;
    const y = Math.round(b.y);

    // Soft ground shadow
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.fillRect(x - 6, y - 1, 12, 2);

    // Leafy pixel bush body
    ctx.fillStyle = '#256631';
    ctx.fillRect(x - 6, y - 7, 12, 6);
    ctx.fillRect(x - 4, y - 9, 8, 2);

    ctx.fillStyle = '#368a44';
    ctx.fillRect(x - 5, y - 8, 10, 5);
    ctx.fillRect(x - 3, y - 10, 6, 2);

    ctx.fillStyle = '#4ea656';
    ctx.fillRect(x - 3, y - 9, 6, 3);

    // Bright pixel blueberries
    for (const berry of b.berries) {
      ctx.fillStyle = '#1d4ed8';
      ctx.fillRect(x + berry.dx, y + berry.dy, 2, 2);
      ctx.fillStyle = '#60a5fa';
      ctx.fillRect(x + berry.dx, y + berry.dy, 1, 1);
    }
  }

  private drawWildRabbit(ctx: CanvasRenderingContext2D, r: WildRabbit): void {
    const x = Math.round(r.x);
    const y = Math.round(r.y);
    const z = Math.round(r.hopZ);
    const dir = r.facing;

    const bodies = ['#b47b4e', '#f5e6c8', '#d4d4d8'];
    const bellies = ['#f3e2c7', '#ffffff', '#ffffff'];
    const bodyCol = bodies[r.variant % bodies.length];
    const bellyCol = bellies[r.variant % bellies.length];

    // Ground shadow
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(x - 2, y, 5, 1);

    const ry = y - z;

    // Fluffy white cotton tail
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x - dir * 3, ry - 2, 1, 2);

    // Plump pixel body
    ctx.fillStyle = bodyCol;
    ctx.fillRect(x - 2, ry - 3, 5, 3);
    ctx.fillStyle = bellyCol;
    ctx.fillRect(x - 1, ry - 1, 3, 1);

    // Head + tall ears
    ctx.fillStyle = bodyCol;
    ctx.fillRect(x + dir * 1, ry - 5, 3, 3);
    ctx.fillRect(x + dir * 1, ry - 8, 1, 3);
    ctx.fillRect(x + dir * 2, ry - 7, 1, 2);

    // Eye & pink nose
    ctx.fillStyle = '#1e1e1e';
    ctx.fillRect(x + dir * 3, ry - 4, 1, 1);
    ctx.fillStyle = '#f472b6';
    ctx.fillRect(x + dir * 4, ry - 3, 1, 1);
  }

  private drawSpecialtyFlower(ctx: CanvasRenderingContext2D, f: SpecialtyFlower, tSec: number): void {
    const sway = Math.round(Math.sin(tSec * 2.1 + f.phase) * 0.7);
    const x = Math.round(f.x);
    const y = Math.round(f.y);

    if (f.kind === 'rose') {
      ctx.fillStyle = '#2f7d32';
      ctx.fillRect(x, y - 4, 1, 4);
      ctx.fillRect(x - 1, y - 2, 1, 1);
      ctx.fillRect(x + 1, y - 3, 1, 1);
      // Layered crimson rose bloom
      ctx.fillStyle = '#be123c';
      ctx.fillRect(x - 1 + sway, y - 6, 3, 3);
      ctx.fillStyle = '#f43f5e';
      ctx.fillRect(x - 1 + sway, y - 6, 2, 2);
      ctx.fillStyle = '#fda4af';
      ctx.fillRect(x + sway, y - 6, 1, 1);
    } else if (f.kind === 'dandelion') {
      ctx.fillStyle = '#4d9435';
      ctx.fillRect(x, y - 3, 1, 3);
      ctx.fillRect(x - 1, y - 1, 1, 1);
      // Bright golden fluffy dandelion head
      ctx.fillStyle = '#eab308';
      ctx.fillRect(x - 1 + sway, y - 5, 3, 2);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(x + sway, y - 6, 1, 2);
    } else if (f.kind === 'peony') {
      ctx.fillStyle = '#2f7d32';
      ctx.fillRect(x, y - 4, 1, 4);
      ctx.fillRect(x - 1, y - 2, 3, 1);
      // Lush rounded pink peony bloom
      ctx.fillStyle = '#db2777';
      ctx.fillRect(x - 2 + sway, y - 6, 5, 3);
      ctx.fillStyle = '#f472b6';
      ctx.fillRect(x - 1 + sway, y - 7, 3, 3);
      ctx.fillStyle = '#fbcfe8';
      ctx.fillRect(x + sway, y - 6, 1, 1);
    } else {
      // Tall sunflower
      ctx.fillStyle = '#3f8a36';
      ctx.fillRect(x, y - 7, 1, 7);
      ctx.fillRect(x - 1, y - 4, 1, 1);
      ctx.fillRect(x + 1, y - 3, 1, 1);
      // Yellow petal ring + brown seed center
      ctx.fillStyle = '#facc15';
      ctx.fillRect(x - 2 + sway, y - 10, 5, 4);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(x - 1 + sway, y - 11, 3, 6);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(x - 1 + sway, y - 9, 3, 2);
    }
  }

  private drawSongbird(ctx: CanvasRenderingContext2D, bird: Songbird): void {
    const x = Math.round(bird.x);
    const y = Math.round(bird.y);
    const z = Math.round(bird.z);
    const dir = bird.facing;

    // Ground shadow
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.fillRect(x - 1, y, 3, 1);

    const by = y - z;
    const flapUp = bird.state === 'fly' && Math.sin(bird.wingPhase) > 0;

    if (bird.species === 'bluejay') {
      // Blue jay: royal/sky blue back + crest, white belly, black collar/eye
      ctx.fillStyle = '#2563eb';
      ctx.fillRect(x - 1, by - 3, 3, 2); // body
      ctx.fillRect(x + dir, by - 4, 2, 2); // head
      ctx.fillRect(x + dir, by - 5, 1, 1); // crest
      ctx.fillStyle = '#60a5fa';
      ctx.fillRect(x - dir * 2, by - 2, 2, 1); // tail
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(x, by - 2, 2, 1); // white chest
      ctx.fillStyle = '#18181b';
      ctx.fillRect(x + dir * 2, by - 4, 1, 1); // eye
      ctx.fillRect(x + dir * 3, by - 3, 1, 1); // beak
      if (bird.state === 'fly') {
        ctx.fillStyle = '#3b82f6';
        ctx.fillRect(x - 1, flapUp ? by - 5 : by - 1, 2, 2);
      }
    } else {
      // Cardinal: vivid crimson body + pointed crest, black face mask, orange beak
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(x - 1, by - 3, 3, 2); // body
      ctx.fillRect(x + dir, by - 4, 2, 2); // head
      ctx.fillRect(x + dir, by - 5, 1, 1); // crest
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(x - dir * 2, by - 2, 2, 1); // tail
      ctx.fillStyle = '#18181b';
      ctx.fillRect(x + dir * 2, by - 4, 1, 1); // black mask/eye
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(x + dir * 3, by - 3, 1, 1); // orange beak
      if (bird.state === 'fly') {
        ctx.fillStyle = '#b91c1c';
        ctx.fillRect(x - 1, flapUp ? by - 5 : by - 1, 2, 2);
      }
    }
  }

  private drawHorse(ctx: CanvasRenderingContext2D, h: Horse): void {
    const x = Math.round(h.x);
    const y = Math.round(h.y);
    const drawY = Math.round(y - h.hopY);
    const moving = h.state === 'walk' || h.state === 'trot';
    const stepA = moving ? (Math.sin(h.animPhase) > 0 ? 1 : 0) : 0;
    const stepB = moving ? (Math.cos(h.animPhase) > 0 ? 1 : 0) : 0;
    const headBob = h.state === 'graze' ? 3 : 0;

    // Ground shadow
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.fillRect(x - 6, y, 12, 2);

    ctx.save();
    ctx.translate(x, drawY);
    ctx.scale(h.facing, 1);

    const coat = h.variant === 0 ? '#9a5428' : '#e6c280';
    const coatShade = h.variant === 0 ? '#733b18' : '#c49b52';
    const coatHi = h.variant === 0 ? '#b86c39' : '#f5dca8';
    const mane = h.variant === 0 ? '#29170b' : '#fffbeb';

    // Flowing tail
    ctx.fillStyle = mane;
    ctx.fillRect(-8, -9 + stepA, 2, 5);
    ctx.fillRect(-9, -7 + stepA, 1, 4);

    // 4 animated legs + dark hooves
    ctx.fillStyle = coatShade;
    ctx.fillRect(-5, -5, 2, 4 - stepB);
    ctx.fillRect(2, -5, 2, 4 - stepA);
    ctx.fillStyle = coat;
    ctx.fillRect(-3, -5, 2, 4 - stepA);
    ctx.fillRect(4, -5, 2, 4 - stepB);
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(-5, -2 - stepB, 2, 1);
    ctx.fillRect(-3, -2 - stepA, 2, 1);
    ctx.fillRect(2, -2 - stepA, 2, 1);
    ctx.fillRect(4, -2 - stepB, 2, 1);

    // Muscular barrel body + saddle/blanket detail
    ctx.fillStyle = coat;
    ctx.fillRect(-6, -10, 12, 6);
    ctx.fillStyle = coatHi;
    ctx.fillRect(-5, -10, 10, 1);
    ctx.fillStyle = coatShade;
    ctx.fillRect(-6, -5, 11, 1);
    // Cozy farm saddle blanket
    ctx.fillStyle = h.variant === 0 ? '#dc2626' : '#2563eb';
    ctx.fillRect(-2, -10, 5, 3);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(-2, -8, 5, 1);

    // Neck & head
    ctx.fillStyle = coat;
    ctx.fillRect(4, -14 + headBob, 3, 5);
    ctx.fillRect(5, -15 + headBob, 5, 4);
    // Snout & white blaze
    ctx.fillStyle = coatShade;
    ctx.fillRect(9, -13 + headBob, 2, 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(8, -14 + headBob, 1, 2);
    // Flowing mane & ears
    ctx.fillStyle = mane;
    ctx.fillRect(3, -15 + headBob, 2, 5);
    ctx.fillStyle = coat;
    ctx.fillRect(5, -17 + headBob, 1, 2);
    ctx.fillRect(7, -16 + headBob, 1, 1);
    // Eye
    ctx.fillStyle = '#111111';
    ctx.fillRect(7, -14 + headBob, 1, 1);

    ctx.restore();

    if (h.emote) {
      this.drawEmote(ctx, x, drawY - 19, h.emote);
    }
  }

  private drawOakTree(ctx: CanvasRenderingContext2D, ok: OakTree): void {
    const jiggle = ok.shakeTimer > 0 ? Math.round(Math.sin(ok.shakeTimer * 55) * 1.6) : 0;
    const x = Math.round(ok.x);
    const y = Math.round(ok.y);

    // Wide soft ground shadow
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(x - 16, y - 2, 32, 5);
    ctx.fillRect(x - 12, y - 3, 24, 7);

    // Thick gnarled oak trunk + roots
    ctx.fillStyle = '#5c371d';
    ctx.fillRect(x - 4, y - 16, 8, 16);
    ctx.fillRect(x - 7, y - 3, 14, 3);
    ctx.fillStyle = '#7c4d2b';
    ctx.fillRect(x - 3, y - 16, 3, 15);
    ctx.fillStyle = '#422512';
    ctx.fillRect(x + 1, y - 15, 2, 14);
    ctx.fillRect(x - 1, y - 9, 2, 2); // bark knot

    // Extra large multi-tiered lush oak canopy
    const cx = x + jiggle;
    ctx.fillStyle = '#255e2a';
    ctx.fillRect(cx - 18, y - 32, 36, 17);
    ctx.fillRect(cx - 15, y - 37, 30, 24);
    ctx.fillRect(cx - 10, y - 40, 20, 6);

    ctx.fillStyle = '#38853c';
    ctx.fillRect(cx - 16, y - 34, 32, 15);
    ctx.fillRect(cx - 12, y - 38, 24, 18);

    ctx.fillStyle = '#56ad4c';
    ctx.fillRect(cx - 13, y - 35, 16, 8);
    ctx.fillRect(cx - 7, y - 39, 14, 6);
    ctx.fillRect(cx + 3, y - 31, 10, 6);

    // Sunlit leaf dapple highlights & acorns
    ctx.fillStyle = '#7cd162';
    ctx.fillRect(cx - 10, y - 36, 6, 3);
    ctx.fillRect(cx - 2, y - 38, 5, 3);
    ctx.fillRect(cx + 6, y - 30, 4, 2);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(cx - 9, y - 24, 2, 2);
    ctx.fillRect(cx + 7, y - 26, 2, 2);
  }
}
