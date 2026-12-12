export interface MtaStopTimeUpdate {
  stopId: string; // e.g. '127N', 'A28S'
  time: number; // Unix seconds (arrival or departure)
}

export interface MtaTripUpdate {
  tripId: string;
  routeId: string;
  stops: MtaStopTimeUpdate[];
}

export interface MtaVehiclePosition {
  tripId: string;
  routeId: string;
  stopId: string;
  status: number; // 0 = INCOMING_AT, 1 = STOPPED_AT, 2 = IN_TRANSIT_TO
  timestamp: number;
}

export interface MtaLiveSnapshot {
  fetchedAtMs: number;
  feedTimestampSec: number;
  trips: MtaTripUpdate[];
  vehicles: MtaVehiclePosition[];
}

export const MTA_GTFS_FEEDS: string[] = [
  'https://api-endpoint.mta.info/Dataservice/mtagtfsfeeds/nyct%2Fgtfs',
  'https://api-endpoint.mta.info/Dataservice/mtagtfsfeeds/nyct%2Fgtfs-ace',
  'https://api-endpoint.mta.info/Dataservice/mtagtfsfeeds/nyct%2Fgtfs-bdfm',
  'https://api-endpoint.mta.info/Dataservice/mtagtfsfeeds/nyct%2Fgtfs-g',
  'https://api-endpoint.mta.info/Dataservice/mtagtfsfeeds/nyct%2Fgtfs-jz',
  'https://api-endpoint.mta.info/Dataservice/mtagtfsfeeds/nyct%2Fgtfs-nqrw',
  'https://api-endpoint.mta.info/Dataservice/mtagtfsfeeds/nyct%2Fgtfs-l',
  'https://api-endpoint.mta.info/Dataservice/mtagtfsfeeds/nyct%2Fgtfs-si',
];

export function normalizeMtaRoute(rawRoute: string): string {
  const r = rawRoute.trim().toUpperCase();
  if (r === '5X') return '5';
  if (r === '6X') return '6';
  if (r === '7X') return '7';
  if (r === 'FX') return 'F';
  if (r === 'GS' || r === 'FS' || r === 'H' || r === 'SR') return 'S';
  if (r === 'SI' || r === 'SS') return 'SIR';
  return r;
}

class ProtoReader {
  private pos = 0;
  private readonly view: DataView;

  constructor(private readonly bytes: Uint8Array, start = 0, private readonly end = bytes.length) {
    this.pos = start;
    this.view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  }

  hasMore(): boolean {
    return this.pos < this.end;
  }

  readVarint(): number {
    let result = 0;
    let factor = 1;
    while (this.pos < this.end) {
      const b = this.bytes[this.pos++];
      result += (b & 0x7f) * factor;
      if ((b & 0x80) === 0) return result;
      factor *= 128;
    }
    return result;
  }

  readTag(): { field: number; wire: number } {
    const tag = this.readVarint();
    return { field: tag >>> 3, wire: tag & 7 };
  }

  readBytes(): Uint8Array {
    const len = this.readVarint();
    const slice = this.bytes.subarray(this.pos, this.pos + len);
    this.pos += len;
    return slice;
  }

  readString(): string {
    const slice = this.readBytes();
    let out = '';
    for (let i = 0; i < slice.length; i++) {
      out += String.fromCharCode(slice[i]);
    }
    return out;
  }

  skip(wire: number): void {
    if (wire === 0) {
      this.readVarint();
    } else if (wire === 1) {
      this.pos += 8;
    } else if (wire === 2) {
      const len = this.readVarint();
      this.pos += len;
    } else if (wire === 5) {
      this.pos += 4;
    } else {
      this.pos = this.end;
    }
  }
}

function parseTripDescriptor(bytes: Uint8Array): { tripId: string; routeId: string } {
  const r = new ProtoReader(bytes);
  let tripId = '';
  let routeId = '';
  while (r.hasMore()) {
    const { field, wire } = r.readTag();
    if (field === 1 && wire === 2) tripId = r.readString();
    else if (field === 5 && wire === 2) routeId = r.readString();
    else r.skip(wire);
  }
  return { tripId, routeId };
}

function parseStopTimeEvent(bytes: Uint8Array): number {
  const r = new ProtoReader(bytes);
  let time = 0;
  while (r.hasMore()) {
    const { field, wire } = r.readTag();
    if (field === 2 && wire === 0) time = r.readVarint();
    else r.skip(wire);
  }
  return time;
}

function parseStopTimeUpdate(bytes: Uint8Array): MtaStopTimeUpdate {
  const r = new ProtoReader(bytes);
  let stopId = '';
  let arr = 0;
  let dep = 0;
  while (r.hasMore()) {
    const { field, wire } = r.readTag();
    if (field === 2 && wire === 2) arr = parseStopTimeEvent(r.readBytes());
    else if (field === 3 && wire === 2) dep = parseStopTimeEvent(r.readBytes());
    else if (field === 4 && wire === 2) stopId = r.readString();
    else r.skip(wire);
  }
  return { stopId, time: arr || dep };
}

function parseTripUpdate(bytes: Uint8Array): MtaTripUpdate | null {
  const r = new ProtoReader(bytes);
  let tripId = '';
  let routeId = '';
  const stops: MtaStopTimeUpdate[] = [];
  while (r.hasMore()) {
    const { field, wire } = r.readTag();
    if (field === 1 && wire === 2) {
      const td = parseTripDescriptor(r.readBytes());
      tripId = td.tripId;
      routeId = normalizeMtaRoute(td.routeId);
    } else if (field === 2 && wire === 2) {
      const stu = parseStopTimeUpdate(r.readBytes());
      if (stu.stopId && stu.time > 0) stops.push(stu);
    } else {
      r.skip(wire);
    }
  }
  if (!routeId || stops.length === 0) return null;
  return { tripId, routeId, stops };
}

function parseVehiclePosition(bytes: Uint8Array): MtaVehiclePosition | null {
  const r = new ProtoReader(bytes);
  let tripId = '';
  let routeId = '';
  let stopId = '';
  let status = 2;
  let timestamp = 0;
  while (r.hasMore()) {
    const { field, wire } = r.readTag();
    if (field === 1 && wire === 2) {
      const td = parseTripDescriptor(r.readBytes());
      tripId = td.tripId;
      routeId = normalizeMtaRoute(td.routeId);
    } else if (field === 4 && wire === 0) {
      status = r.readVarint();
    } else if (field === 5 && wire === 0) {
      timestamp = r.readVarint();
    } else if (field === 7 && wire === 2) {
      stopId = r.readString();
    } else {
      r.skip(wire);
    }
  }
  if (!routeId || !stopId) return null;
  return { tripId, routeId, stopId, status, timestamp };
}

export function decodeGtfsRtFeed(buffer: ArrayBuffer): {
  timestamp: number;
  trips: MtaTripUpdate[];
  vehicles: MtaVehiclePosition[];
} {
  const r = new ProtoReader(new Uint8Array(buffer));
  let timestamp = 0;
  const trips: MtaTripUpdate[] = [];
  const vehicles: MtaVehiclePosition[] = [];

  while (r.hasMore()) {
    const { field, wire } = r.readTag();
    if (field === 1 && wire === 2) {
      const hr = new ProtoReader(r.readBytes());
      while (hr.hasMore()) {
        const hf = hr.readTag();
        if (hf.field === 3 && hf.wire === 0) timestamp = hr.readVarint();
        else hr.skip(hf.wire);
      }
    } else if (field === 2 && wire === 2) {
      const er = new ProtoReader(r.readBytes());
      while (er.hasMore()) {
        const ef = er.readTag();
        if (ef.field === 3 && ef.wire === 2) {
          const tu = parseTripUpdate(er.readBytes());
          if (tu) trips.push(tu);
        } else if (ef.field === 4 && ef.wire === 2) {
          const vp = parseVehiclePosition(er.readBytes());
          if (vp) vehicles.push(vp);
        } else {
          er.skip(ef.wire);
        }
      }
    } else {
      r.skip(wire);
    }
  }

  return { timestamp, trips, vehicles };
}

export async function fetchAllMtaFeeds(): Promise<MtaLiveSnapshot> {
  const results = await Promise.allSettled(
    MTA_GTFS_FEEDS.map(async (url) => {
      const res = await fetch(url, { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = await res.arrayBuffer();
      return decodeGtfsRtFeed(buf);
    })
  );

  const trips: MtaTripUpdate[] = [];
  const vehicles: MtaVehiclePosition[] = [];
  let maxTs = 0;

  for (const r of results) {
    if (r.status === 'fulfilled') {
      if (r.value.timestamp > maxTs) maxTs = r.value.timestamp;
      trips.push(...r.value.trips);
      vehicles.push(...r.value.vehicles);
    }
  }

  return {
    fetchedAtMs: Date.now(),
    feedTimestampSec: maxTs,
    trips,
    vehicles,
  };
}
