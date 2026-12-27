import {
  AfterViewInit,
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
  OnInit,
  ViewChild,
  inject
} from '@angular/core';
import { GameInstructionsComponent } from '../../../../../../misc/game-instructions/game-instructions.component';
import { UserDataService } from '../../../../../../services/user-data.service';

type Direction = 'N' | 'S' | 'E' | 'W';
type VehicleKind = 'car' | 'truck2' | 'truck3' | 'truck4';
type TrafficMode = 'zen' | 'race';

interface VehiclePalette {
  body: string;
  shade: string;
  highlight: string;
  roof: string;
  label?: string;
}

interface Vehicle {
  id: number;
  kind: VehicleKind;
  dir: Direction;
  row: number; // top-left grid row
  col: number; // top-left grid col
  wCols: number; // width in grid cols
  hRows: number; // height in grid rows
  palette: VehiclePalette;
  isPolice: boolean;
  state: 'driving_in' | 'idle' | 'bumping' | 'exiting' | 'gone';
  // Animation state (in pixels / scale)
  offsetX: number;
  offsetY: number;
  velX: number;
  velY: number;
  scaleX: number;
  scaleY: number;
  spawnProgress: number;
  spawnDelay: number;
  driveInTimer: number;
  exitTimer: number;
  bumpTimer: number;
  hoverAmount: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
}

interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

const GRID_SIZE = 10;

const CAR_PALETTES: VehiclePalette[] = [
  { body: '#ff4d6d', shade: '#b5173d', highlight: '#ff8fa3', roof: '#ff758f' }, // Cherry Red
  { body: '#3a86ff', shade: '#1d4ed8', highlight: '#7cc4ff', roof: '#60a5fa' }, // Electric Blue
  { body: '#ffbe0b', shade: '#d97706', highlight: '#fde047', roof: '#ffd60a' }, // Taxi Yellow
  { body: '#2ec4b6', shade: '#0f766e', highlight: '#6ee7b7', roof: '#5eead4' }, // Mint
  { body: '#a855f7', shade: '#6b21a8', highlight: '#d8b4fe', roof: '#c084fc' }, // Grape
  { body: '#fb5607', shade: '#c2410c', highlight: '#fdba74', roof: '#fb923c' }  // Tangerine
];

const POLICE_PALETTE: VehiclePalette = {
  body: '#f8fafc',
  shade: '#94a3b8',
  highlight: '#ffffff',
  roof: '#0f172a'
};

const TRUCK_PALETTES: VehiclePalette[] = [
  { body: '#f8fafc', shade: '#94a3b8', highlight: '#ffffff', roof: '#e2e8f0' }, // Box White
  { body: '#22c55e', shade: '#15803d', highlight: '#86efac', roof: '#4ade80' }, // Cargo Green
  { body: '#ef4444', shade: '#991b1b', highlight: '#fca5a5', roof: '#f87171' }, // Fire Red
  { body: '#0ea5e9', shade: '#0369a1', highlight: '#7dd3fc', roof: '#38bdf8' }, // Sky Freight
  { body: '#eab308', shade: '#a16207', highlight: '#fef08a', roof: '#facc15' }  // Construction
];

@Component({
  selector: 'app-traffic',
  standalone: true,
  imports: [GameInstructionsComponent],
  templateUrl: './traffic.component.html',
  styleUrl: './traffic.component.scss'
})
export class TrafficComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('gameCanvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;

  private readonly userData = inject(UserDataService);

  showInstructions = true;
  gameMode: TrafficMode = 'zen';
  raceSecondsLeft = 180;
  raceOver = false;
  raceBoardsCleared = 0;
  bestRaceCleared = 0;

  vehiclesRemaining = 0;
  totalVehicles = 0;
  moves = 0;
  gridsCleared = 0;
  isClearing = false;

  private ctx!: CanvasRenderingContext2D;
  private animId = 0;
  private lastTime = 0;

  private vehicles: Vehicle[] = [];
  private particles: Particle[] = [];
  private floatingTexts: FloatingText[] = [];
  private hoveredId = -1;
  private clearBannerTimer = 0;

  // Layout metrics
  private canvasSize = 640;
  private margin = 56;
  private cellSize = 52;

  ngOnInit(): void {
    this.showInstructions = !this.userData.shouldSkipInstructions('traffic');
    this.gridsCleared = this.userData.getStat('trafficCleared');
    this.bestRaceCleared = this.userData.getHighScore('traffic-race');
  }

  ngAfterViewInit(): void {
    if (typeof window === 'undefined') return;
    const canvas = this.canvasRef.nativeElement;
    const context = canvas.getContext('2d');
    if (!context) return;
    this.ctx = context;
    this.ctx.imageSmoothingEnabled = false;
    this.updateCanvasMetrics();
    this.generateRandomGrid();
    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  ngOnDestroy(): void {
    if (typeof window === 'undefined') return;
    cancelAnimationFrame(this.animId);
  }

  @HostListener('window:resize')
  onResize(): void {
    this.updateCanvasMetrics();
  }

  setMode(mode: TrafficMode): void {
    this.gameMode = mode;
    this.restartRace();
  }

  restartRace(): void {
    this.raceSecondsLeft = 180;
    this.raceOver = false;
    this.raceBoardsCleared = 0;
    this.generateRandomGrid();
  }

  formatTimer(): string {
    const secs = Math.max(0, Math.ceil(this.raceSecondsLeft));
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  }

  private updateCanvasMetrics(): void {
    const canvas = this.canvasRef?.nativeElement;
    if (!canvas) return;
    const maxW = window.innerWidth - 24;
    const maxH = window.innerHeight - 135;
    const size = Math.max(320, Math.floor(Math.min(maxW, maxH)));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvasSize = size;
    this.margin = Math.floor(size * 0.09);
    this.cellSize = Math.floor((size - this.margin * 2) / GRID_SIZE);

    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;
    canvas.width = Math.floor(size * dpr);
    canvas.height = Math.floor(size * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.ctx.imageSmoothingEnabled = false;
  }

  /**
   * Generates a fresh random, 100%-solvable traffic grid using reverse-peeling:
   * each newly added vehicle has a clear exit ray over previously placed vehicles,
   * guaranteeing a valid removal order with zero deadlock cycles.
   */
  generateRandomGrid(): void {
    this.vehicles = [];
    this.particles = [];
    this.floatingTexts = [];
    this.hoveredId = -1;
    this.moves = 0;
    this.isClearing = false;
    this.clearBannerTimer = 0;

    const occupied: number[][] = Array.from({ length: GRID_SIZE }, () =>
      Array(GRID_SIZE).fill(-1)
    );

    const kinds: VehicleKind[] = [
      'truck4', 'truck3', 'truck3', 'truck2', 'truck2',
      'car', 'car', 'car', 'car', 'car', 'car',
      'truck3', 'truck2', 'car', 'car', 'car', 'car', 'car', 'car', 'car'
    ];

    const dirs: Direction[] = ['N', 'S', 'E', 'W'];
    let nextId = 1;

    for (const kind of kinds) {
      const candidates: { row: number; col: number; dir: Direction; wCols: number; hRows: number; blocksExisting: number }[] = [];

      for (const dir of dirs) {
        const { wCols, hRows } = this.dimensionsFor(kind, dir);
        for (let r = 0; r <= GRID_SIZE - hRows; r++) {
          for (let c = 0; c <= GRID_SIZE - wCols; c++) {
            if (!this.isAreaFree(occupied, r, c, wCols, hRows)) continue;
            if (!this.isExitRayClear(occupied, r, c, wCols, hRows, dir)) continue;

            // Prefer placements that sit in front of earlier vehicles or near center for fun puzzles
            const centerDist = Math.abs(r + hRows / 2 - GRID_SIZE / 2) + Math.abs(c + wCols / 2 - GRID_SIZE / 2);
            const blocksExisting = Math.max(0, 6 - centerDist);
            candidates.push({ row: r, col: c, dir, wCols, hRows, blocksExisting });
          }
        }
      }

      if (candidates.length === 0) continue;

      // Shuffle and pick from top candidates for variety
      candidates.sort((a, b) => (b.blocksExisting + Math.random() * 4) - (a.blocksExisting + Math.random() * 4));
      const pick = candidates[Math.floor(Math.random() * Math.min(6, candidates.length))];

      for (let rr = pick.row; rr < pick.row + pick.hRows; rr++) {
        for (let cc = pick.col; cc < pick.col + pick.wCols; cc++) {
          occupied[rr][cc] = nextId;
        }
      }

      const palette =
        kind === 'car'
          ? CAR_PALETTES[Math.floor(Math.random() * CAR_PALETTES.length)]
          : TRUCK_PALETTES[Math.floor(Math.random() * TRUCK_PALETTES.length)];

      this.vehicles.push({
        id: nextId,
        kind,
        dir: pick.dir,
        row: pick.row,
        col: pick.col,
        wCols: pick.wCols,
        hRows: pick.hRows,
        palette,
        isPolice: false,
        state: 'idle',
        offsetX: 0,
        offsetY: 0,
        velX: 0,
        velY: 0,
        scaleX: 0.2,
        scaleY: 0.2,
        spawnProgress: 0,
        spawnDelay: (nextId - 1) * 0.028,
        driveInTimer: 0,
        exitTimer: 0,
        bumpTimer: 0,
        hoverAmount: 0
      });

      nextId++;
    }

    // Ensure at least one police car that is guaranteed clearable first (the last placed car)
    for (let i = this.vehicles.length - 1; i >= 0; i--) {
      const v = this.vehicles[i];
      if (v.kind === 'car' && this.canVehicleExit(v)) {
        v.isPolice = true;
        v.palette = POLICE_PALETTE;
        break;
      }
    }

    this.totalVehicles = this.vehicles.length;
    this.vehiclesRemaining = this.vehicles.length;
  }

  private dimensionsFor(kind: VehicleKind, dir: Direction): { wCols: number; hRows: number } {
    const horizontal = dir === 'E' || dir === 'W';
    switch (kind) {
      case 'car':
        return horizontal ? { wCols: 2, hRows: 1 } : { wCols: 1, hRows: 2 };
      case 'truck2':
        return { wCols: 2, hRows: 2 };
      case 'truck3':
        return horizontal ? { wCols: 3, hRows: 2 } : { wCols: 2, hRows: 3 };
      case 'truck4':
        return horizontal ? { wCols: 4, hRows: 2 } : { wCols: 2, hRows: 4 };
    }
  }

  private isAreaFree(occupied: number[][], row: number, col: number, wCols: number, hRows: number): boolean {
    for (let r = row; r < row + hRows; r++) {
      for (let c = col; c < col + wCols; c++) {
        if (occupied[r][c] !== -1) return false;
      }
    }
    return true;
  }

  private isExitRayClear(
    occupied: number[][],
    row: number,
    col: number,
    wCols: number,
    hRows: number,
    dir: Direction
  ): boolean {
    if (dir === 'N') {
      for (let r = row - 1; r >= 0; r--) {
        for (let c = col; c < col + wCols; c++) {
          if (occupied[r][c] !== -1) return false;
        }
      }
    } else if (dir === 'S') {
      for (let r = row + hRows; r < GRID_SIZE; r++) {
        for (let c = col; c < col + wCols; c++) {
          if (occupied[r][c] !== -1) return false;
        }
      }
    } else if (dir === 'W') {
      for (let c = col - 1; c >= 0; c--) {
        for (let r = row; r < row + hRows; r++) {
          if (occupied[r][c] !== -1) return false;
        }
      }
    } else {
      for (let c = col + wCols; c < GRID_SIZE; c++) {
        for (let r = row; r < row + hRows; r++) {
          if (occupied[r][c] !== -1) return false;
        }
      }
    }
    return true;
  }

  private canVehicleExit(v: Vehicle): boolean {
    const active = this.vehicles.filter(
      (other) =>
        other.id !== v.id &&
        (other.state === 'idle' || other.state === 'bumping' || other.state === 'driving_in')
    );
    for (const o of active) {
      if (v.dir === 'N') {
        const colOverlap = o.col < v.col + v.wCols && o.col + o.wCols > v.col;
        if (colOverlap && o.row + o.hRows <= v.row) return false;
      } else if (v.dir === 'S') {
        const colOverlap = o.col < v.col + v.wCols && o.col + o.wCols > v.col;
        if (colOverlap && o.row >= v.row + v.hRows) return false;
      } else if (v.dir === 'W') {
        const rowOverlap = o.row < v.row + v.hRows && o.row + o.hRows > v.row;
        if (rowOverlap && o.col + o.wCols <= v.col) return false;
      } else {
        const rowOverlap = o.row < v.row + v.hRows && o.row + o.hRows > v.row;
        if (rowOverlap && o.col >= v.col + v.wCols) return false;
      }
    }
    return true;
  }

  onPointerMove(event: PointerEvent): void {
    const { x, y } = this.pointerToCanvas(event);
    const hit = this.hitTest(x, y);
    this.hoveredId = hit ? hit.id : -1;
  }

  onPointerLeave(): void {
    this.hoveredId = -1;
  }

  onPointerDown(event: PointerEvent): void {
    if (this.showInstructions || this.isClearing || this.raceOver) return;
    const { x, y } = this.pointerToCanvas(event);
    const hit = this.hitTest(x, y);
    if (!hit || hit.state !== 'idle') return;

    this.moves++;
    if (this.canVehicleExit(hit)) {
      const policeStillExists = this.vehicles.some(
        (v) =>
          v.id !== hit.id &&
          v.isPolice &&
          (v.state === 'idle' || v.state === 'bumping' || v.state === 'driving_in')
      );

      hit.state = 'exiting';
      hit.exitTimer = 0;

      if (!hit.isPolice && policeStillExists) {
        this.spawnReinforcementPoliceCar();
      }

      this.vehiclesRemaining = this.vehicles.filter(
        (v) => v.state === 'idle' || v.state === 'bumping' || v.state === 'driving_in'
      ).length;

      const center = this.vehicleCenter(hit);
      this.spawnDustBurst(center.x, center.y, hit.dir, 10, '#f8fafc');
      this.floatingTexts.push({
        x: center.x,
        y: center.y - 10,
        vy: -55,
        text: hit.isPolice ? 'WEE-WOO!' : 'ZOOM!',
        color: hit.isPolice ? '#60a5fa' : '#4ade80',
        life: 0,
        maxLife: 0.65
      });

      if (this.vehiclesRemaining === 0) {
        this.isClearing = true;
        this.clearBannerTimer = 1.1;
        this.gridsCleared = this.userData.incrementStat('trafficCleared');
        if (this.gameMode === 'race') {
          this.raceBoardsCleared++;
          if (this.raceBoardsCleared > this.bestRaceCleared) {
            this.bestRaceCleared = this.raceBoardsCleared;
            this.userData.setHighScore('traffic-race', this.bestRaceCleared);
          }
        }
        this.spawnConfettiBurst();
      }
    } else {
      hit.state = 'bumping';
      hit.bumpTimer = 0;
      const center = this.vehicleCenter(hit);
      this.spawnDustBurst(center.x, center.y, hit.dir, 6, '#fbbf24');
      this.floatingTexts.push({
        x: center.x,
        y: center.y - 12,
        vy: -45,
        text: 'BEEP!',
        color: '#f87171',
        life: 0,
        maxLife: 0.55
      });
    }
  }

  private spawnReinforcementPoliceCar(): void {
    const occupied: number[][] = Array.from({ length: GRID_SIZE }, () =>
      Array(GRID_SIZE).fill(-1)
    );
    for (const v of this.vehicles) {
      if (v.state === 'idle' || v.state === 'bumping' || v.state === 'driving_in') {
        for (let r = v.row; r < v.row + v.hRows; r++) {
          for (let c = v.col; c < v.col + v.wCols; c++) {
            occupied[r][c] = v.id;
          }
        }
      }
    }

    const dirs: Direction[] = ['N', 'S', 'E', 'W'];
    const candidates: { row: number; col: number; dir: Direction; wCols: number; hRows: number }[] = [];
    for (const dir of dirs) {
      const { wCols, hRows } = this.dimensionsFor('car', dir);
      for (let r = 0; r <= GRID_SIZE - hRows; r++) {
        for (let c = 0; c <= GRID_SIZE - wCols; c++) {
          if (!this.isAreaFree(occupied, r, c, wCols, hRows)) continue;
          if (!this.isExitRayClear(occupied, r, c, wCols, hRows, dir)) continue;
          candidates.push({ row: r, col: c, dir, wCols, hRows });
        }
      }
    }

    if (candidates.length === 0) return;
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    const { dx, dy } = this.dirVector(pick.dir);
    const driveDist = this.canvasSize * 0.55;
    const newId = this.vehicles.reduce((m, v) => Math.max(m, v.id), 0) + 1;

    const policeCar: Vehicle = {
      id: newId,
      kind: 'car',
      dir: pick.dir,
      row: pick.row,
      col: pick.col,
      wCols: pick.wCols,
      hRows: pick.hRows,
      palette: POLICE_PALETTE,
      isPolice: true,
      state: 'driving_in',
      offsetX: dx * driveDist,
      offsetY: dy * driveDist,
      velX: 0,
      velY: 0,
      scaleX: 1,
      scaleY: 1,
      spawnProgress: 1,
      spawnDelay: 0,
      driveInTimer: 0,
      exitTimer: 0,
      bumpTimer: 0,
      hoverAmount: 0
    };
    this.vehicles.push(policeCar);
    this.totalVehicles++;

    const cx = this.margin + (pick.col + pick.wCols / 2) * this.cellSize;
    const cy = this.margin + (pick.row + pick.hRows / 2) * this.cellSize;
    this.floatingTexts.push({
      x: cx,
      y: cy - 12,
      vy: -40,
      text: 'BACKUP!',
      color: '#60a5fa',
      life: 0,
      maxLife: 0.75
    });
  }

  private pointerToCanvas(event: PointerEvent): { x: number; y: number } {
    const rect = this.canvasRef.nativeElement.getBoundingClientRect();
    return {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top
    };
  }

  private hitTest(x: number, y: number): Vehicle | null {
    for (let i = this.vehicles.length - 1; i >= 0; i--) {
      const v = this.vehicles[i];
      if (v.state !== 'idle' && v.state !== 'bumping') continue;
      const vx = this.margin + v.col * this.cellSize + v.offsetX;
      const vy = this.margin + v.row * this.cellSize + v.offsetY;
      const vw = v.wCols * this.cellSize;
      const vh = v.hRows * this.cellSize;
      if (x >= vx && x <= vx + vw && y >= vy && y <= vy + vh) {
        return v;
      }
    }
    return null;
  }

  private vehicleCenter(v: Vehicle): { x: number; y: number } {
    return {
      x: this.margin + (v.col + v.wCols / 2) * this.cellSize + v.offsetX,
      y: this.margin + (v.row + v.hRows / 2) * this.cellSize + v.offsetY
    };
  }

  private dirVector(dir: Direction): { dx: number; dy: number } {
    switch (dir) {
      case 'N': return { dx: 0, dy: -1 };
      case 'S': return { dx: 0, dy: 1 };
      case 'W': return { dx: -1, dy: 0 };
      case 'E': return { dx: 1, dy: 0 };
    }
  }

  private spawnDustBurst(x: number, y: number, dir: Direction, count: number, color: string): void {
    const { dx, dy } = this.dirVector(dir);
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: x - dx * 12 + (Math.random() - 0.5) * 16,
        y: y - dy * 12 + (Math.random() - 0.5) * 16,
        vx: -dx * (40 + Math.random() * 80) + (Math.random() - 0.5) * 60,
        vy: -dy * (40 + Math.random() * 80) + (Math.random() - 0.5) * 60,
        size: 4 + Math.floor(Math.random() * 5),
        color,
        life: 0,
        maxLife: 0.35 + Math.random() * 0.25
      });
    }
  }

  private spawnConfettiBurst(): void {
    const colors = ['#ff4d6d', '#ffbe0b', '#3a86ff', '#4ade80', '#a855f7', '#fb5607'];
    const cx = this.canvasSize / 2;
    const cy = this.canvasSize / 2;
    for (let i = 0; i < 48; i++) {
      const angle = (Math.PI * 2 * i) / 48 + Math.random() * 0.2;
      const speed = 120 + Math.random() * 240;
      this.particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 6 + Math.floor(Math.random() * 6),
        color: colors[i % colors.length],
        life: 0,
        maxLife: 0.9 + Math.random() * 0.4
      });
    }
  }

  private loop = (now: number): void => {
    const dt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;
    this.update(dt);
    this.render();
    this.animId = requestAnimationFrame(this.loop);
  };

  private update(dt: number): void {
    if (this.gameMode === 'race' && !this.raceOver && !this.showInstructions) {
      this.raceSecondsLeft = Math.max(0, this.raceSecondsLeft - dt);
      if (this.raceSecondsLeft <= 0) {
        this.raceOver = true;
      }
    }

    for (const v of this.vehicles) {
      // Driving-in police car animation
      if (v.state === 'driving_in') {
        v.driveInTimer += dt;
        const dur = 0.36;
        const p = Math.min(1, v.driveInTimer / dur);
        const ease = 1 - Math.pow(1 - p, 3);
        const { dx, dy } = this.dirVector(v.dir);
        const dist = this.canvasSize * 0.55 * (1 - ease);
        v.offsetX = dx * dist;
        v.offsetY = dy * dist;
        if (p >= 1) {
          v.state = 'idle';
          v.offsetX = 0;
          v.offsetY = 0;
        }
        continue;
      }
      // Staggered springy pop-in animation
      if (v.spawnDelay > 0) {
        v.spawnDelay = Math.max(0, v.spawnDelay - dt);
      } else if (v.spawnProgress < 1) {
        v.spawnProgress = Math.min(1, v.spawnProgress + dt * 3.4);
        // Elastic overshoot curve
        const t = v.spawnProgress;
        const elastic = 1 + Math.sin(t * Math.PI * 2.2) * (1 - t) * 0.28;
        const baseScale = t < 0.2 ? t / 0.2 : elastic;
        v.scaleX = baseScale;
        v.scaleY = baseScale;
      }

      // Smooth hover bounce
      const targetHover = v.id === this.hoveredId && v.state === 'idle' ? 1 : 0;
      v.hoverAmount += (targetHover - v.hoverAmount) * Math.min(1, dt * 14);

      if (v.state === 'idle' && v.spawnProgress >= 1) {
        const hoverScale = 1 + v.hoverAmount * 0.06;
        v.scaleX += (hoverScale - v.scaleX) * Math.min(1, dt * 16);
        v.scaleY += (hoverScale - v.scaleY) * Math.min(1, dt * 16);
      } else if (v.state === 'bumping') {
        v.bumpTimer += dt;
        const { dx, dy } = this.dirVector(v.dir);
        const duration = 0.34;
        const p = Math.min(1, v.bumpTimer / duration);
        // Forward lunge + springy rebound
        const lunge = Math.sin(p * Math.PI) * (1 - p * 0.35) * 14;
        v.offsetX = dx * lunge;
        v.offsetY = dy * lunge;
        const squash = Math.sin(p * Math.PI * 2) * (1 - p) * 0.16;
        if (dx !== 0) {
          v.scaleX = 1 - squash;
          v.scaleY = 1 + squash;
        } else {
          v.scaleX = 1 + squash;
          v.scaleY = 1 - squash;
        }
        if (p >= 1) {
          v.state = 'idle';
          v.offsetX = 0;
          v.offsetY = 0;
          v.scaleX = 1;
          v.scaleY = 1;
        }
      } else if (v.state === 'exiting') {
        v.exitTimer += dt;
        const { dx, dy } = this.dirVector(v.dir);
        if (v.exitTimer < 0.08) {
          // Bouncy anticipation squash-back before launching
          const p = v.exitTimer / 0.08;
          v.offsetX = -dx * 5 * p;
          v.offsetY = -dy * 5 * p;
          if (dx !== 0) {
            v.scaleX = 1 - 0.16 * p;
            v.scaleY = 1 + 0.14 * p;
          } else {
            v.scaleX = 1 + 0.14 * p;
            v.scaleY = 1 - 0.16 * p;
          }
        } else {
          // Accelerate rapidly off the grid with stretch
          const accel = 2400;
          v.velX += dx * accel * dt;
          v.velY += dy * accel * dt;
          v.offsetX += v.velX * dt;
          v.offsetY += v.velY * dt;
          if (dx !== 0) {
            v.scaleX = 1.14;
            v.scaleY = 0.9;
          } else {
            v.scaleX = 0.9;
            v.scaleY = 1.14;
          }

          if (Math.random() < 0.45) {
            const center = this.vehicleCenter(v);
            this.particles.push({
              x: center.x - dx * 18,
              y: center.y - dy * 18,
              vx: -dx * 30 + (Math.random() - 0.5) * 30,
              vy: -dy * 30 + (Math.random() - 0.5) * 30,
              size: 4,
              color: '#e2e8f0',
              life: 0,
              maxLife: 0.25
            });
          }

          const vx = this.margin + v.col * this.cellSize + v.offsetX;
          const vy = this.margin + v.row * this.cellSize + v.offsetY;
          const vw = v.wCols * this.cellSize;
          const vh = v.hRows * this.cellSize;
          if (
            vx + vw < -40 ||
            vx > this.canvasSize + 40 ||
            vy + vh < -40 ||
            vy > this.canvasSize + 40
          ) {
            v.state = 'gone';
          }
        }
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
      }
    }

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life += dt;
      ft.y += ft.vy * dt;
      if (ft.life >= ft.maxLife) {
        this.floatingTexts.splice(i, 1);
      }
    }

    if (this.isClearing) {
      this.clearBannerTimer -= dt;
      if (this.clearBannerTimer <= 0) {
        this.generateRandomGrid();
      }
    }
  }

  private render(): void {
    const ctx = this.ctx;
    if (!ctx) return;

    const boardSize = GRID_SIZE * this.cellSize;
    const m = this.margin;

    // Outer pixel-cartoon sidewalk / grass border
    ctx.fillStyle = '#3b7a57';
    ctx.fillRect(0, 0, this.canvasSize, this.canvasSize);

    // Sidewalk curb
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(m - 14, m - 14, boardSize + 28, boardSize + 28);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(m - 14, m + boardSize + 8, boardSize + 28, 6);

    // Corner pixel trees / bushes
    const treeSpots = [
      [18, 18],
      [this.canvasSize - 18, 18],
      [18, this.canvasSize - 18],
      [this.canvasSize - 18, this.canvasSize - 18]
    ];
    for (const [tx, ty] of treeSpots) {
      ctx.fillStyle = '#14532d';
      ctx.fillRect(tx - 12, ty - 12, 24, 24);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(tx - 10, ty - 10, 20, 18);
      ctx.fillStyle = '#86efac';
      ctx.fillRect(tx - 6, ty - 8, 8, 6);
    }

    // Asphalt grid
    ctx.fillStyle = '#2b303a';
    ctx.fillRect(m, m, boardSize, boardSize);

    // Subtle checkerboard asphalt tiles & dashed road lines
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        if ((r + c) % 2 === 0) {
          ctx.fillStyle = '#313744';
          ctx.fillRect(m + c * this.cellSize, m + r * this.cellSize, this.cellSize, this.cellSize);
        }
      }
    }

    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    for (let i = 1; i < GRID_SIZE; i++) {
      const pos = m + i * this.cellSize;
      for (let dash = 4; dash < boardSize - 4; dash += 16) {
        ctx.fillRect(pos - 1, m + dash, 2, 8);
        ctx.fillRect(m + dash, pos - 1, 8, 2);
      }
    }

    // Draw vehicles (sorted so exiting/hovered draw on top)
    const ordered = [...this.vehicles].sort((a, b) => {
      if (a.state === 'exiting' && b.state !== 'exiting') return 1;
      if (b.state === 'exiting' && a.state !== 'exiting') return -1;
      if (a.id === this.hoveredId) return 1;
      if (b.id === this.hoveredId) return -1;
      return a.id - b.id;
    });

    for (const v of ordered) {
      if (v.state === 'gone' || v.spawnDelay > 0) continue;
      this.drawPixelVehicle(v);
    }

    // Particles
    for (const p of this.particles) {
      const alpha = Math.max(0, 1 - p.life / p.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x - p.size / 2), Math.round(p.y - p.size / 2), p.size, p.size);
    }
    ctx.globalAlpha = 1;

    // Floating comic texts
    for (const ft of this.floatingTexts) {
      const alpha = Math.max(0, 1 - ft.life / ft.maxLife);
      ctx.globalAlpha = alpha;
      ctx.font = 'bold 16px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#0f172a';
      ctx.fillText(ft.text, ft.x + 2, ft.y + 2);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.globalAlpha = 1;

    // Clear banner
    if (this.isClearing) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.fillRect(m, m + boardSize / 2 - 44, boardSize, 88);
      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = 4;
      ctx.strokeRect(m + 4, m + boardSize / 2 - 40, boardSize - 8, 80);

      ctx.font = 'bold 28px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#4ade80';
      ctx.fillText('TRAFFIC CLEARED!', this.canvasSize / 2, this.canvasSize / 2 - 4);
      ctx.font = 'bold 15px "Courier New", monospace';
      ctx.fillStyle = '#f8fafc';
      ctx.fillText(`Cleared in ${this.moves} clicks — Loading next grid...`, this.canvasSize / 2, this.canvasSize / 2 + 24);
    }
  }

  private drawPixelVehicle(v: Vehicle): void {
    const ctx = this.ctx;
    const pad = 4;
    const rawW = v.wCols * this.cellSize - pad * 2;
    const rawH = v.hRows * this.cellSize - pad * 2;
    const cx = this.margin + (v.col + v.wCols / 2) * this.cellSize + v.offsetX;
    const cy = this.margin + (v.row + v.hRows / 2) * this.cellSize + v.offsetY;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(v.scaleX, v.scaleY);

    // Rotate so local coordinates always point "North" (upward = front of vehicle)
    let angle = 0;
    let localW = rawW;
    let localH = rawH;
    if (v.dir === 'E') {
      angle = Math.PI / 2;
      localW = rawH;
      localH = rawW;
    } else if (v.dir === 'S') {
      angle = Math.PI;
    } else if (v.dir === 'W') {
      angle = -Math.PI / 2;
      localW = rawH;
      localH = rawW;
    }
    ctx.rotate(angle);

    const x = -localW / 2;
    const y = -localH / 2;

    // Multi-layer drop shadow for depth
    ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
    ctx.fillRect(x + 5, y + 7, localW, localH);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
    ctx.fillRect(x + 3, y + 4, localW, localH);

    // Pixel wheels with metallic hubcaps
    const wheelW = Math.max(5, Math.floor(this.cellSize * 0.1));
    const wheelH = Math.max(9, Math.floor(localH * 0.14));
    const drawWheel = (wx: number, wy: number) => {
      ctx.fillStyle = '#09090b';
      ctx.fillRect(wx, wy, wheelW, wheelH);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(wx + 1, wy + 2, Math.max(2, wheelW - 2), Math.max(3, wheelH - 4));
    };
    drawWheel(x - 3, y + 8);
    drawWheel(x + localW - wheelW + 3, y + 8);
    drawWheel(x - 3, y + localH - 8 - wheelH);
    drawWheel(x + localW - wheelW + 3, y + localH - 8 - wheelH);
    if (v.kind === 'truck3' || v.kind === 'truck4') {
      drawWheel(x - 3, -wheelH / 2);
      drawWheel(x + localW - wheelW + 3, -wheelH / 2);
    }

    // Thick pixel cartoon outline
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(x - 2, y - 2, localW + 4, localH + 4);

    // Main chassis
    ctx.fillStyle = v.palette.body;
    ctx.fillRect(x, y, localW, localH);

    // Front & rear metallic bumpers
    ctx.fillStyle = '#334155';
    ctx.fillRect(x + 2, y, localW - 4, 3);
    ctx.fillRect(x + 2, y + localH - 3, localW - 4, 3);

    // Side shading & highlight bevels
    ctx.fillStyle = v.palette.shade;
    ctx.fillRect(x, y + localH - 7, localW, 5);
    ctx.fillRect(x + localW - 5, y + 2, 5, localH - 4);
    ctx.fillStyle = v.palette.highlight;
    ctx.fillRect(x, y + 2, 4, localH - 6);

    if (v.isPolice) {
      // Black hood & trunk for classic police cruiser livery
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(x + 2, y + 3, localW - 4, Math.floor(localH * 0.16));
      ctx.fillRect(x + 2, y + localH - Math.floor(localH * 0.18), localW - 4, Math.floor(localH * 0.15));
    }

    if (v.kind === 'car') {
      // Side mirrors
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(x - 3, y + Math.floor(localH * 0.22), 3, 4);
      ctx.fillRect(x + localW, y + Math.floor(localH * 0.22), 3, 4);

      // Hood panel lines / intake grille
      ctx.fillStyle = 'rgba(15, 23, 42, 0.32)';
      ctx.fillRect(x + 6, y + 5, localW - 12, 2);
      ctx.fillRect(x + 3, y + Math.floor(localH * 0.48), localW - 6, 1);

      // Hood + cabin + larger high-contrast windshield + rear window
      const cabY = y + Math.floor(localH * 0.17);
      const cabH = Math.floor(localH * 0.56);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(x + 4, cabY, localW - 8, cabH);
      const wsH = Math.floor(cabH * 0.52);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(x + 5, cabY + 2, localW - 10, wsH);
      ctx.fillStyle = 'rgba(224, 242, 254, 0.78)';
      ctx.fillRect(x + 7, cabY + 4, Math.max(4, Math.floor((localW - 14) * 0.45)), 3);

      // Roof with sunlit highlight bevel
      const roofY = cabY + wsH + 4;
      const roofH = Math.max(5, cabH - wsH - 10);
      ctx.fillStyle = v.palette.roof;
      ctx.fillRect(x + 5, roofY, localW - 10, roofH);
      ctx.fillStyle = v.palette.highlight;
      ctx.fillRect(x + 6, roofY, localW - 12, 2);

      // Rear window
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(x + 6, cabY + cabH - 5, localW - 12, 3);

      // Flashing Red & Blue Police Lightbar
      if (v.isPolice) {
        const flash = Math.floor(performance.now() / 160) % 2 === 0;
        const barY = roofY + Math.floor(roofH * 0.3);
        const halfW = Math.floor((localW - 12) / 2);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(x + 5, barY - 1, localW - 10, 6);
        ctx.fillStyle = flash ? '#ef4444' : '#7f1d1d';
        ctx.fillRect(x + 6, barY, halfW, 4);
        ctx.fillStyle = flash ? '#1d4ed8' : '#38bdf8';
        ctx.fillRect(x + 6 + halfW, barY, halfW, 4);
      }
    } else {
      // Side mirrors for trucks
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(x - 3, y + 10, 3, 5);
      ctx.fillRect(x + localW, y + 10, 3, 5);

      // Truck cab at front (top) with bigger windshield + roof visor
      const cabH = Math.min(42, Math.floor(localH * 0.34));
      const wsBoxH = Math.floor(cabH * 0.62);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(x + 4, y + 6, localW - 8, wsBoxH);
      ctx.fillStyle = '#7dd3fc';
      ctx.fillRect(x + 5, y + 7, localW - 10, wsBoxH - 3);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.fillRect(x + 7, y + 9, Math.max(4, Math.floor((localW - 14) * 0.45)), 3);

      // Cab-trailer gap
      const cargoY = y + cabH + 4;
      const cargoH = localH - cabH - 10;
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(x + 2, cargoY - 3, localW - 4, 3);

      // Cargo box with pixel roof ribs, edge highlight & latch
      ctx.fillStyle = v.palette.roof;
      ctx.fillRect(x + 4, cargoY, localW - 8, cargoH);
      ctx.fillStyle = v.palette.highlight;
      ctx.fillRect(x + 4, cargoY, 3, cargoH);
      ctx.fillStyle = v.palette.shade;
      for (let ry = cargoY + 8; ry < cargoY + cargoH - 6; ry += 12) {
        ctx.fillRect(x + 7, ry, localW - 14, 3);
      }
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(-3, cargoY + cargoH - 4, 6, 3);
    }

    // Bright Headlights at the front (top edge in local space)
    const lightW = Math.max(7, Math.floor(localW * 0.22));
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(x + 3, y - 1, lightW, 6);
    ctx.fillRect(x + localW - 3 - lightW, y - 1, lightW, 6);

    // Bold outlined directional arrow pointing toward the front (-Y)
    const arrowCy = v.kind === 'car' ? y + localH * 0.66 : y + localH * 0.64;
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.5;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(0, arrowCy - 12);
    ctx.lineTo(10, arrowCy - 1);
    ctx.lineTo(4, arrowCy - 1);
    ctx.lineTo(4, arrowCy + 9);
    ctx.lineTo(-4, arrowCy + 9);
    ctx.lineTo(-4, arrowCy - 1);
    ctx.lineTo(-10, arrowCy - 1);
    ctx.closePath();
    ctx.stroke();
    ctx.fill();
    ctx.restore();

    // Taillights at back
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(x + 5, y + localH - 3, lightW - 1, 3);
    ctx.fillRect(x + localW - 4 - lightW, y + localH - 3, lightW - 1, 3);

    // Hover glow outline
    if (v.hoverAmount > 0.05 && v.state === 'idle') {
      ctx.strokeStyle = `rgba(255, 255, 255, ${0.85 * v.hoverAmount})`;
      ctx.lineWidth = 3;
      ctx.strokeRect(x - 3, y - 3, localW + 6, localH + 6);
    }

    ctx.restore();
  }
}
