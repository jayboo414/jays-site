import { CommonModule, isPlatformBrowser } from '@angular/common';
import {
  Component,
  ElementRef,
  HostListener,
  Inject,
  NgZone,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
  ViewChild,
} from '@angular/core';
import {
  GTFS_DIR_LABELS,
  GTFS_STOP_TO_STATION,
  SUBWAY_LINES,
  SUBWAY_STATIONS,
  SubwayLine,
  SubwayStation,
} from './nyc-subway.data';
import { fetchAllMtaFeeds, MtaLiveSnapshot } from './mta-gtfs-rt';

interface PreparedLine extends SubwayLine {
  cumLengths: number[];
  stopIds: string[];
  stopDists: number[];
  cumTime: number[];
  cycle: number;
  stopIndexById: Map<string, number>;
  phaseOffsets: number[];
}

interface TrainView {
  id: string;
  badge: string;
  color: string;
  textColor: string;
  x: number;
  y: number;
  angle: number;
  arriving: boolean;
  fromName: string;
  toName: string;
}

interface DirectionEta {
  label: string;
  arrow: string;
  etas: number[];
}

interface LineSchedule {
  key: string;
  badge: string;
  color: string;
  textColor: string;
  directions: DirectionEta[];
}

const SECONDS_PER_PX = 3.2;
const MIN_SEGMENT_SEC = 45;
const MAX_SEGMENT_SEC = 300;
const ARRIVING_SEC = 45;
const HIDE_DELAY_MS = 260;
const MTA_REFRESH_MS = 15000;

@Component({
  selector: 'app-nyc-subway',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './nyc-subway.component.html',
  styleUrl: './nyc-subway.component.scss',
})
export class NycSubwayComponent implements OnInit, OnDestroy {
  @ViewChild('viewport', { static: true }) viewportRef!: ElementRef<HTMLDivElement>;

  readonly mapWidth = 1656;
  readonly mapHeight = 2016;

  stations: SubwayStation[] = SUBWAY_STATIONS;
  private stationById = new Map<string, SubwayStation>();
  private lines: PreparedLine[] = [];
  private linesByBadge = new Map<string, PreparedLine[]>();

  trains: TrainView[] = [];
  private liveSnapshot: MtaLiveSnapshot | null = null;

  // Pan & Zoom
  scale = 0.5;
  readonly minScale = 0.32;
  readonly maxScale = 5.5;
  panX = 0;
  panY = 0;
  isDragging = false;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragOriginX = 0;
  private dragOriginY = 0;

  // Station schedule popup
  hoveredStation: SubwayStation | null = null;
  schedule: LineSchedule[] = [];
  tooltipX = 0;
  tooltipY = 0;
  tooltipFlipX = false;
  tooltipFlipY = false;
  private hideTimer: ReturnType<typeof setTimeout> | null = null;

  private tickTimer: ReturnType<typeof setInterval> | null = null;
  private feedTimer: ReturnType<typeof setInterval> | null = null;
  private readonly isBrowser: boolean;

  constructor(@Inject(PLATFORM_ID) platformId: Object, private zone: NgZone) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    for (const s of this.stations) this.stationById.set(s.id, s);
    for (const raw of SUBWAY_LINES) {
      const prep = this.prepareLine(raw);
      this.lines.push(prep);
      const list = this.linesByBadge.get(prep.badge) || [];
      list.push(prep);
      this.linesByBadge.set(prep.badge, list);
    }

    this.tick();
    if (this.isBrowser) {
      setTimeout(() => this.centerMap(), 0);
      this.refreshMtaFeeds();
      this.feedTimer = setInterval(() => this.refreshMtaFeeds(), MTA_REFRESH_MS);
      this.tickTimer = setInterval(() => this.tick(), 1000);
    }
  }

  ngOnDestroy(): void {
    if (this.tickTimer) clearInterval(this.tickTimer);
    if (this.feedTimer) clearInterval(this.feedTimer);
    if (this.hideTimer) clearTimeout(this.hideTimer);
  }

  trackById(_i: number, item: { id: string }): string {
    return item.id;
  }

  trackByKey(_i: number, item: { key: string }): string {
    return item.key;
  }

  // ---------- Live MTA Feed Refresh ----------

  private async refreshMtaFeeds(): Promise<void> {
    try {
      const snap = await fetchAllMtaFeeds();
      if (snap.trips.length > 0) {
        this.zone.run(() => {
          this.liveSnapshot = snap;
          this.tick();
        });
      }
    } catch {
      // Keep previous snapshot or fallback simulation
    }
  }

  // ---------- Data preparation ----------

  private prepareLine(raw: SubwayLine): PreparedLine {
    const cum: number[] = [0];
    for (let i = 1; i < raw.polyline.length; i++) {
      cum.push(cum[i - 1] + Math.hypot(raw.polyline[i][0] - raw.polyline[i - 1][0], raw.polyline[i][1] - raw.polyline[i - 1][1]));
    }
    const stops = [...raw.stops].sort((a, b) => a.dist - b.dist);
    const stopIds = stops.map((s) => s.stationId);
    const stopDists = stops.map((s) => s.dist);
    const cumTime: number[] = [0];
    for (let i = 1; i < stops.length; i++) {
      const px = stopDists[i] - stopDists[i - 1];
      cumTime.push(cumTime[i - 1] + Math.min(MAX_SEGMENT_SEC, Math.max(MIN_SEGMENT_SEC, px * SECONDS_PER_PX)));
    }
    const oneWay = cumTime[cumTime.length - 1] || 1;
    const cycle = oneWay * 2;

    const count = Math.max(2, Math.round(stops.length / 3) * 2);
    let seed = 0;
    for (const ch of raw.id) seed = (seed * 31 + ch.charCodeAt(0)) % 9973;
    const base = (seed / 9973) * cycle;
    const phaseOffsets: number[] = [];
    for (let i = 0; i < count; i++) phaseOffsets.push((base + (i * cycle) / count) % cycle);

    const stopIndexById = new Map<string, number>();
    stopIds.forEach((id, i) => stopIndexById.set(id, i));

    return {
      ...raw,
      cumLengths: cum,
      stopIds,
      stopDists,
      cumTime,
      cycle,
      stopIndexById,
      phaseOffsets,
    };
  }

  // ---------- Live & Fallback Tick ----------

  private nowSeconds(): number {
    return Date.now() / 1000;
  }

  private tick(): void {
    if (this.liveSnapshot && this.liveSnapshot.trips.length > 0) {
      this.trains = this.buildLiveTrains(this.liveSnapshot);
      if (this.hoveredStation) {
        this.schedule = this.buildLiveSchedule(this.hoveredStation, this.liveSnapshot);
      }
      return;
    }

    this.trains = this.buildFallbackTrains();
    if (this.hoveredStation) {
      this.schedule = this.buildFallbackSchedule(this.hoveredStation);
    }
  }

  private buildLiveTrains(snap: MtaLiveSnapshot): TrainView[] {
    const now = this.nowSeconds();
    const views: TrainView[] = [];
    const groups = new Map<string, TrainView[]>();
    const groupMeta = new Map<string, { mx: number; my: number; ux: number; uy: number }>();

    for (const trip of snap.trips) {
      const candidates = this.linesByBadge.get(trip.routeId);
      if (!candidates || candidates.length === 0 || trip.stops.length === 0) continue;

      // Find the next upcoming stop on this trip
      let nextIdx = -1;
      for (let i = 0; i < trip.stops.length; i++) {
        if (trip.stops[i].time >= now - 15) {
          nextIdx = i;
          break;
        }
      }
      if (nextIdx === -1) continue;

      const nextStu = trip.stops[nextIdx];
      const nextStId = GTFS_STOP_TO_STATION[nextStu.stopId.slice(0, -1)];
      if (!nextStId) continue;

      let prevStId: string | undefined;
      if (nextIdx > 0) {
        prevStId = GTFS_STOP_TO_STATION[trip.stops[nextIdx - 1].stopId.slice(0, -1)];
      } else if (trip.stops.length > 1) {
        // Train hasn't started or is at first stop; use next->following to orient
        const followStId = GTFS_STOP_TO_STATION[trip.stops[1].stopId.slice(0, -1)];
        if (followStId) {
          const line = candidates.find((l) => l.stopIndexById.has(nextStId) && l.stopIndexById.has(followStId));
          if (line) {
            const idxA = line.stopIndexById.get(nextStId)!;
            const idxB = line.stopIndexById.get(followStId)!;
            const dA = line.stopDists[idxA];
            const dB = line.stopDists[idxB];
            const sign = dB > dA ? 1 : -1;
            const posDist = Math.max(0, Math.min(line.cumLengths[line.cumLengths.length - 1], dA));
            const [mx, my] = this.evaluate(line, posDist);
            const [ax, ay] = this.evaluate(line, posDist - 2 * sign);
            const [bx, by] = this.evaluate(line, posDist + 2 * sign);
            const ul = Math.hypot(bx - ax, by - ay) || 1;
            const ux = (bx - ax) / ul;
            const uy = (by - ay) / ul;
            const toSt = this.stationById.get(nextStId);
            const view: TrainView = {
              id: trip.tripId || `${trip.routeId}-${nextStu.stopId}-${nextStu.time}`,
              badge: line.badge,
              color: line.color,
              textColor: line.textColor,
              x: mx,
              y: my,
              angle: (Math.atan2(uy, ux) * 180) / Math.PI,
              arriving: nextStu.time - now <= ARRIVING_SEC,
              fromName: toSt?.name ?? '',
              toName: toSt?.name ?? '',
            };
            const key = `${nextStId}>${nextStId}`;
            const list = groups.get(key) || [];
            list.push(view);
            groups.set(key, list);
            if (!groupMeta.has(key)) groupMeta.set(key, { mx, my, ux, uy });
            views.push(view);
          }
        }
        continue;
      }

      if (!prevStId || prevStId === nextStId) continue;

      const line = candidates.find((l) => l.stopIndexById.has(prevStId!) && l.stopIndexById.has(nextStId));
      if (!line) continue;

      const idxFrom = line.stopIndexById.get(prevStId)!;
      const idxTo = line.stopIndexById.get(nextStId)!;
      const dFrom = line.stopDists[idxFrom];
      const dTo = line.stopDists[idxTo];
      const mid = (dFrom + dTo) / 2;
      const [mx, my] = this.evaluate(line, mid);
      const sign = dTo > dFrom ? 1 : -1;
      const [ax, ay] = this.evaluate(line, mid - 2 * sign);
      const [bx, by] = this.evaluate(line, mid + 2 * sign);
      let ux = bx - ax;
      let uy = by - ay;
      const ul = Math.hypot(ux, uy) || 1;
      ux /= ul;
      uy /= ul;

      const fromSt = this.stationById.get(prevStId);
      const toSt = this.stationById.get(nextStId);

      const view: TrainView = {
        id: trip.tripId || `${trip.routeId}-${prevStId}-${nextStId}-${nextStu.time}`,
        badge: line.badge,
        color: line.color,
        textColor: line.textColor,
        x: mx,
        y: my,
        angle: (Math.atan2(uy, ux) * 180) / Math.PI,
        arriving: nextStu.time - now <= ARRIVING_SEC,
        fromName: fromSt?.name ?? '',
        toName: toSt?.name ?? '',
      };

      const key = `${prevStId}>${nextStId}`;
      const list = groups.get(key) || [];
      list.push(view);
      groups.set(key, list);
      if (!groupMeta.has(key)) groupMeta.set(key, { mx, my, ux, uy });
      views.push(view);
    }

    this.spreadTrainGroups(groups, groupMeta);
    return views;
  }

  private buildLiveSchedule(station: SubwayStation, snap: MtaLiveSnapshot): LineSchedule[] {
    const now = this.nowSeconds();
    // routeBadge -> dir ('N'|'S') -> { label, etasSec[] }
    const byRoute = new Map<string, Map<string, { label: string; etasSec: number[] }>>();

    for (const trip of snap.trips) {
      for (const stu of trip.stops) {
        const baseStopId = stu.stopId.slice(0, -1);
        const dir = stu.stopId.slice(-1); // 'N' or 'S'
        if (GTFS_STOP_TO_STATION[baseStopId] !== station.id) continue;

        const diffSec = stu.time - now;
        if (diffSec < -20 || diffSec > 7200) continue;

        let dirMap = byRoute.get(trip.routeId);
        if (!dirMap) {
          dirMap = new Map();
          byRoute.set(trip.routeId, dirMap);
        }

        const dirInfo = GTFS_DIR_LABELS[baseStopId];
        const rawLabel = dir === 'N' ? dirInfo?.N : dirInfo?.S;
        const label = rawLabel || (dir === 'N' ? 'Northbound / Uptown' : 'Southbound / Downtown');

        let entry = dirMap.get(dir);
        if (!entry) {
          entry = { label, etasSec: [] };
          dirMap.set(dir, entry);
        }
        entry.etasSec.push(Math.max(0, diffSec));
      }
    }

    const out: LineSchedule[] = [];
    byRoute.forEach((dirMap, badge) => {
      const sampleLine = this.linesByBadge.get(badge)?.[0];
      const color = sampleLine?.color ?? '#6e7074';
      const textColor = sampleLine?.textColor ?? '#ffffff';

      const directions: DirectionEta[] = [];
      for (const dirKey of ['N', 'S']) {
        const entry = dirMap.get(dirKey);
        if (!entry || entry.etasSec.length === 0) continue;
        const etas = [...entry.etasSec]
          .sort((a, b) => a - b)
          .slice(0, 3)
          .map((sec) => Math.max(0, Math.round(sec / 60)));
        directions.push({
          label: entry.label,
          arrow: dirKey === 'N' ? '▲' : '▼',
          etas,
        });
      }

      if (directions.length > 0) {
        out.push({ key: badge, badge, color, textColor, directions });
      }
    });

    return out.sort((a, b) => a.badge.localeCompare(b.badge, undefined, { numeric: true }));
  }

  private spreadTrainGroups(
    groups: Map<string, TrainView[]>,
    groupMeta: Map<string, { mx: number; my: number; ux: number; uy: number }>
  ): void {
    const SIDE_OFFSET = 6;
    const STACK_GAP = 15;
    groups.forEach((list, key) => {
      const meta = groupMeta.get(key)!;
      const nx = -meta.uy;
      const ny = meta.ux;
      const reverseExists = groups.has(key.split('>').reverse().join('>'));
      const side = reverseExists ? SIDE_OFFSET : 0;
      list.sort((a, b) => a.badge.localeCompare(b.badge) || a.id.localeCompare(b.id));
      list.forEach((v, i) => {
        const along = (i - (list.length - 1) / 2) * STACK_GAP;
        v.x = meta.mx + meta.ux * along + nx * side;
        v.y = meta.my + meta.uy * along + ny * side;
      });
    });
  }

  private buildFallbackTrains(): TrainView[] {
    const now = this.nowSeconds();
    const views: TrainView[] = [];
    const groups = new Map<string, TrainView[]>();
    const groupMeta = new Map<string, { mx: number; my: number; ux: number; uy: number }>();

    for (const line of this.lines) {
      const n = line.stopIds.length;
      if (n < 2) continue;
      const oneWay = line.cycle / 2;

      line.phaseOffsets.forEach((offset, ti) => {
        const p = (now + offset) % line.cycle;
        let fromIdx: number;
        let toIdx: number;
        let remaining: number;

        if (p < oneWay) {
          const i = this.segmentIndex(line.cumTime, p);
          fromIdx = i;
          toIdx = i + 1;
          remaining = line.cumTime[i + 1] - p;
        } else {
          const tc = line.cycle - p;
          const i = this.segmentIndex(line.cumTime, tc);
          fromIdx = i + 1;
          toIdx = i;
          remaining = tc - line.cumTime[i];
        }

        const dFrom = line.stopDists[fromIdx];
        const dTo = line.stopDists[toIdx];
        const mid = (dFrom + dTo) / 2;
        const [mx, my] = this.evaluate(line, mid);
        const sign = dTo > dFrom ? 1 : -1;
        const [ax, ay] = this.evaluate(line, mid - 2 * sign);
        const [bx, by] = this.evaluate(line, mid + 2 * sign);
        let ux = bx - ax;
        let uy = by - ay;
        const ul = Math.hypot(ux, uy) || 1;
        ux /= ul;
        uy /= ul;

        const fromSt = this.stationById.get(line.stopIds[fromIdx]);
        const toSt = this.stationById.get(line.stopIds[toIdx]);

        const view: TrainView = {
          id: `${line.id}-${ti}`,
          badge: line.badge,
          color: line.color,
          textColor: line.textColor,
          x: mx,
          y: my,
          angle: (Math.atan2(uy, ux) * 180) / Math.PI,
          arriving: remaining <= ARRIVING_SEC,
          fromName: fromSt?.name ?? '',
          toName: toSt?.name ?? '',
        };

        const key = `${line.stopIds[fromIdx]}>${line.stopIds[toIdx]}`;
        const list = groups.get(key) || [];
        list.push(view);
        groups.set(key, list);
        if (!groupMeta.has(key)) groupMeta.set(key, { mx, my, ux, uy });
        views.push(view);
      });
    }

    this.spreadTrainGroups(groups, groupMeta);
    return views;
  }

  private segmentIndex(cumTime: number[], t: number): number {
    let lo = 0;
    let hi = cumTime.length - 1;
    while (lo + 1 < hi) {
      const mid = (lo + hi) >> 1;
      if (cumTime[mid] <= t) lo = mid;
      else hi = mid;
    }
    return lo;
  }

  private evaluate(line: PreparedLine, dist: number): [number, number] {
    const poly = line.polyline;
    const cum = line.cumLengths;
    if (dist <= 0) return [poly[0][0], poly[0][1]];
    const max = cum[cum.length - 1];
    if (dist >= max) return [poly[poly.length - 1][0], poly[poly.length - 1][1]];
    let lo = 0;
    let hi = cum.length - 1;
    while (lo + 1 < hi) {
      const mid = (lo + hi) >> 1;
      if (cum[mid] <= dist) lo = mid;
      else hi = mid;
    }
    const seg = cum[hi] - cum[lo];
    const t = seg > 1e-6 ? (dist - cum[lo]) / seg : 0;
    return [poly[lo][0] + (poly[hi][0] - poly[lo][0]) * t, poly[lo][1] + (poly[hi][1] - poly[lo][1]) * t];
  }

  private buildFallbackSchedule(station: SubwayStation): LineSchedule[] {
    const now = this.nowSeconds();
    const out: LineSchedule[] = [];

    for (const line of this.lines) {
      const k = line.stopIndexById.get(station.id);
      if (k === undefined) continue;
      const n = line.stopIds.length;
      const oneWay = line.cycle / 2;
      const phaseTowardB = line.cumTime[k];
      const phaseTowardA = line.cycle - line.cumTime[k];

      const etasFor = (target: number): number[] =>
        line.phaseOffsets
          .map((offset) => {
            const p = (now + offset) % line.cycle;
            return (((target - p) % line.cycle) + line.cycle) % line.cycle;
          })
          .sort((a, b) => a - b)
          .slice(0, 3)
          .map((sec) => Math.max(0, Math.round(sec / 60)));

      const directions: DirectionEta[] = [];
      if (k > 0) directions.push({ label: this.shortDir(line.dirA), arrow: '▲', etas: etasFor(phaseTowardA % line.cycle) });
      if (k < n - 1) directions.push({ label: this.shortDir(line.dirB), arrow: '▼', etas: etasFor(phaseTowardB === oneWay ? oneWay : phaseTowardB) });

      out.push({ key: line.id, badge: line.badge, color: line.color, textColor: line.textColor, directions });
    }

    return out.sort((a, b) => a.badge.localeCompare(b.badge, undefined, { numeric: true }) || a.key.localeCompare(b.key));
  }

  private shortDir(label: string): string {
    const parts = label.split('/');
    return (parts[1] ?? parts[0]).trim();
  }

  formatEta(m: number): string {
    return m <= 0 ? 'Now' : `${m} min`;
  }

  // ---------- Pan / zoom ----------

  private centerMap(): void {
    const el = this.viewportRef?.nativeElement;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const fit = Math.min(rect.width / this.mapWidth, rect.height / this.mapHeight) * 0.96;
    this.scale = Math.max(this.minScale, Math.min(1.2, fit));
    this.panX = (rect.width - this.mapWidth * this.scale) / 2;
    this.panY = (rect.height - this.mapHeight * this.scale) / 2;
  }

  onWheel(event: WheelEvent): void {
    event.preventDefault();
    const rect = this.viewportRef.nativeElement.getBoundingClientRect();
    const mx = event.clientX - rect.left;
    const my = event.clientY - rect.top;
    const next = Math.max(this.minScale, Math.min(this.maxScale, this.scale * (event.deltaY < 0 ? 1.14 : 0.88)));
    if (next === this.scale) return;
    const ratio = next / this.scale;
    this.panX = mx - (mx - this.panX) * ratio;
    this.panY = my - (my - this.panY) * ratio;
    this.scale = next;
    if (this.hoveredStation) this.updateTooltipPosition(this.hoveredStation);
  }

  onMouseDown(event: PointerEvent): void {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    this.isDragging = true;
    this.dragStartX = event.clientX;
    this.dragStartY = event.clientY;
    this.dragOriginX = this.panX;
    this.dragOriginY = this.panY;
  }

  @HostListener('window:pointermove', ['$event'])
  onMouseMove(event: PointerEvent): void {
    if (!this.isDragging) return;
    this.panX = this.dragOriginX + (event.clientX - this.dragStartX);
    this.panY = this.dragOriginY + (event.clientY - this.dragStartY);
    if (this.hoveredStation) this.updateTooltipPosition(this.hoveredStation);
  }

  @HostListener('window:pointerup')
  @HostListener('window:pointercancel')
  onMouseUp(): void {
    this.isDragging = false;
  }

  // ---------- Station popup (stays open while the mouse is on the dot or the popup) ----------

  onStationEnter(station: SubwayStation): void {
    this.cancelHide();
    if (this.hoveredStation?.id === station.id) return;
    this.hoveredStation = station;
    this.updateTooltipPosition(station);
    this.schedule =
      this.liveSnapshot && this.liveSnapshot.trips.length > 0
        ? this.buildLiveSchedule(station, this.liveSnapshot)
        : this.buildFallbackSchedule(station);
  }

  onStationLeave(): void {
    this.scheduleHide();
  }

  onTooltipEnter(): void {
    this.cancelHide();
  }

  onTooltipLeave(): void {
    this.scheduleHide();
  }

  onTooltipWheel(event: WheelEvent): void {
    event.stopPropagation();
  }

  onTooltipMouseDown(event: MouseEvent): void {
    event.stopPropagation();
  }

  private scheduleHide(): void {
    this.cancelHide();
    this.hideTimer = setTimeout(() => {
      this.zone.run(() => {
        this.hoveredStation = null;
        this.hideTimer = null;
      });
    }, HIDE_DELAY_MS);
  }

  private cancelHide(): void {
    if (this.hideTimer) {
      clearTimeout(this.hideTimer);
      this.hideTimer = null;
    }
  }

  private updateTooltipPosition(station: SubwayStation): void {
    const el = this.viewportRef?.nativeElement;
    const vw = el ? el.clientWidth : 1200;
    const vh = el ? el.clientHeight : 800;
    const sx = this.panX + station.x * this.scale;
    const sy = this.panY + station.y * this.scale;
    this.tooltipFlipX = sx > vw - 320;
    this.tooltipFlipY = sy > vh - 340;
    this.tooltipX = sx;
    this.tooltipY = sy;
  }
}
