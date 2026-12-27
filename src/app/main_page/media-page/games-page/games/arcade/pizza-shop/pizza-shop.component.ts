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
import { GameInstructionsComponent } from '../../../../../../misc/game-instructions/game-instructions.component';
import { UserDataService } from '../../../../../../services/user-data.service';

type GameMode = 'zen' | 'rush';
type BoardStage = 'empty' | 'roll' | 'prep' | 'slice' | 'box';
type PrepTool =
  | 'roller'
  | 'sauce'
  | 'cheese'
  | 'pepperoni'
  | 'mushroom'
  | 'olive'
  | 'pepper'
  | 'slicer';
type ToppingKind = 'pepperoni' | 'mushroom' | 'olive' | 'pepper';

interface PlacedTopping {
  kind: ToppingKind;
  x: number; // normalized -1..1
  y: number;
}

interface SliceCut {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

interface CustomerOrder {
  customerName: string;
  shirtColor: string;
  hairColor: string;
  skinColor: string;
  hasHat: boolean;
  wantSauce: boolean;
  wantCheese: boolean;
  toppings: Partial<Record<ToppingKind, number>>;
  targetCuts: number;
  visualToppings: Array<{ kind: ToppingKind; cx: number; cy: number }>;
  visualCuts: Array<{ x1: number; y1: number; x2: number; y2: number }>;
}

interface PizzaWork {
  doughProgress: number;
  sauceSpots: Array<{ x: number; y: number }>;
  cheeseSpots: Array<{ x: number; y: number }>;
  placedToppings: PlacedTopping[];
  bakeProgress: number;
  cuts: SliceCut[];
}

interface BoardStation {
  index: number;
  stage: BoardStage;
  pizza: PizzaWork | null;
  boxX: number;
  boxY: number;
}

interface OvenSlot {
  slotIndex: number;
  pizza: PizzaWork | null;
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

@Component({
  selector: 'app-pizza-shop',
  standalone: true,
  imports: [GameInstructionsComponent],
  templateUrl: './pizza-shop.component.html',
  styleUrl: './pizza-shop.component.scss'
})
export class PizzaShopComponent implements AfterViewInit, OnDestroy {
  @ViewChild('pizzaCanvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;

  private readonly isBrowser: boolean;
  private ctx!: CanvasRenderingContext2D;
  private animId = 0;
  private lastTime = 0;
  private audioCtx?: AudioContext;

  readonly gridW = 384;
  readonly gridH = 216;
  private readonly pizzaR = 35;

  // 3 Customer Pickup Windows (left-top wall)
  readonly customerWindows = [
    { index: 0, x: 40, y: 74 },
    { index: 1, x: 96, y: 74 },
    { index: 2, x: 152, y: 74 }
  ];
  customers: CustomerOrder[] = [];

  // 3 Prep & Cutting Stations spread across the full counter width
  readonly boardCenters = [
    { x: 66, y: 150 },
    { x: 192, y: 150 },
    { x: 318, y: 150 }
  ];
  boards: BoardStation[] = [];

  // 3 Brick Oven stations (right-top wall)
  readonly ovenSlots: OvenSlot[] = [
    { slotIndex: 0, pizza: null },
    { slotIndex: 1, pizza: null },
    { slotIndex: 2, pizza: null }
  ];
  readonly ovenSlotCenters = [
    { x: 238, y: 58 },
    { x: 292, y: 58 },
    { x: 346, y: 58 }
  ];

  showInstructions = true;
  selectedTool: PrepTool = 'roller';

  gameMode: GameMode = 'zen';
  rushSecondsLeft = 180;
  rushOver = false;

  cash = 0;
  ordersServed = 0;
  bestCash = 0;
  totalRatingPoints = 0;
  totalMaxRatingPoints = 0;
  feedbackMsg = '';

  private activeBoardIdx: number | null = null;
  private draggingBoxBoardIdx: number | null = null;
  private boxDragOffset = { x: 0, y: 0 };
  private dragStart: { x: number; y: number } | null = null;
  private dragCurr: { x: number; y: number } | null = null;
  private lastRollPos: { x: number; y: number } | null = null;
  private flourDust: Array<{ x: number; y: number; vx: number; vy: number; life: number }> = [];
  private popups: FloatingText[] = [];

  constructor(
    @Inject(PLATFORM_ID) platformId: Object,
    private userData: UserDataService
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
    this.showInstructions = !this.userData.shouldSkipInstructions('pizza-shop');
    this.bestCash = this.userData.getHighScore('pizza-shop');
    this.customers = [
      this.createRandomOrder(),
      this.createRandomOrder(),
      this.createRandomOrder()
    ];
    this.boards = this.boardCenters.map((bc, idx) => ({
      index: idx,
      stage: 'roll',
      pizza: this.createBlankPizza(),
      boxX: bc.x,
      boxY: bc.y
    }));
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;
    const canvas = this.canvasRef.nativeElement;
    this.ctx = canvas.getContext('2d')!;
    this.ctx.imageSmoothingEnabled = false;
    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  ngOnDestroy(): void {
    if (!this.isBrowser) return;
    cancelAnimationFrame(this.animId);
    this.audioCtx?.close().catch(() => {});
  }

  get hasEmptyOvenSlot(): boolean {
    return this.ovenSlots.some((s) => s.pizza === null);
  }

  roundDough(b: BoardStation): number {
    return Math.round(b.pizza?.doughProgress ?? 0);
  }

  setMode(mode: GameMode): void {
    this.gameMode = mode;
    this.restartShift();
  }

  restartShift(): void {
    this.cash = 0;
    this.ordersServed = 0;
    this.totalRatingPoints = 0;
    this.totalMaxRatingPoints = 0;
    this.rushSecondsLeft = 180;
    this.rushOver = false;
    this.feedbackMsg =
      this.gameMode === 'rush' ? 'Rush Hour! 3 minutes on the clock!' : 'Zen Mode: Take your time!';
    this.customers = [
      this.createRandomOrder(),
      this.createRandomOrder(),
      this.createRandomOrder()
    ];
    this.boards = this.boardCenters.map((bc, idx) => ({
      index: idx,
      stage: 'roll',
      pizza: this.createBlankPizza(),
      boxX: bc.x,
      boxY: bc.y
    }));
    for (const slot of this.ovenSlots) {
      slot.pizza = null;
    }
  }

  formatTimer(): string {
    const secs = Math.max(0, Math.ceil(this.rushSecondsLeft));
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  }

  formatOrder(o: CustomerOrder): string {
    const parts: string[] = [];
    if (o.wantSauce) parts.push('Sauce');
    if (o.wantCheese) parts.push('Cheese');
    for (const k of ['pepperoni', 'mushroom', 'olive', 'pepper'] as ToppingKind[]) {
      const v = o.toppings[k];
      if (v) parts.push(`${v}× ${k}`);
    }
    parts.push(`${o.targetCuts} cuts`);
    return parts.join(', ');
  }

  private createRandomOrder(): CustomerOrder {
    const names = ['Marco', 'Luna', 'Leo', 'Mia', 'Toni', 'Olive', 'Bruno', 'Clara'];
    const shirts = ['#e11d48', '#2563eb', '#16a34a', '#9333ea', '#d97706', '#0891b2'];
    const hairs = ['#27272a', '#78350f', '#d97706', '#4c1d95', '#991b1b'];
    const skins = ['#fde68a', '#fed7aa', '#d6a478', '#8d5524'];
    const toppingList: ToppingKind[] = ['pepperoni', 'mushroom', 'olive', 'pepper'];

    const chosenToppings: Partial<Record<ToppingKind, number>> = {};
    const numTypes = 1 + Math.floor(Math.random() * 3);
    for (let i = 0; i < numTypes; i++) {
      const tk = toppingList[Math.floor(Math.random() * toppingList.length)];
      chosenToppings[tk] = 2 + Math.floor(Math.random() * 4);
    }

    const targetCuts = Math.random() < 0.5 ? 3 : 4;
    const visualToppings: Array<{ kind: ToppingKind; cx: number; cy: number }> = [];
    let idx = 0;
    const totalToppings = Object.values(chosenToppings).reduce((sum, n) => sum + (n ?? 0), 0);
    for (const tk of toppingList) {
      const count = chosenToppings[tk] ?? 0;
      for (let i = 0; i < count; i++) {
        const angle = (idx / Math.max(1, totalToppings)) * Math.PI * 2 + 0.35;
        const radius = idx % 2 === 0 ? 7.5 : 4.2;
        visualToppings.push({
          kind: tk,
          cx: 16 + Math.cos(angle) * radius,
          cy: 16 + Math.sin(angle) * radius
        });
        idx++;
      }
    }

    const visualCuts: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
    for (let c = 0; c < targetCuts; c++) {
      const a = (c / targetCuts) * Math.PI;
      visualCuts.push({
        x1: 16 + Math.cos(a) * 12,
        y1: 16 + Math.sin(a) * 12,
        x2: 16 - Math.cos(a) * 12,
        y2: 16 - Math.sin(a) * 12
      });
    }

    return {
      customerName: names[Math.floor(Math.random() * names.length)],
      shirtColor: shirts[Math.floor(Math.random() * shirts.length)],
      hairColor: hairs[Math.floor(Math.random() * hairs.length)],
      skinColor: skins[Math.floor(Math.random() * skins.length)],
      hasHat: Math.random() < 0.45,
      wantSauce: Math.random() < 0.85,
      wantCheese: Math.random() < 0.9,
      toppings: chosenToppings,
      targetCuts,
      visualToppings,
      visualCuts
    };
  }

  private createBlankPizza(): PizzaWork {
    return {
      doughProgress: 0,
      sauceSpots: [],
      cheeseSpots: [],
      placedToppings: [],
      bakeProgress: 0,
      cuts: []
    };
  }

  selectTool(tool: PrepTool): void {
    this.selectedTool = tool;
  }

  spawnDoughOnBoard(boardIdx: number): void {
    const b = this.boards[boardIdx];
    if (!b || b.stage !== 'empty') return;
    b.stage = 'roll';
    b.pizza = this.createBlankPizza();
    b.boxX = this.boardCenters[boardIdx].x;
    b.boxY = this.boardCenters[boardIdx].y;
  }

  putInOvenFromBoard(boardIdx: number): void {
    const b = this.boards[boardIdx];
    if (!b || b.stage !== 'prep' || !b.pizza) return;
    const slot = this.ovenSlots.find((s) => s.pizza === null);
    if (!slot) return;

    slot.pizza = b.pizza;
    b.pizza = this.createBlankPizza();
    b.stage = 'roll';
    this.playTone(300, 440, 0.08);
    this.feedbackMsg = `Board ${boardIdx + 1} sent to Oven #${slot.slotIndex + 1}!`;
  }

  takeOutOvenSlot(slotIdx: number): void {
    const slot = this.ovenSlots[slotIdx];
    if (!slot || !slot.pizza) return;

    // Place onto an empty or roll-stage board (with 0% progress) so we don't discard prepped pies
    const targetBoard =
      this.boards.find((b) => b.stage === 'empty') ||
      this.boards.find((b) => b.stage === 'roll' && (b.pizza?.doughProgress ?? 0) === 0) ||
      this.boards.find((b) => b.stage === 'roll');

    if (!targetBoard) {
      this.feedbackMsg = 'Finish slicing or boxing a board first!';
      return;
    }

    targetBoard.pizza = slot.pizza;
    targetBoard.stage = 'slice';
    targetBoard.boxX = this.boardCenters[targetBoard.index].x;
    targetBoard.boxY = this.boardCenters[targetBoard.index].y;
    slot.pizza = null;
    this.feedbackMsg = `Slice & box the pie on Board ${targetBoard.index + 1}!`;
    this.playTone(540, 740, 0.09);
  }

  putInBox(boardIdx: number): void {
    const b = this.boards[boardIdx];
    if (!b || b.stage !== 'slice') return;
    b.stage = 'box';
    b.boxX = this.boardCenters[boardIdx].x;
    b.boxY = this.boardCenters[boardIdx].y;
    this.feedbackMsg = `Drag Box #${boardIdx + 1} to its customer window!`;
    this.playTone(400, 560, 0.07);
  }

  private deliverBoxToCustomer(boardIdx: number, custIdx: number): void {
    const b = this.boards[boardIdx];
    const p = b.pizza;
    const ord = this.customers[custIdx];
    if (!p || !ord) return;

    let earnedPts = 0;
    let maxPts = 0;

    let score = 20;
    if (p.doughProgress >= 95) score += 5;

    if (ord.wantSauce) {
      maxPts++;
      if (p.sauceSpots.length >= 10) {
        earnedPts++;
        score += 5;
      }
    }
    if (ord.wantCheese) {
      maxPts++;
      if (p.cheeseSpots.length >= 12) {
        earnedPts++;
        score += 5;
      }
    }

    let toppingDiff = 0;
    for (const tk of ['pepperoni', 'mushroom', 'olive', 'pepper'] as ToppingKind[]) {
      const want = ord.toppings[tk] ?? 0;
      const got = p.placedToppings.filter((t) => t.kind === tk).length;
      if (want > 0) {
        maxPts++;
        if (got === want) {
          earnedPts++;
        }
      }
      toppingDiff += Math.abs(want - got);
    }
    score += Math.max(0, 12 - toppingDiff * 2);

    // Perfect bake is 1 rating point (missed if undercooked or burnt)
    maxPts++;
    let bakeLabel = 'Perfect Bake!';
    if (p.bakeProgress >= 55 && p.bakeProgress <= 82) {
      earnedPts++;
      score += 14;
    } else if (p.bakeProgress < 55) {
      bakeLabel = 'Undercooked!';
      score += 3;
    } else {
      bakeLabel = 'Burnt Crust!';
      score -= 5;
    }

    // Cuts is 1 rating point
    maxPts++;
    const cutDiff = Math.abs(p.cuts.length - ord.targetCuts);
    if (cutDiff === 0) {
      earnedPts++;
    }
    score += Math.max(0, 8 - cutDiff * 3);
    score = Math.max(6, score);

    this.totalRatingPoints += earnedPts;
    this.totalMaxRatingPoints += maxPts;
    this.cash += score;
    this.ordersServed++;
    const cw = this.customerWindows[custIdx];
    this.popups.push({
      x: cw.x,
      y: cw.y - 26,
      text: `+$${score} (${earnedPts}/${maxPts}★)`,
      color: '#4ade80',
      life: 65
    });
    this.feedbackMsg = `${ord.customerName} (#${custIdx + 1}): ${earnedPts}/${maxPts}★ — ${bakeLabel} (+$${score})`;
    this.playTone(660, 1040, 0.14);

    this.userData.incrementStat('pizzaShopServed');
    if (this.cash > this.bestCash) {
      this.bestCash = this.cash;
      this.userData.setHighScore('pizza-shop', this.cash);
    }

    // Replace that customer with a new order and reset the board with fresh dough
    this.customers[custIdx] = this.createRandomOrder();
    b.pizza = this.createBlankPizza();
    b.stage = 'roll';
    b.boxX = this.boardCenters[boardIdx].x;
    b.boxY = this.boardCenters[boardIdx].y;
  }

  private toGrid(event: PointerEvent): { x: number; y: number } {
    const rect = this.canvasRef.nativeElement.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * this.gridW,
      y: ((event.clientY - rect.top) / rect.height) * this.gridH
    };
  }

  private findBoardAt(pt: { x: number; y: number }): number | null {
    for (let i = 0; i < this.boardCenters.length; i++) {
      const bc = this.boardCenters[i];
      if (Math.hypot(pt.x - bc.x, pt.y - bc.y) <= this.pizzaR + 14) {
        return i;
      }
    }
    return null;
  }

  onPointerDown(event: PointerEvent): void {
    if (this.rushOver) return;
    const pt = this.toGrid(event);

    // 1. Check oven slots first
    for (let i = 0; i < this.ovenSlotCenters.length; i++) {
      const oc = this.ovenSlotCenters[i];
      if (this.ovenSlots[i].pizza && Math.hypot(pt.x - oc.x, pt.y - (oc.y - 10)) < 24) {
        this.takeOutOvenSlot(i);
        return;
      }
    }

    // 2. Check dragging a boxed pizza
    for (let i = 0; i < this.boards.length; i++) {
      const b = this.boards[i];
      if (b.stage === 'box' && Math.hypot(pt.x - b.boxX, pt.y - b.boxY) < 36) {
        this.draggingBoxBoardIdx = i;
        this.boxDragOffset = { x: b.boxX - pt.x, y: b.boxY - pt.y };
        return;
      }
    }

    // 3. Interact with whichever prep/cutting board was clicked
    const bIdx = this.findBoardAt(pt);
    if (bIdx === null) return;
    const board = this.boards[bIdx];
    this.activeBoardIdx = bIdx;

    if (board.stage === 'roll') {
      if (this.selectedTool !== 'roller') {
        this.feedbackMsg = 'Select the Roller tool to roll dough!';
        return;
      }
      this.lastRollPos = pt;
      this.rollDoughAt(bIdx, pt, 12);
    } else if (board.stage === 'prep') {
      if (this.selectedTool === 'roller' || this.selectedTool === 'slicer') {
        this.feedbackMsg = 'Select Sauce, Cheese, or a Topping!';
        return;
      }
      this.applyPrepAt(bIdx, pt, true);
    } else if (board.stage === 'slice') {
      if (this.selectedTool !== 'slicer') {
        this.feedbackMsg = 'Select the Slicer tool to cut the pizza!';
        return;
      }
      this.dragStart = pt;
      this.dragCurr = pt;
    }
  }

  onPointerMove(event: PointerEvent): void {
    const pt = this.toGrid(event);

    if (this.draggingBoxBoardIdx !== null) {
      const b = this.boards[this.draggingBoxBoardIdx];
      b.boxX = Math.max(30, Math.min(this.gridW - 30, pt.x + this.boxDragOffset.x));
      b.boxY = Math.max(30, Math.min(this.gridH - 24, pt.y + this.boxDragOffset.y));
      return;
    }

    if (this.activeBoardIdx === null) return;
    const bIdx = this.activeBoardIdx;
    const board = this.boards[bIdx];

    if (board.stage === 'roll') {
      if (this.selectedTool !== 'roller') return;
      const dist = this.lastRollPos ? Math.hypot(pt.x - this.lastRollPos.x, pt.y - this.lastRollPos.y) : 4;
      this.lastRollPos = pt;
      this.rollDoughAt(bIdx, pt, Math.min(14, Math.max(2, dist * 0.8)));
    } else if (board.stage === 'prep') {
      if (this.selectedTool === 'sauce' || this.selectedTool === 'cheese') {
        this.applyPrepAt(bIdx, pt, false);
      }
    } else if (board.stage === 'slice') {
      if (this.selectedTool === 'slicer') {
        this.dragCurr = pt;
      }
    }
  }

  onPointerUp(): void {
    if (this.draggingBoxBoardIdx !== null) {
      const bIdx = this.draggingBoxBoardIdx;
      const b = this.boards[bIdx];
      this.draggingBoxBoardIdx = null;

      let delivered = false;
      for (const cw of this.customerWindows) {
        if (Math.hypot(b.boxX - cw.x, b.boxY - cw.y) < 38) {
          this.deliverBoxToCustomer(bIdx, cw.index);
          delivered = true;
          break;
        }
      }
      if (!delivered) {
        b.boxX = this.boardCenters[bIdx].x;
        b.boxY = this.boardCenters[bIdx].y;
      }
      return;
    }

    if (this.activeBoardIdx !== null) {
      const b = this.boards[this.activeBoardIdx];
      if (b.stage === 'slice' && this.selectedTool === 'slicer' && b.pizza && this.dragStart && this.dragCurr) {
        const bc = this.boardCenters[this.activeBoardIdx];
        const d1 = Math.hypot(this.dragStart.x - bc.x, this.dragStart.y - bc.y);
        const d2 = Math.hypot(this.dragCurr.x - bc.x, this.dragCurr.y - bc.y);
        const len = Math.hypot(this.dragCurr.x - this.dragStart.x, this.dragCurr.y - this.dragStart.y);
        if (len > 18 && (d1 < this.pizzaR + 14 || d2 < this.pizzaR + 14)) {
          b.pizza.cuts.push({
            x1: this.dragStart.x - bc.x,
            y1: this.dragStart.y - bc.y,
            x2: this.dragCurr.x - bc.x,
            y2: this.dragCurr.y - bc.y
          });
          this.playTone(440, 260, 0.06);
        }
      }
    }

    this.activeBoardIdx = null;
    this.dragStart = null;
    this.dragCurr = null;
    this.lastRollPos = null;
  }

  private rollDoughAt(boardIdx: number, pt: { x: number; y: number }, amount: number): void {
    const b = this.boards[boardIdx];
    const bc = this.boardCenters[boardIdx];
    if (!b.pizza || Math.hypot(pt.x - bc.x, pt.y - bc.y) > this.pizzaR + 14) return;

    b.pizza.doughProgress = Math.min(100, b.pizza.doughProgress + amount);
    for (let i = 0; i < 2; i++) {
      this.flourDust.push({
        x: pt.x + (Math.random() - 0.5) * 10,
        y: pt.y + (Math.random() - 0.5) * 10,
        vx: (Math.random() - 0.5) * 18,
        vy: -8 - Math.random() * 12,
        life: 22
      });
    }
    if (b.pizza.doughProgress >= 100) {
      b.stage = 'prep';
      this.playTone(520, 760, 0.09);
    }
  }

  private applyPrepAt(boardIdx: number, pt: { x: number; y: number }, isClick: boolean): void {
    const b = this.boards[boardIdx];
    const bc = this.boardCenters[boardIdx];
    if (!b.pizza) return;

    const dx = pt.x - bc.x;
    const dy = pt.y - bc.y;
    const dist = Math.hypot(dx, dy);
    if (dist > this.pizzaR - 4) return;

    if (this.selectedTool === 'roller' || this.selectedTool === 'slicer') return;

    if (this.selectedTool === 'sauce') {
      const tooClose = b.pizza.sauceSpots.some((s) => Math.hypot(s.x - dx, s.y - dy) < 5.5);
      if (!tooClose) {
        b.pizza.sauceSpots.push({ x: dx, y: dy });
        if (isClick) this.playTone(260, 320, 0.04);
      }
    } else if (this.selectedTool === 'cheese') {
      const tooClose = b.pizza.cheeseSpots.some((s) => Math.hypot(s.x - dx, s.y - dy) < 5.5);
      if (!tooClose) {
        b.pizza.cheeseSpots.push({ x: dx, y: dy });
        if (isClick) this.playTone(480, 580, 0.04);
      }
    } else if (isClick) {
      b.pizza.placedToppings.push({
        kind: this.selectedTool,
        x: dx / this.pizzaR,
        y: dy / this.pizzaR
      });
      this.playTone(620, 780, 0.05);
    }
  }

  private playTone(f1: number, f2: number, dur: number): void {
    if (!this.isBrowser) return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      if (!this.audioCtx) this.audioCtx = new AudioCtx();
      if (this.audioCtx.state === 'suspended') this.audioCtx.resume().catch(() => {});
      const now = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f1, now);
      osc.frequency.exponentialRampToValueAtTime(f2, now + dur);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.01);
    } catch {
      // Ignore audio errors
    }
  }

  private loop = (now: number): void => {
    this.animId = requestAnimationFrame(this.loop);
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;
    const tSec = now / 1000;

    if (this.gameMode === 'rush' && !this.rushOver && !this.showInstructions) {
      this.rushSecondsLeft = Math.max(0, this.rushSecondsLeft - dt);
      if (this.rushSecondsLeft <= 0) {
        this.rushOver = true;
        this.feedbackMsg = `Time's up! Served ${this.ordersServed} pies ($${this.cash})`;
      }
    }

    if (!this.rushOver) {
      for (const slot of this.ovenSlots) {
        if (slot.pizza) {
          slot.pizza.bakeProgress = Math.min(100, slot.pizza.bakeProgress + dt * 14);
        }
      }
    }

    for (let i = this.flourDust.length - 1; i >= 0; i--) {
      const d = this.flourDust[i];
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.life--;
      if (d.life <= 0) this.flourDust.splice(i, 1);
    }

    for (let i = this.popups.length - 1; i >= 0; i--) {
      const p = this.popups[i];
      p.y -= 18 * dt;
      p.life--;
      if (p.life <= 0) this.popups.splice(i, 1);
    }

    this.render(tSec);
  };

  private render(tSec: number): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const W = this.gridW;
    const H = this.gridH;

    // 1. Indie Pixel-Art Pizzeria Wall & Awning
    ctx.fillStyle = '#fae5c0';
    ctx.fillRect(0, 0, W, 76);
    ctx.fillStyle = '#f2d3a2';
    for (let wy = 18; wy < 76; wy += 12) {
      ctx.fillRect(0, wy, W, 2);
    }

    for (let x = 0; x < W; x += 16) {
      const isRed = (x / 16) % 2 === 0;
      ctx.fillStyle = isRed ? '#dc2626' : '#fffbeb';
      ctx.fillRect(x, 0, 16, 12);
      ctx.fillStyle = isRed ? '#991b1b' : '#e2e8f0';
      ctx.fillRect(x, 12, 16, 3);
      if (x % 32 === 0) {
        ctx.fillStyle = Math.sin(tSec * 4 + x) > 0 ? '#fde047' : '#f59e0b';
        ctx.fillRect(x + 7, 15, 2, 2);
      }
    }

    // 2. Three Customer Pickup Windows
    for (const cw of this.customerWindows) {
      const cust = this.customers[cw.index];
      ctx.fillStyle = '#9a3412';
      ctx.fillRect(cw.x - 24, 18, 48, 56);
      ctx.fillStyle = '#bae6fd';
      ctx.fillRect(cw.x - 21, 21, 42, 51);
      this.drawPixelCustomer(ctx, cw.x, cw.y, cust, tSec + cw.index);

      if (this.draggingBoxBoardIdx !== null) {
        ctx.strokeStyle = '#4ade80';
        ctx.lineWidth = 2;
        ctx.strokeRect(cw.x - 24, 18, 48, 56);
      }
    }

    // 3. 3-Station Brick Oven Bank on the right
    this.drawThreeStationOven(ctx, tSec);

    // 4. Checkered Countertop
    ctx.fillStyle = '#78350f';
    ctx.fillRect(0, 74, W, 6);
    for (let y = 80; y < H; y += 10) {
      for (let x = 0; x < W; x += 10) {
        const red = ((x / 10) + (y / 10)) % 2 === 0;
        ctx.fillStyle = red ? '#b91c1c' : '#f8fafc';
        ctx.fillRect(x, y, 10, 10);
      }
    }

    // 5. Three Wooden Prep & Cutting Stations spread across the entire counter
    for (let i = 0; i < this.boards.length; i++) {
      const bc = this.boardCenters[i];
      const b = this.boards[i];

      ctx.fillStyle = '#451a03';
      ctx.fillRect(bc.x - 52, bc.y - 44, 104, 88);
      ctx.fillStyle = '#92400e';
      ctx.fillRect(bc.x - 49, bc.y - 41, 98, 82);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(bc.x - 47, bc.y - 39, 94, 78);

      if (b.stage !== 'box' && b.pizza) {
        this.drawPixelPizza(ctx, bc.x, bc.y + 2, b.pizza);
      }
    }

    // Draw boxes on top so dragged boxes glide over the counter cleanly
    for (const b of this.boards) {
      if (b.stage === 'box') {
        this.drawPizzaBox(ctx, b.boxX, b.boxY);
      }
    }

    // Flour dust particles
    for (const d of this.flourDust) {
      ctx.fillStyle = `rgba(255, 251, 235, ${(d.life / 22).toFixed(2)})`;
      ctx.fillRect(Math.round(d.x), Math.round(d.y), 2, 2);
    }

    // Active slice cut guide
    if (this.dragStart && this.dragCurr) {
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(this.dragStart.x, this.dragStart.y);
      ctx.lineTo(this.dragCurr.x, this.dragCurr.y);
      ctx.stroke();
    }

    // Floating cash popups
    for (const pop of this.popups) {
      ctx.fillStyle = pop.color;
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(pop.text, Math.round(pop.x), Math.round(pop.y));
    }
  }

  private drawPixelCustomer(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    cust: CustomerOrder,
    tSec: number
  ): void {
    const bob = Math.round(Math.sin(tSec * 3) * 1);
    ctx.fillStyle = cust.shirtColor;
    ctx.fillRect(x - 10, y - 15 + bob, 20, 15);
    ctx.fillStyle = cust.skinColor;
    ctx.fillRect(x - 7, y - 28 + bob, 14, 13);
    ctx.fillStyle = cust.hairColor;
    ctx.fillRect(x - 8, y - 32 + bob, 16, 5);
    if (cust.hasHat) {
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(x - 9, y - 36 + bob, 18, 4);
    }
    ctx.fillStyle = '#18181b';
    ctx.fillRect(x - 4, y - 22 + bob, 2, 2);
    ctx.fillRect(x + 2, y - 22 + bob, 2, 2);
    ctx.fillRect(x - 2, y - 18 + bob, 4, 1);
  }

  private drawThreeStationOven(ctx: CanvasRenderingContext2D, tSec: number): void {
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(204, 16, 174, 58);
    ctx.fillStyle = '#991b1b';
    for (let by = 18; by < 72; by += 8) {
      for (let bx = 206 + ((by / 8) % 2) * 6; bx < 374; bx += 14) {
        ctx.fillRect(bx, by, 12, 6);
      }
    }

    for (let i = 0; i < 3; i++) {
      const oc = this.ovenSlotCenters[i];
      const slot = this.ovenSlots[i];

      ctx.fillStyle = '#1c1917';
      ctx.fillRect(oc.x - 20, oc.y - 26, 40, 28);
      ctx.fillRect(oc.x - 16, oc.y - 30, 32, 4);

      const flick = Math.round(Math.sin(tSec * 14 + i * 1.7) * 2);
      ctx.fillStyle = '#f97316';
      ctx.fillRect(oc.x - 14, oc.y - 8 + flick, 28, 8 - flick);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(oc.x - 9, oc.y - 5 - flick, 18, 5 + flick);

      if (slot.pizza) {
        const crust =
          slot.pizza.bakeProgress > 82 ? '#451a03' : slot.pizza.bakeProgress >= 55 ? '#d97706' : '#fde68a';
        ctx.fillStyle = crust;
        ctx.beginPath();
        ctx.ellipse(oc.x, oc.y - 5, 13, 5, 0, 0, Math.PI * 2);
        ctx.fill();

        const ready = slot.pizza.bakeProgress >= 55 && slot.pizza.bakeProgress <= 82;
        ctx.fillStyle = slot.pizza.bakeProgress > 82 ? '#ef4444' : ready ? '#4ade80' : '#facc15';
        ctx.fillRect(oc.x - 16, oc.y + 4, Math.round((slot.pizza.bakeProgress / 100) * 32), 3);
      }
    }
  }

  private drawPixelPizza(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    pizza: PizzaWork
  ): void {
    const r = Math.round(10 + (this.pizzaR - 10) * (pizza.doughProgress / 100));
    const crustColor =
      pizza.bakeProgress > 82 ? '#451a03' : pizza.bakeProgress >= 55 ? '#d97706' : '#f3d19c';
    const innerColor =
      pizza.bakeProgress > 82 ? '#78350f' : pizza.bakeProgress >= 55 ? '#eab308' : '#fde68a';

    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.arc(cx + 2, cy + 2, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = crustColor;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = innerColor;
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(3, r - 4), 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#dc2626';
    for (const s of pizza.sauceSpots) {
      ctx.beginPath();
      ctx.arc(cx + s.x, cy + s.y, 5.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = pizza.bakeProgress >= 55 ? '#fef08a' : '#fffbeb';
    for (const ch of pizza.cheeseSpots) {
      ctx.fillRect(Math.round(cx + ch.x - 3), Math.round(cy + ch.y - 2), 6, 4);
    }

    for (const top of pizza.placedToppings) {
      const tx = Math.round(cx + top.x * this.pizzaR);
      const ty = Math.round(cy + top.y * this.pizzaR);
      if (top.kind === 'pepperoni') {
        ctx.fillStyle = '#991b1b';
        ctx.fillRect(tx - 3, ty - 3, 6, 6);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(tx - 2, ty - 2, 4, 4);
      } else if (top.kind === 'mushroom') {
        ctx.fillStyle = '#d6d3d1';
        ctx.fillRect(tx - 3, ty - 2, 6, 3);
        ctx.fillRect(tx - 1, ty + 1, 2, 2);
      } else if (top.kind === 'olive') {
        ctx.fillStyle = '#18181b';
        ctx.fillRect(tx - 2, ty - 2, 4, 4);
        ctx.fillStyle = '#eab308';
        ctx.fillRect(tx - 1, ty - 1, 2, 2);
      } else {
        ctx.fillStyle = '#16a34a';
        ctx.fillRect(tx - 3, ty - 1, 6, 2);
        ctx.fillRect(tx - 1, ty - 3, 2, 6);
      }
    }

    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 1.8;
    for (const cut of pizza.cuts) {
      ctx.beginPath();
      ctx.moveTo(cx + cut.x1, cy + cut.y1);
      ctx.lineTo(cx + cut.x2, cy + cut.y2);
      ctx.stroke();
    }
  }

  private drawPizzaBox(ctx: CanvasRenderingContext2D, bx: number, by: number): void {
    const x = Math.round(bx);
    const y = Math.round(by);
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(x - 28, y - 22, 56, 44);

    ctx.fillStyle = '#d97706';
    ctx.fillRect(x - 30, y - 24, 60, 48);
    ctx.fillStyle = '#fde68a';
    ctx.fillRect(x - 27, y - 21, 54, 42);

    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(x, y - 3, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 5px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('HOT PIE', x, y - 1);
  }
}
