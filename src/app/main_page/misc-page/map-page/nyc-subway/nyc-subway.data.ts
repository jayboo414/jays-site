// AUTO-GENERATED from the MTA subway diagram. Each SubwayStation is a single physical station (one dot).
export interface SubwayStation {
  id: string;
  name: string;
  x: number;
  y: number;
  length: number; // >0 when the station spans several parallel pipes (drawn as one capsule)
  angle: number; // capsule orientation in degrees
  labelX: number;
  labelY: number;
  labelPos: 'left' | 'right' | 'top' | 'bottom';
  lines: string[];
}

export interface SubwayRouteStop {
  stationId: string;
  dist: number;
}

export interface SubwayLine {
  id: string;
  badge: string;
  color: string;
  textColor: string;
  dirA: string;
  dirB: string;
  totalLength: number;
  polyline: [number, number][];
  stops: SubwayRouteStop[];
}

export const SUBWAY_STATIONS: SubwayStation[] = [
  {
    "id": "cx-0",
    "name": "Van Cortlandt Park-242 St",
    "x": 146.0,
    "y": 185.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 146.0,
    "labelY": 185.0,
    "labelPos": "left",
    "lines": [
      "1"
    ]
  },
  {
    "id": "cx-1",
    "name": "238 St",
    "x": 146.0,
    "y": 214.2,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 146.0,
    "labelY": 214.2,
    "labelPos": "left",
    "lines": [
      "1"
    ]
  },
  {
    "id": "cx-2",
    "name": "231 St",
    "x": 146.0,
    "y": 234.4,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 146.0,
    "labelY": 234.4,
    "labelPos": "left",
    "lines": [
      "1"
    ]
  },
  {
    "id": "cx-3",
    "name": "Marble Hill-225 St",
    "x": 146.0,
    "y": 294.9,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 146.0,
    "labelY": 294.9,
    "labelPos": "left",
    "lines": [
      "1"
    ]
  },
  {
    "id": "cx-4",
    "name": "215 St",
    "x": 146.0,
    "y": 331.6,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 146.0,
    "labelY": 331.6,
    "labelPos": "left",
    "lines": [
      "1"
    ]
  },
  {
    "id": "cx-5",
    "name": "207 St",
    "x": 146.0,
    "y": 368.2,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 146.0,
    "labelY": 368.2,
    "labelPos": "left",
    "lines": [
      "1"
    ]
  },
  {
    "id": "cx-6",
    "name": "Dyckman St",
    "x": 146.0,
    "y": 404.8,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 146.0,
    "labelY": 404.8,
    "labelPos": "left",
    "lines": [
      "1"
    ]
  },
  {
    "id": "cx-7",
    "name": "191 St",
    "x": 146.0,
    "y": 441.5,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 146.0,
    "labelY": 441.5,
    "labelPos": "left",
    "lines": [
      "1"
    ]
  },
  {
    "id": "cx-8",
    "name": "181 St",
    "x": 146.0,
    "y": 478.1,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 146.0,
    "labelY": 478.1,
    "labelPos": "left",
    "lines": [
      "1"
    ]
  },
  {
    "id": "cx-9",
    "name": "168 St",
    "x": 170.0,
    "y": 514.0,
    "length": 38.0,
    "angle": 0.0,
    "labelX": 151.0,
    "labelY": 514.0,
    "labelPos": "left",
    "lines": [
      "1",
      "A",
      "C"
    ]
  },
  {
    "id": "cx-10",
    "name": "157 St",
    "x": 151.0,
    "y": 532.9,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 151.0,
    "labelY": 532.9,
    "labelPos": "left",
    "lines": [
      "1"
    ]
  },
  {
    "id": "cx-11",
    "name": "145 St",
    "x": 151.0,
    "y": 551.8,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 151.0,
    "labelY": 551.8,
    "labelPos": "left",
    "lines": [
      "1"
    ]
  },
  {
    "id": "cx-12",
    "name": "137 St-City College",
    "x": 151.0,
    "y": 570.6,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 151.0,
    "labelY": 570.6,
    "labelPos": "left",
    "lines": [
      "1"
    ]
  },
  {
    "id": "cx-13",
    "name": "125 St",
    "x": 151.0,
    "y": 592.3,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 151.0,
    "labelY": 592.3,
    "labelPos": "left",
    "lines": [
      "1"
    ]
  },
  {
    "id": "cx-14",
    "name": "116 St-Columbia Univ",
    "x": 151.0,
    "y": 608.4,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 151.0,
    "labelY": 608.4,
    "labelPos": "left",
    "lines": [
      "1"
    ]
  },
  {
    "id": "cx-15",
    "name": "Cathedral Pkwy (110 St)",
    "x": 151.0,
    "y": 627.2,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 151.0,
    "labelY": 627.2,
    "labelPos": "left",
    "lines": [
      "1"
    ]
  },
  {
    "id": "cx-16",
    "name": "103 St",
    "x": 151.0,
    "y": 647.6,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 151.0,
    "labelY": 647.6,
    "labelPos": "left",
    "lines": [
      "1"
    ]
  },
  {
    "id": "cx-17",
    "name": "96 St",
    "x": 151.0,
    "y": 665.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 151.0,
    "labelY": 665.0,
    "labelPos": "left",
    "lines": [
      "1",
      "2",
      "3"
    ]
  },
  {
    "id": "cx-18",
    "name": "Wakefield-241 St",
    "x": 615.0,
    "y": 132.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 615.0,
    "labelY": 132.0,
    "labelPos": "left",
    "lines": [
      "2"
    ]
  },
  {
    "id": "cx-19",
    "name": "Nereid Av",
    "x": 623.5,
    "y": 160.0,
    "length": 17.0,
    "angle": 0.0,
    "labelX": 615.0,
    "labelY": 160.0,
    "labelPos": "left",
    "lines": [
      "2",
      "5"
    ]
  },
  {
    "id": "cx-20",
    "name": "233 St",
    "x": 623.5,
    "y": 180.4,
    "length": 17.0,
    "angle": 0.0,
    "labelX": 615.0,
    "labelY": 180.4,
    "labelPos": "left",
    "lines": [
      "2",
      "5"
    ]
  },
  {
    "id": "cx-21",
    "name": "225 St",
    "x": 623.5,
    "y": 217.5,
    "length": 17.0,
    "angle": 0.0,
    "labelX": 615.0,
    "labelY": 217.5,
    "labelPos": "left",
    "lines": [
      "2",
      "5"
    ]
  },
  {
    "id": "cx-22",
    "name": "219 St",
    "x": 623.5,
    "y": 237.7,
    "length": 17.0,
    "angle": 0.0,
    "labelX": 615.0,
    "labelY": 237.7,
    "labelPos": "left",
    "lines": [
      "2",
      "5"
    ]
  },
  {
    "id": "cx-23",
    "name": "Gun Hill Rd",
    "x": 623.5,
    "y": 257.9,
    "length": 17.0,
    "angle": 0.0,
    "labelX": 615.0,
    "labelY": 257.9,
    "labelPos": "left",
    "lines": [
      "2",
      "5"
    ]
  },
  {
    "id": "cx-24",
    "name": "Burke Av",
    "x": 623.5,
    "y": 277.8,
    "length": 17.0,
    "angle": 0.0,
    "labelX": 615.0,
    "labelY": 277.8,
    "labelPos": "left",
    "lines": [
      "2",
      "5"
    ]
  },
  {
    "id": "cx-25",
    "name": "Allerton Av",
    "x": 623.5,
    "y": 298.3,
    "length": 17.0,
    "angle": 0.0,
    "labelX": 615.0,
    "labelY": 298.3,
    "labelPos": "left",
    "lines": [
      "2",
      "5"
    ]
  },
  {
    "id": "cx-26",
    "name": "Pelham Pkwy",
    "x": 623.5,
    "y": 311.6,
    "length": 17.0,
    "angle": 0.0,
    "labelX": 615.0,
    "labelY": 311.6,
    "labelPos": "left",
    "lines": [
      "2",
      "5"
    ]
  },
  {
    "id": "cx-27",
    "name": "Bronx Park East",
    "x": 623.5,
    "y": 324.9,
    "length": 17.0,
    "angle": 0.0,
    "labelX": 615.0,
    "labelY": 324.9,
    "labelPos": "left",
    "lines": [
      "2",
      "5"
    ]
  },
  {
    "id": "cx-28",
    "name": "E 180 St",
    "x": 623.5,
    "y": 344.0,
    "length": 17.0,
    "angle": 0.0,
    "labelX": 615.0,
    "labelY": 344.0,
    "labelPos": "left",
    "lines": [
      "2",
      "5"
    ]
  },
  {
    "id": "cx-29",
    "name": "West Farms Sq-E Tremont Av",
    "x": 623.5,
    "y": 371.5,
    "length": 17.0,
    "angle": 0.0,
    "labelX": 615.0,
    "labelY": 371.5,
    "labelPos": "left",
    "lines": [
      "2",
      "5"
    ]
  },
  {
    "id": "cx-30",
    "name": "174 St",
    "x": 623.5,
    "y": 398.1,
    "length": 17.0,
    "angle": 0.0,
    "labelX": 615.0,
    "labelY": 398.1,
    "labelPos": "left",
    "lines": [
      "2",
      "5"
    ]
  },
  {
    "id": "cx-31",
    "name": "Freeman St",
    "x": 623.5,
    "y": 417.6,
    "length": 17.0,
    "angle": 0.0,
    "labelX": 615.0,
    "labelY": 417.6,
    "labelPos": "left",
    "lines": [
      "2",
      "5"
    ]
  },
  {
    "id": "cx-32",
    "name": "Simpson St",
    "x": 623.5,
    "y": 450.2,
    "length": 17.0,
    "angle": 0.0,
    "labelX": 615.0,
    "labelY": 450.2,
    "labelPos": "left",
    "lines": [
      "2",
      "5"
    ]
  },
  {
    "id": "cx-33",
    "name": "Intervale Av",
    "x": 623.5,
    "y": 474.9,
    "length": 17.0,
    "angle": 0.0,
    "labelX": 615.0,
    "labelY": 474.9,
    "labelPos": "left",
    "lines": [
      "2",
      "5"
    ]
  },
  {
    "id": "cx-34",
    "name": "Prospect Av",
    "x": 608.1,
    "y": 505.1,
    "length": 18.1,
    "angle": 81.1,
    "labelX": 606.7,
    "labelY": 496.1,
    "labelPos": "top",
    "lines": [
      "2",
      "5"
    ]
  },
  {
    "id": "cx-35",
    "name": "Jackson Av",
    "x": 587.5,
    "y": 505.5,
    "length": 17.0,
    "angle": 90.0,
    "labelX": 587.5,
    "labelY": 497.0,
    "labelPos": "top",
    "lines": [
      "2",
      "5"
    ]
  },
  {
    "id": "cx-36",
    "name": "3 Av-149 St",
    "x": 560.0,
    "y": 505.5,
    "length": 17.0,
    "angle": 90.0,
    "labelX": 560.0,
    "labelY": 497.0,
    "labelPos": "top",
    "lines": [
      "2",
      "5"
    ]
  },
  {
    "id": "cx-37",
    "name": "149 St-Grand Concourse",
    "x": 460.7,
    "y": 516.8,
    "length": 42.5,
    "angle": 68.4,
    "labelX": 452.9,
    "labelY": 497.0,
    "labelPos": "top",
    "lines": [
      "2",
      "4",
      "5"
    ]
  },
  {
    "id": "cx-38",
    "name": "Harlem-148 St",
    "x": 260.0,
    "y": 497.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 260.0,
    "labelY": 497.0,
    "labelPos": "top",
    "lines": [
      "3"
    ]
  },
  {
    "id": "cx-39",
    "name": "145 St",
    "x": 303.5,
    "y": 497.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 303.5,
    "labelY": 497.0,
    "labelPos": "top",
    "lines": [
      "3"
    ]
  },
  {
    "id": "cx-40",
    "name": "135 St",
    "x": 324.0,
    "y": 564.7,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 324.0,
    "labelY": 564.7,
    "labelPos": "right",
    "lines": [
      "2",
      "3"
    ]
  },
  {
    "id": "cx-41",
    "name": "125 St",
    "x": 324.0,
    "y": 591.6,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 324.0,
    "labelY": 591.6,
    "labelPos": "right",
    "lines": [
      "2",
      "3"
    ]
  },
  {
    "id": "cx-42",
    "name": "116 St",
    "x": 285.2,
    "y": 665.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 285.2,
    "labelY": 665.0,
    "labelPos": "top",
    "lines": [
      "2",
      "3"
    ]
  },
  {
    "id": "cx-43",
    "name": "Central Park North (110 St)",
    "x": 218.1,
    "y": 665.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 218.1,
    "labelY": 665.0,
    "labelPos": "top",
    "lines": [
      "2",
      "3"
    ]
  },
  {
    "id": "cx-44",
    "name": "86 St",
    "x": 151.0,
    "y": 707.6,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 151.0,
    "labelY": 707.6,
    "labelPos": "left",
    "lines": [
      "1"
    ]
  },
  {
    "id": "cx-45",
    "name": "79 St",
    "x": 151.0,
    "y": 730.6,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 151.0,
    "labelY": 730.6,
    "labelPos": "left",
    "lines": [
      "1"
    ]
  },
  {
    "id": "cx-46",
    "name": "72 St",
    "x": 161.8,
    "y": 752.8,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 161.8,
    "labelY": 752.8,
    "labelPos": "left",
    "lines": [
      "1",
      "2",
      "3"
    ]
  },
  {
    "id": "cx-47",
    "name": "66 St-Lincoln Center",
    "x": 183.4,
    "y": 774.4,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 183.4,
    "labelY": 774.4,
    "labelPos": "left",
    "lines": [
      "1"
    ]
  },
  {
    "id": "cx-48",
    "name": "59 St-Columbus Circle",
    "x": 197.8,
    "y": 802.8,
    "length": 19.8,
    "angle": 137.0,
    "labelX": 190.5,
    "labelY": 809.5,
    "labelPos": "left",
    "lines": [
      "1",
      "2",
      "3",
      "A",
      "C",
      "B",
      "D"
    ]
  },
  {
    "id": "cx-49",
    "name": "50 St",
    "x": 247.1,
    "y": 838.1,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 247.1,
    "labelY": 838.1,
    "labelPos": "left",
    "lines": [
      "1"
    ]
  },
  {
    "id": "cx-50",
    "name": "Times Sq-42 St",
    "x": 272.5,
    "y": 885.5,
    "length": 35.4,
    "angle": -151.3,
    "labelX": 257.0,
    "labelY": 894.0,
    "labelPos": "left",
    "lines": [
      "1",
      "2",
      "3",
      "7",
      "N",
      "Q",
      "R",
      "W",
      "S"
    ]
  },
  {
    "id": "cx-51",
    "name": "34 St-Penn Station",
    "x": 257.0,
    "y": 955.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 257.0,
    "labelY": 955.0,
    "labelPos": "left",
    "lines": [
      "1",
      "2",
      "3"
    ]
  },
  {
    "id": "cx-52",
    "name": "28 St",
    "x": 257.0,
    "y": 980.5,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 257.0,
    "labelY": 980.5,
    "labelPos": "left",
    "lines": [
      "1"
    ]
  },
  {
    "id": "cx-53",
    "name": "23 St",
    "x": 257.0,
    "y": 1006.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 257.0,
    "labelY": 1006.0,
    "labelPos": "left",
    "lines": [
      "1"
    ]
  },
  {
    "id": "cx-54",
    "name": "18 St",
    "x": 257.0,
    "y": 1031.5,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 257.0,
    "labelY": 1031.5,
    "labelPos": "left",
    "lines": [
      "1"
    ]
  },
  {
    "id": "cx-55",
    "name": "14 St",
    "x": 257.0,
    "y": 1057.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 257.0,
    "labelY": 1057.0,
    "labelPos": "left",
    "lines": [
      "1",
      "2",
      "3"
    ]
  },
  {
    "id": "cx-56",
    "name": "Christopher St-Stonewall",
    "x": 257.0,
    "y": 1106.3,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 257.0,
    "labelY": 1106.3,
    "labelPos": "left",
    "lines": [
      "1"
    ]
  },
  {
    "id": "cx-57",
    "name": "Houston St",
    "x": 257.0,
    "y": 1173.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 257.0,
    "labelY": 1173.0,
    "labelPos": "left",
    "lines": [
      "1"
    ]
  },
  {
    "id": "cx-58",
    "name": "Canal St",
    "x": 257.0,
    "y": 1205.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 257.0,
    "labelY": 1205.0,
    "labelPos": "left",
    "lines": [
      "1"
    ]
  },
  {
    "id": "cx-59",
    "name": "Franklin St",
    "x": 257.0,
    "y": 1228.7,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 257.0,
    "labelY": 1228.7,
    "labelPos": "left",
    "lines": [
      "1"
    ]
  },
  {
    "id": "cx-60",
    "name": "Chambers St",
    "x": 257.0,
    "y": 1290.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 257.0,
    "labelY": 1290.0,
    "labelPos": "left",
    "lines": [
      "1",
      "2",
      "3"
    ]
  },
  {
    "id": "cx-61",
    "name": "WTC Cortlandt",
    "x": 268.2,
    "y": 1349.2,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 268.2,
    "labelY": 1349.2,
    "labelPos": "left",
    "lines": [
      "1"
    ]
  },
  {
    "id": "cx-62",
    "name": "Rector St",
    "x": 305.3,
    "y": 1386.3,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 305.3,
    "labelY": 1386.3,
    "labelPos": "left",
    "lines": [
      "1"
    ]
  },
  {
    "id": "cx-63",
    "name": "South Ferry",
    "x": 428.0,
    "y": 1455.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 428.0,
    "labelY": 1455.0,
    "labelPos": "top",
    "lines": [
      "1"
    ]
  },
  {
    "id": "cx-64",
    "name": "Park Pl",
    "x": 355.6,
    "y": 1290.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 355.6,
    "labelY": 1290.0,
    "labelPos": "bottom",
    "lines": [
      "2",
      "3"
    ]
  },
  {
    "id": "cx-65",
    "name": "Fulton St",
    "x": 467.5,
    "y": 1316.5,
    "length": 57.0,
    "angle": 111.6,
    "labelX": 457.0,
    "labelY": 1343.0,
    "labelPos": "right",
    "lines": [
      "2",
      "3",
      "4",
      "5",
      "A",
      "C",
      "J",
      "Z"
    ]
  },
  {
    "id": "cx-66",
    "name": "Wall St",
    "x": 565.6,
    "y": 1366.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 565.6,
    "labelY": 1366.0,
    "labelPos": "bottom",
    "lines": [
      "2",
      "3"
    ]
  },
  {
    "id": "cx-67",
    "name": "Clark St",
    "x": 588.6,
    "y": 1366.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 588.6,
    "labelY": 1366.0,
    "labelPos": "bottom",
    "lines": [
      "2",
      "3"
    ]
  },
  {
    "id": "cx-68",
    "name": "Borough Hall",
    "x": 614.0,
    "y": 1449.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 614.0,
    "labelY": 1449.0,
    "labelPos": "right",
    "lines": [
      "2",
      "3",
      "4",
      "5"
    ]
  },
  {
    "id": "cx-69",
    "name": "Hoyt St",
    "x": 685.8,
    "y": 1470.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 685.8,
    "labelY": 1470.0,
    "labelPos": "bottom",
    "lines": [
      "2",
      "3"
    ]
  },
  {
    "id": "cx-70",
    "name": "Nevins St",
    "x": 707.8,
    "y": 1459.5,
    "length": 21.0,
    "angle": -90.0,
    "labelX": 707.8,
    "labelY": 1470.0,
    "labelPos": "bottom",
    "lines": [
      "2",
      "3",
      "4",
      "5"
    ]
  },
  {
    "id": "cx-71",
    "name": "Atlantic Av-Barclays Ctr",
    "x": 788.7,
    "y": 1474.0,
    "length": 70.5,
    "angle": -130.1,
    "labelX": 811.4,
    "labelY": 1501.0,
    "labelPos": "top",
    "lines": [
      "2",
      "3",
      "4",
      "5",
      "B",
      "D",
      "N",
      "Q",
      "R"
    ]
  },
  {
    "id": "cx-72",
    "name": "Bergen St",
    "x": 820.4,
    "y": 1510.3,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 820.4,
    "labelY": 1510.3,
    "labelPos": "right",
    "lines": [
      "2",
      "3"
    ]
  },
  {
    "id": "cx-73",
    "name": "Grand Army Plaza",
    "x": 889.0,
    "y": 1519.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 889.0,
    "labelY": 1519.0,
    "labelPos": "bottom",
    "lines": [
      "2",
      "3"
    ]
  },
  {
    "id": "cx-74",
    "name": "Eastern Pkwy-Brooklyn Museum",
    "x": 952.0,
    "y": 1519.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 952.0,
    "labelY": 1519.0,
    "labelPos": "bottom",
    "lines": [
      "2",
      "3"
    ]
  },
  {
    "id": "cx-75",
    "name": "Franklin Av-Medgar Evers",
    "x": 1018.5,
    "y": 1510.5,
    "length": 18.4,
    "angle": -67.6,
    "labelX": 1015.0,
    "labelY": 1519.0,
    "labelPos": "bottom",
    "lines": [
      "2",
      "3",
      "4",
      "5"
    ]
  },
  {
    "id": "cx-76",
    "name": "President St-Medgar Evers",
    "x": 1038.1,
    "y": 1530.1,
    "length": 17.0,
    "angle": -45.0,
    "labelX": 1032.1,
    "labelY": 1536.1,
    "labelPos": "left",
    "lines": [
      "2",
      "5"
    ]
  },
  {
    "id": "cx-77",
    "name": "Sterling St",
    "x": 1057.6,
    "y": 1549.6,
    "length": 17.0,
    "angle": -45.0,
    "labelX": 1051.6,
    "labelY": 1555.6,
    "labelPos": "left",
    "lines": [
      "2",
      "5"
    ]
  },
  {
    "id": "cx-78",
    "name": "Winthrop St",
    "x": 1076.9,
    "y": 1568.9,
    "length": 17.0,
    "angle": -45.0,
    "labelX": 1070.9,
    "labelY": 1574.9,
    "labelPos": "left",
    "lines": [
      "2",
      "5"
    ]
  },
  {
    "id": "cx-79",
    "name": "Church Av",
    "x": 1098.1,
    "y": 1590.1,
    "length": 17.0,
    "angle": -45.0,
    "labelX": 1092.1,
    "labelY": 1596.1,
    "labelPos": "left",
    "lines": [
      "2",
      "5"
    ]
  },
  {
    "id": "cx-80",
    "name": "Beverly Rd",
    "x": 1115.8,
    "y": 1607.8,
    "length": 17.0,
    "angle": -45.0,
    "labelX": 1109.8,
    "labelY": 1613.8,
    "labelPos": "left",
    "lines": [
      "2",
      "5"
    ]
  },
  {
    "id": "cx-81",
    "name": "Newkirk Av-Little Haiti",
    "x": 1135.9,
    "y": 1627.9,
    "length": 17.0,
    "angle": -45.0,
    "labelX": 1129.9,
    "labelY": 1633.9,
    "labelPos": "left",
    "lines": [
      "2",
      "5"
    ]
  },
  {
    "id": "cx-82",
    "name": "Flatbush Av-Brooklyn College",
    "x": 1155.5,
    "y": 1647.5,
    "length": 18.4,
    "angle": -67.6,
    "labelX": 1152.0,
    "labelY": 1656.0,
    "labelPos": "left",
    "lines": [
      "2",
      "5"
    ]
  },
  {
    "id": "cx-83",
    "name": "Nostrand Av",
    "x": 1039.5,
    "y": 1504.5,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1039.5,
    "labelY": 1504.5,
    "labelPos": "right",
    "lines": [
      "3"
    ]
  },
  {
    "id": "cx-84",
    "name": "Kingston Av",
    "x": 1060.7,
    "y": 1483.3,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1060.7,
    "labelY": 1483.3,
    "labelPos": "right",
    "lines": [
      "3"
    ]
  },
  {
    "id": "cx-85",
    "name": "Crown Hts-Utica Av",
    "x": 1077.0,
    "y": 1457.0,
    "length": 14.1,
    "angle": -135.0,
    "labelX": 1082.0,
    "labelY": 1462.0,
    "labelPos": "right",
    "lines": [
      "3",
      "4"
    ]
  },
  {
    "id": "cx-86",
    "name": "Sutter Av-Rutland Rd",
    "x": 1115.4,
    "y": 1428.6,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1115.4,
    "labelY": 1428.6,
    "labelPos": "right",
    "lines": [
      "3"
    ]
  },
  {
    "id": "cx-87",
    "name": "Saratoga Av",
    "x": 1148.9,
    "y": 1395.1,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1148.9,
    "labelY": 1395.1,
    "labelPos": "right",
    "lines": [
      "3"
    ]
  },
  {
    "id": "cx-88",
    "name": "Rockaway Av",
    "x": 1182.3,
    "y": 1361.7,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1182.3,
    "labelY": 1361.7,
    "labelPos": "right",
    "lines": [
      "3"
    ]
  },
  {
    "id": "cx-89",
    "name": "Junius St",
    "x": 1224.5,
    "y": 1319.5,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1224.5,
    "labelY": 1319.5,
    "labelPos": "right",
    "lines": [
      "3"
    ]
  },
  {
    "id": "cx-90",
    "name": "Pennsylvania Av",
    "x": 1249.1,
    "y": 1294.9,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1249.1,
    "labelY": 1294.9,
    "labelPos": "right",
    "lines": [
      "3"
    ]
  },
  {
    "id": "cx-91",
    "name": "Van Siclen Av",
    "x": 1301.8,
    "y": 1242.2,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1301.8,
    "labelY": 1242.2,
    "labelPos": "right",
    "lines": [
      "3"
    ]
  },
  {
    "id": "cx-92",
    "name": "New Lots Av",
    "x": 1316.0,
    "y": 1228.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1316.0,
    "labelY": 1228.0,
    "labelPos": "right",
    "lines": [
      "3"
    ]
  },
  {
    "id": "cx-93",
    "name": "Woodlawn",
    "x": 404.0,
    "y": 185.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 404.0,
    "labelY": 185.0,
    "labelPos": "left",
    "lines": [
      "4"
    ]
  },
  {
    "id": "cx-94",
    "name": "Mosholu Pkwy",
    "x": 404.0,
    "y": 210.6,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 404.0,
    "labelY": 210.6,
    "labelPos": "left",
    "lines": [
      "4"
    ]
  },
  {
    "id": "cx-95",
    "name": "Bedford Pk Blvd-Lehman",
    "x": 404.0,
    "y": 236.3,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 404.0,
    "labelY": 236.3,
    "labelPos": "left",
    "lines": [
      "4"
    ]
  },
  {
    "id": "cx-96",
    "name": "Kingsbridge Rd",
    "x": 404.0,
    "y": 277.8,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 404.0,
    "labelY": 277.8,
    "labelPos": "left",
    "lines": [
      "4"
    ]
  },
  {
    "id": "cx-97",
    "name": "Fordham Rd",
    "x": 404.0,
    "y": 298.3,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 404.0,
    "labelY": 298.3,
    "labelPos": "left",
    "lines": [
      "4"
    ]
  },
  {
    "id": "cx-98",
    "name": "183 St",
    "x": 404.0,
    "y": 318.6,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 404.0,
    "labelY": 318.6,
    "labelPos": "left",
    "lines": [
      "4"
    ]
  },
  {
    "id": "cx-99",
    "name": "Burnside Av",
    "x": 404.0,
    "y": 338.2,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 404.0,
    "labelY": 338.2,
    "labelPos": "left",
    "lines": [
      "4"
    ]
  },
  {
    "id": "cx-100",
    "name": "176 St",
    "x": 404.0,
    "y": 355.5,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 404.0,
    "labelY": 355.5,
    "labelPos": "left",
    "lines": [
      "4"
    ]
  },
  {
    "id": "cx-101",
    "name": "Mt Eden Av",
    "x": 404.0,
    "y": 377.7,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 404.0,
    "labelY": 377.7,
    "labelPos": "left",
    "lines": [
      "4"
    ]
  },
  {
    "id": "cx-102",
    "name": "170 St",
    "x": 404.0,
    "y": 398.1,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 404.0,
    "labelY": 398.1,
    "labelPos": "left",
    "lines": [
      "4"
    ]
  },
  {
    "id": "cx-103",
    "name": "167 St",
    "x": 404.0,
    "y": 441.3,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 404.0,
    "labelY": 441.3,
    "labelPos": "left",
    "lines": [
      "4"
    ]
  },
  {
    "id": "cx-104",
    "name": "161 St-Yankee Stadium",
    "x": 397.2,
    "y": 465.4,
    "length": 13.9,
    "angle": -168.0,
    "labelX": 390.4,
    "labelY": 464.0,
    "labelPos": "top",
    "lines": [
      "4",
      "B",
      "D"
    ]
  },
  {
    "id": "cx-106",
    "name": "138 St-Grand Concourse",
    "x": 457.1,
    "y": 542.4,
    "length": 11.3,
    "angle": -1.5,
    "labelX": 451.5,
    "labelY": 542.5,
    "labelPos": "left",
    "lines": [
      "4",
      "5"
    ]
  },
  {
    "id": "cx-107",
    "name": "Eastchester-Dyre Av",
    "x": 694.0,
    "y": 180.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 694.0,
    "labelY": 180.0,
    "labelPos": "right",
    "lines": [
      "5"
    ]
  },
  {
    "id": "cx-108",
    "name": "Baychester Av",
    "x": 694.0,
    "y": 217.9,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 694.0,
    "labelY": 217.9,
    "labelPos": "right",
    "lines": [
      "5"
    ]
  },
  {
    "id": "cx-109",
    "name": "Gun Hill Rd",
    "x": 694.0,
    "y": 258.2,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 694.0,
    "labelY": 258.2,
    "labelPos": "right",
    "lines": [
      "5"
    ]
  },
  {
    "id": "cx-110",
    "name": "Pelham Pkwy",
    "x": 680.7,
    "y": 295.3,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 680.7,
    "labelY": 295.3,
    "labelPos": "right",
    "lines": [
      "5"
    ]
  },
  {
    "id": "cx-111",
    "name": "Morris Park",
    "x": 648.7,
    "y": 327.3,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 648.7,
    "labelY": 327.3,
    "labelPos": "right",
    "lines": [
      "5"
    ]
  },
  {
    "id": "cx-132",
    "name": "Pelham Bay Park",
    "x": 898.0,
    "y": 232.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 898.0,
    "labelY": 232.0,
    "labelPos": "right",
    "lines": [
      "6"
    ]
  },
  {
    "id": "cx-133",
    "name": "Buhre Av",
    "x": 859.8,
    "y": 270.2,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 859.8,
    "labelY": 270.2,
    "labelPos": "right",
    "lines": [
      "6"
    ]
  },
  {
    "id": "cx-134",
    "name": "Middletown Rd",
    "x": 847.1,
    "y": 282.9,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 847.1,
    "labelY": 282.9,
    "labelPos": "right",
    "lines": [
      "6"
    ]
  },
  {
    "id": "cx-135",
    "name": "Westchester Sq-E Tremont",
    "x": 822.7,
    "y": 307.3,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 822.7,
    "labelY": 307.3,
    "labelPos": "right",
    "lines": [
      "6"
    ]
  },
  {
    "id": "cx-136",
    "name": "Zerega Av",
    "x": 797.6,
    "y": 332.4,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 797.6,
    "labelY": 332.4,
    "labelPos": "right",
    "lines": [
      "6"
    ]
  },
  {
    "id": "cx-137",
    "name": "Castle Hill Av",
    "x": 772.5,
    "y": 357.5,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 772.5,
    "labelY": 357.5,
    "labelPos": "right",
    "lines": [
      "6"
    ]
  },
  {
    "id": "cx-138",
    "name": "Parkchester",
    "x": 747.3,
    "y": 382.7,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 747.3,
    "labelY": 382.7,
    "labelPos": "right",
    "lines": [
      "6"
    ]
  },
  {
    "id": "cx-139",
    "name": "St Lawrence Av",
    "x": 722.2,
    "y": 407.8,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 722.2,
    "labelY": 407.8,
    "labelPos": "right",
    "lines": [
      "6"
    ]
  },
  {
    "id": "cx-140",
    "name": "Morrison Av-Soundview",
    "x": 709.0,
    "y": 438.4,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 709.0,
    "labelY": 438.4,
    "labelPos": "right",
    "lines": [
      "6"
    ]
  },
  {
    "id": "cx-141",
    "name": "Elder Av",
    "x": 709.0,
    "y": 473.9,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 709.0,
    "labelY": 473.9,
    "labelPos": "right",
    "lines": [
      "6"
    ]
  },
  {
    "id": "cx-142",
    "name": "Whitlock Av",
    "x": 709.0,
    "y": 509.4,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 709.0,
    "labelY": 509.4,
    "labelPos": "right",
    "lines": [
      "6"
    ]
  },
  {
    "id": "cx-143",
    "name": "Hunts Point Av",
    "x": 701.3,
    "y": 541.8,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 701.3,
    "labelY": 541.8,
    "labelPos": "top",
    "lines": [
      "6"
    ]
  },
  {
    "id": "cx-144",
    "name": "Longwood Av",
    "x": 666.0,
    "y": 543.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 666.0,
    "labelY": 543.0,
    "labelPos": "top",
    "lines": [
      "6"
    ]
  },
  {
    "id": "cx-145",
    "name": "E 149 St",
    "x": 630.5,
    "y": 543.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 630.5,
    "labelY": 543.0,
    "labelPos": "top",
    "lines": [
      "6"
    ]
  },
  {
    "id": "cx-146",
    "name": "E 143 St-St Mary's St",
    "x": 595.0,
    "y": 543.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 595.0,
    "labelY": 543.0,
    "labelPos": "top",
    "lines": [
      "6"
    ]
  },
  {
    "id": "cx-147",
    "name": "Cypress Av",
    "x": 559.5,
    "y": 543.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 559.5,
    "labelY": 543.0,
    "labelPos": "top",
    "lines": [
      "6"
    ]
  },
  {
    "id": "cx-148",
    "name": "Brook Av",
    "x": 524.0,
    "y": 543.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 524.0,
    "labelY": 543.0,
    "labelPos": "top",
    "lines": [
      "6"
    ]
  },
  {
    "id": "cx-149",
    "name": "3 Av-138 St",
    "x": 488.4,
    "y": 543.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 488.4,
    "labelY": 543.0,
    "labelPos": "top",
    "lines": [
      "6"
    ]
  },
  {
    "id": "cx-150",
    "name": "125 St",
    "x": 457.0,
    "y": 602.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 457.0,
    "labelY": 602.0,
    "labelPos": "right",
    "lines": [
      "4",
      "5",
      "6"
    ]
  },
  {
    "id": "cx-151",
    "name": "116 St",
    "x": 457.0,
    "y": 621.6,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 457.0,
    "labelY": 621.6,
    "labelPos": "right",
    "lines": [
      "6"
    ]
  },
  {
    "id": "cx-152",
    "name": "110 St",
    "x": 457.0,
    "y": 641.2,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 457.0,
    "labelY": 641.2,
    "labelPos": "right",
    "lines": [
      "6"
    ]
  },
  {
    "id": "cx-153",
    "name": "103 St",
    "x": 457.0,
    "y": 660.8,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 457.0,
    "labelY": 660.8,
    "labelPos": "right",
    "lines": [
      "6"
    ]
  },
  {
    "id": "cx-154",
    "name": "96 St",
    "x": 457.0,
    "y": 680.4,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 457.0,
    "labelY": 680.4,
    "labelPos": "right",
    "lines": [
      "6"
    ]
  },
  {
    "id": "cx-155",
    "name": "86 St",
    "x": 457.0,
    "y": 700.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 457.0,
    "labelY": 700.0,
    "labelPos": "right",
    "lines": [
      "4",
      "5",
      "6"
    ]
  },
  {
    "id": "cx-156",
    "name": "77 St",
    "x": 457.0,
    "y": 728.7,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 457.0,
    "labelY": 728.7,
    "labelPos": "right",
    "lines": [
      "6"
    ]
  },
  {
    "id": "cx-157",
    "name": "68 St-Hunter College",
    "x": 457.0,
    "y": 757.3,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 457.0,
    "labelY": 757.3,
    "labelPos": "right",
    "lines": [
      "6"
    ]
  },
  {
    "id": "cx-158",
    "name": "59 St",
    "x": 457.0,
    "y": 786.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 457.0,
    "labelY": 786.0,
    "labelPos": "right",
    "lines": [
      "4",
      "5",
      "6"
    ]
  },
  {
    "id": "cx-159",
    "name": "51 St",
    "x": 457.0,
    "y": 840.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 457.0,
    "labelY": 840.0,
    "labelPos": "right",
    "lines": [
      "6"
    ]
  },
  {
    "id": "cx-160",
    "name": "Grand Central-42 St",
    "x": 457.0,
    "y": 885.5,
    "length": 17.0,
    "angle": -90.0,
    "labelX": 457.0,
    "labelY": 894.0,
    "labelPos": "right",
    "lines": [
      "4",
      "5",
      "6",
      "7",
      "S"
    ]
  },
  {
    "id": "cx-161",
    "name": "33 St",
    "x": 457.0,
    "y": 963.3,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 457.0,
    "labelY": 963.3,
    "labelPos": "right",
    "lines": [
      "6"
    ]
  },
  {
    "id": "cx-162",
    "name": "28 St",
    "x": 457.0,
    "y": 987.4,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 457.0,
    "labelY": 987.4,
    "labelPos": "right",
    "lines": [
      "6"
    ]
  },
  {
    "id": "cx-163",
    "name": "23 St-Baruch College",
    "x": 457.0,
    "y": 1016.2,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 457.0,
    "labelY": 1016.2,
    "labelPos": "right",
    "lines": [
      "6"
    ]
  },
  {
    "id": "cx-164",
    "name": "14 St-Union Sq",
    "x": 435.5,
    "y": 1057.0,
    "length": 43.0,
    "angle": 180.0,
    "labelX": 457.0,
    "labelY": 1057.0,
    "labelPos": "right",
    "lines": [
      "4",
      "5",
      "6",
      "N",
      "Q",
      "R",
      "W",
      "L"
    ]
  },
  {
    "id": "cx-165",
    "name": "Astor Pl",
    "x": 457.0,
    "y": 1078.6,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 457.0,
    "labelY": 1078.6,
    "labelPos": "right",
    "lines": [
      "6"
    ]
  },
  {
    "id": "cx-166",
    "name": "Bleecker St",
    "x": 457.0,
    "y": 1135.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 457.0,
    "labelY": 1135.0,
    "labelPos": "right",
    "lines": [
      "6"
    ]
  },
  {
    "id": "cx-167",
    "name": "Spring St",
    "x": 457.0,
    "y": 1160.7,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 457.0,
    "labelY": 1160.7,
    "labelPos": "right",
    "lines": [
      "6"
    ]
  },
  {
    "id": "cx-168",
    "name": "Canal St",
    "x": 457.0,
    "y": 1198.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 457.0,
    "labelY": 1198.0,
    "labelPos": "right",
    "lines": [
      "6"
    ]
  },
  {
    "id": "cx-169",
    "name": "Brooklyn Bridge-City Hall",
    "x": 457.0,
    "y": 1255.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 457.0,
    "labelY": 1255.0,
    "labelPos": "right",
    "lines": [
      "4",
      "5",
      "6"
    ]
  },
  {
    "id": "cx-171",
    "name": "Wall St",
    "x": 457.0,
    "y": 1381.7,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 457.0,
    "labelY": 1381.7,
    "labelPos": "right",
    "lines": [
      "4",
      "5"
    ]
  },
  {
    "id": "cx-172",
    "name": "Bowling Green",
    "x": 528.2,
    "y": 1449.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 528.2,
    "labelY": 1449.0,
    "labelPos": "top",
    "lines": [
      "4",
      "5"
    ]
  },
  {
    "id": "cx-184",
    "name": "Flushing-Main St",
    "x": 1092.0,
    "y": 538.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1092.0,
    "labelY": 538.0,
    "labelPos": "right",
    "lines": [
      "7"
    ]
  },
  {
    "id": "cx-185",
    "name": "Mets-Willets Point",
    "x": 1067.1,
    "y": 562.9,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1067.1,
    "labelY": 562.9,
    "labelPos": "right",
    "lines": [
      "7"
    ]
  },
  {
    "id": "cx-186",
    "name": "111 St",
    "x": 1029.3,
    "y": 600.7,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1029.3,
    "labelY": 600.7,
    "labelPos": "right",
    "lines": [
      "7"
    ]
  },
  {
    "id": "cx-187",
    "name": "103 St-Corona Plaza",
    "x": 1000.2,
    "y": 629.8,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1000.2,
    "labelY": 629.8,
    "labelPos": "right",
    "lines": [
      "7"
    ]
  },
  {
    "id": "cx-188",
    "name": "Junction Blvd",
    "x": 987.5,
    "y": 642.5,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 987.5,
    "labelY": 642.5,
    "labelPos": "right",
    "lines": [
      "7"
    ]
  },
  {
    "id": "cx-189",
    "name": "90 St-Elmhurst Av",
    "x": 961.4,
    "y": 668.6,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 961.4,
    "labelY": 668.6,
    "labelPos": "right",
    "lines": [
      "7"
    ]
  },
  {
    "id": "cx-190",
    "name": "82 St-Jackson Hts",
    "x": 942.9,
    "y": 687.1,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 942.9,
    "labelY": 687.1,
    "labelPos": "right",
    "lines": [
      "7"
    ]
  },
  {
    "id": "cx-191",
    "name": "74 St-Broadway",
    "x": 918.0,
    "y": 712.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 918.0,
    "labelY": 712.0,
    "labelPos": "right",
    "lines": [
      "7"
    ]
  },
  {
    "id": "cx-192",
    "name": "69 St",
    "x": 887.5,
    "y": 742.5,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 887.5,
    "labelY": 742.5,
    "labelPos": "right",
    "lines": [
      "7"
    ]
  },
  {
    "id": "cx-193",
    "name": "61 St-Woodside",
    "x": 870.4,
    "y": 759.6,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 870.4,
    "labelY": 759.6,
    "labelPos": "right",
    "lines": [
      "7"
    ]
  },
  {
    "id": "cx-194",
    "name": "52 St",
    "x": 848.5,
    "y": 781.5,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 848.5,
    "labelY": 781.5,
    "labelPos": "right",
    "lines": [
      "7"
    ]
  },
  {
    "id": "cx-195",
    "name": "46 St-Bliss St",
    "x": 803.6,
    "y": 805.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 803.6,
    "labelY": 805.0,
    "labelPos": "top",
    "lines": [
      "7"
    ]
  },
  {
    "id": "cx-196",
    "name": "40 St-Lowery St",
    "x": 764.8,
    "y": 805.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 764.8,
    "labelY": 805.0,
    "labelPos": "top",
    "lines": [
      "7"
    ]
  },
  {
    "id": "cx-197",
    "name": "33 St-Rawson St",
    "x": 738.9,
    "y": 806.7,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 738.9,
    "labelY": 806.7,
    "labelPos": "top",
    "lines": [
      "7"
    ]
  },
  {
    "id": "cx-198",
    "name": "Queensboro Plaza",
    "x": 712.2,
    "y": 798.9,
    "length": 66.2,
    "angle": -91.4,
    "labelX": 713.0,
    "labelY": 832.0,
    "labelPos": "right",
    "lines": [
      "7",
      "N",
      "W"
    ]
  },
  {
    "id": "cx-199",
    "name": "Court Sq",
    "x": 653.0,
    "y": 871.5,
    "length": 32.6,
    "angle": -107.9,
    "labelX": 658.0,
    "labelY": 887.0,
    "labelPos": "right",
    "lines": [
      "7",
      "G"
    ]
  },
  {
    "id": "cx-200",
    "name": "Hunters Point Av",
    "x": 592.6,
    "y": 894.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 592.6,
    "labelY": 894.0,
    "labelPos": "top",
    "lines": [
      "7"
    ]
  },
  {
    "id": "cx-201",
    "name": "Vernon Blvd-Jackson Av",
    "x": 524.8,
    "y": 894.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 524.8,
    "labelY": 894.0,
    "labelPos": "top",
    "lines": [
      "7"
    ]
  },
  {
    "id": "cx-202",
    "name": "5 Av",
    "x": 351.0,
    "y": 894.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 351.0,
    "labelY": 894.0,
    "labelPos": "top",
    "lines": [
      "7"
    ]
  },
  {
    "id": "cx-204",
    "name": "34 St-Hudson Yards",
    "x": 114.0,
    "y": 1002.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 114.0,
    "labelY": 1002.0,
    "labelPos": "right",
    "lines": [
      "7"
    ]
  },
  {
    "id": "cx-205",
    "name": "Inwood-207 St",
    "x": 97.0,
    "y": 310.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 97.0,
    "labelY": 310.0,
    "labelPos": "left",
    "lines": [
      "A"
    ]
  },
  {
    "id": "cx-206",
    "name": "Dyckman St",
    "x": 97.0,
    "y": 367.1,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 97.0,
    "labelY": 367.1,
    "labelPos": "left",
    "lines": [
      "A"
    ]
  },
  {
    "id": "cx-207",
    "name": "190 St",
    "x": 97.0,
    "y": 386.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 97.0,
    "labelY": 386.0,
    "labelPos": "left",
    "lines": [
      "A"
    ]
  },
  {
    "id": "cx-208",
    "name": "181 St",
    "x": 120.7,
    "y": 445.7,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 120.7,
    "labelY": 445.7,
    "labelPos": "left",
    "lines": [
      "A"
    ]
  },
  {
    "id": "cx-209",
    "name": "175 St",
    "x": 154.8,
    "y": 479.8,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 154.8,
    "labelY": 479.8,
    "labelPos": "left",
    "lines": [
      "A"
    ]
  },
  {
    "id": "cx-211",
    "name": "163 St-Amsterdam Av",
    "x": 189.0,
    "y": 524.3,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 189.0,
    "labelY": 524.3,
    "labelPos": "left",
    "lines": [
      "C"
    ]
  },
  {
    "id": "cx-212",
    "name": "155 St",
    "x": 189.0,
    "y": 534.7,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 189.0,
    "labelY": 534.7,
    "labelPos": "left",
    "lines": [
      "C"
    ]
  },
  {
    "id": "cx-213",
    "name": "145 St",
    "x": 197.5,
    "y": 545.0,
    "length": 17.0,
    "angle": 0.0,
    "labelX": 189.0,
    "labelY": 545.0,
    "labelPos": "left",
    "lines": [
      "A",
      "C",
      "B",
      "D"
    ]
  },
  {
    "id": "cx-214",
    "name": "135 St",
    "x": 197.5,
    "y": 564.6,
    "length": 17.0,
    "angle": 0.0,
    "labelX": 189.0,
    "labelY": 564.6,
    "labelPos": "left",
    "lines": [
      "C",
      "B"
    ]
  },
  {
    "id": "cx-215",
    "name": "125 St",
    "x": 197.5,
    "y": 602.0,
    "length": 17.0,
    "angle": 0.0,
    "labelX": 189.0,
    "labelY": 602.0,
    "labelPos": "left",
    "lines": [
      "A",
      "C",
      "B",
      "D"
    ]
  },
  {
    "id": "cx-216",
    "name": "116 St",
    "x": 197.5,
    "y": 617.2,
    "length": 17.0,
    "angle": 0.0,
    "labelX": 189.0,
    "labelY": 617.2,
    "labelPos": "left",
    "lines": [
      "C",
      "B"
    ]
  },
  {
    "id": "cx-217",
    "name": "Cathedral Pkwy (110 St)",
    "x": 197.5,
    "y": 637.8,
    "length": 17.0,
    "angle": 0.0,
    "labelX": 189.0,
    "labelY": 637.8,
    "labelPos": "left",
    "lines": [
      "C",
      "B"
    ]
  },
  {
    "id": "cx-218",
    "name": "103 St",
    "x": 197.5,
    "y": 669.6,
    "length": 17.0,
    "angle": 0.0,
    "labelX": 189.0,
    "labelY": 669.6,
    "labelPos": "left",
    "lines": [
      "C",
      "B"
    ]
  },
  {
    "id": "cx-219",
    "name": "96 St",
    "x": 197.5,
    "y": 698.6,
    "length": 17.0,
    "angle": 0.0,
    "labelX": 189.0,
    "labelY": 698.6,
    "labelPos": "left",
    "lines": [
      "C",
      "B"
    ]
  },
  {
    "id": "cx-220",
    "name": "86 St",
    "x": 197.5,
    "y": 730.8,
    "length": 17.0,
    "angle": 0.0,
    "labelX": 189.0,
    "labelY": 730.8,
    "labelPos": "left",
    "lines": [
      "C",
      "B"
    ]
  },
  {
    "id": "cx-221",
    "name": "81 St-Museum of Natural History",
    "x": 197.5,
    "y": 765.0,
    "length": 17.0,
    "angle": 0.0,
    "labelX": 189.0,
    "labelY": 765.0,
    "labelPos": "left",
    "lines": [
      "C",
      "B"
    ]
  },
  {
    "id": "cx-222",
    "name": "72 St",
    "x": 197.8,
    "y": 788.9,
    "length": 16.5,
    "angle": -1.4,
    "labelX": 189.5,
    "labelY": 789.1,
    "labelPos": "left",
    "lines": [
      "C",
      "B"
    ]
  },
  {
    "id": "cx-224",
    "name": "50 St",
    "x": 192.0,
    "y": 840.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 192.0,
    "labelY": 840.0,
    "labelPos": "left",
    "lines": [
      "C",
      "E"
    ]
  },
  {
    "id": "cx-225",
    "name": "Jamaica Center-Parsons/Archer",
    "x": 1412.5,
    "y": 763.5,
    "length": 18.4,
    "angle": 22.4,
    "labelX": 1421.0,
    "labelY": 767.0,
    "labelPos": "right",
    "lines": [
      "E",
      "J",
      "Z"
    ]
  },
  {
    "id": "cx-226",
    "name": "Sutphin Blvd-Archer Av-JFK",
    "x": 1382.0,
    "y": 794.0,
    "length": 17.0,
    "angle": 45.0,
    "labelX": 1388.0,
    "labelY": 800.0,
    "labelPos": "right",
    "lines": [
      "E",
      "J",
      "Z"
    ]
  },
  {
    "id": "cx-227",
    "name": "Jamaica-Van Wyck",
    "x": 1294.5,
    "y": 768.5,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1294.5,
    "labelY": 768.5,
    "labelPos": "right",
    "lines": [
      "E"
    ]
  },
  {
    "id": "cx-228",
    "name": "Briarwood",
    "x": 1214.9,
    "y": 724.5,
    "length": 17.0,
    "angle": -90.0,
    "labelX": 1214.9,
    "labelY": 733.0,
    "labelPos": "bottom",
    "lines": [
      "E",
      "F"
    ]
  },
  {
    "id": "cx-229",
    "name": "Kew Gardens-Union Tpke",
    "x": 1152.0,
    "y": 724.5,
    "length": 17.0,
    "angle": -90.0,
    "labelX": 1152.0,
    "labelY": 733.0,
    "labelPos": "bottom",
    "lines": [
      "E",
      "F"
    ]
  },
  {
    "id": "cx-230",
    "name": "75 Av",
    "x": 1126.2,
    "y": 724.5,
    "length": 30.0,
    "angle": -34.5,
    "labelX": 1113.8,
    "labelY": 733.0,
    "labelPos": "bottom",
    "lines": [
      "E",
      "F"
    ]
  },
  {
    "id": "cx-231",
    "name": "Forest Hills-71 Av",
    "x": 1055.8,
    "y": 716.0,
    "length": 142.6,
    "angle": -13.8,
    "labelX": 986.5,
    "labelY": 733.0,
    "labelPos": "bottom",
    "lines": [
      "E",
      "F",
      "M",
      "R"
    ]
  },
  {
    "id": "cx-232",
    "name": "Jackson Hts-Roosevelt Av",
    "x": 905.3,
    "y": 716.0,
    "length": 34.0,
    "angle": -90.0,
    "labelX": 905.3,
    "labelY": 733.0,
    "labelPos": "bottom",
    "lines": [
      "E",
      "F",
      "M",
      "R"
    ]
  },
  {
    "id": "cx-233",
    "name": "Queens Plaza",
    "x": 757.5,
    "y": 801.9,
    "length": 50.4,
    "angle": -131.4,
    "labelX": 774.2,
    "labelY": 820.8,
    "labelPos": "right",
    "lines": [
      "E",
      "M",
      "R"
    ]
  },
  {
    "id": "cx-234",
    "name": "Court Sq-23 St",
    "x": 657.6,
    "y": 831.5,
    "length": 17.0,
    "angle": -90.0,
    "labelX": 657.6,
    "labelY": 840.0,
    "labelPos": "bottom",
    "lines": [
      "E",
      "M"
    ]
  },
  {
    "id": "cx-235",
    "name": "Lexington Av/53 St",
    "x": 512.3,
    "y": 831.5,
    "length": 17.0,
    "angle": -90.0,
    "labelX": 512.3,
    "labelY": 840.0,
    "labelPos": "bottom",
    "lines": [
      "E",
      "M"
    ]
  },
  {
    "id": "cx-236",
    "name": "5 Av/53 St",
    "x": 417.1,
    "y": 831.5,
    "length": 17.0,
    "angle": -90.0,
    "labelX": 417.1,
    "labelY": 840.0,
    "labelPos": "bottom",
    "lines": [
      "E",
      "M"
    ]
  },
  {
    "id": "cx-237",
    "name": "7 Av",
    "x": 282.3,
    "y": 831.5,
    "length": 17.0,
    "angle": -90.0,
    "labelX": 282.3,
    "labelY": 840.0,
    "labelPos": "bottom",
    "lines": [
      "E",
      "B",
      "D"
    ]
  },
  {
    "id": "cx-238",
    "name": "42 St-Port Authority",
    "x": 192.0,
    "y": 894.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 192.0,
    "labelY": 894.0,
    "labelPos": "left",
    "lines": [
      "A",
      "C",
      "E"
    ]
  },
  {
    "id": "cx-239",
    "name": "34 St-Penn Station",
    "x": 192.0,
    "y": 955.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 192.0,
    "labelY": 955.0,
    "labelPos": "left",
    "lines": [
      "A",
      "C",
      "E"
    ]
  },
  {
    "id": "cx-240",
    "name": "23 St",
    "x": 192.0,
    "y": 1024.5,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 192.0,
    "labelY": 1024.5,
    "labelPos": "left",
    "lines": [
      "C",
      "E"
    ]
  },
  {
    "id": "cx-241",
    "name": "14 St",
    "x": 192.0,
    "y": 1057.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 192.0,
    "labelY": 1057.0,
    "labelPos": "left",
    "lines": [
      "A",
      "C",
      "E"
    ]
  },
  {
    "id": "cx-242",
    "name": "W 4 St-Wash Sq",
    "x": 298.0,
    "y": 1105.0,
    "length": 106.0,
    "angle": 0.0,
    "labelX": 245.0,
    "labelY": 1105.0,
    "labelPos": "top",
    "lines": [
      "A",
      "C",
      "E",
      "B",
      "D",
      "F",
      "M"
    ]
  },
  {
    "id": "cx-243",
    "name": "Spring St",
    "x": 320.0,
    "y": 1160.7,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 320.0,
    "labelY": 1160.7,
    "labelPos": "left",
    "lines": [
      "C",
      "E"
    ]
  },
  {
    "id": "cx-244",
    "name": "Canal St",
    "x": 320.0,
    "y": 1205.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 320.0,
    "labelY": 1205.0,
    "labelPos": "left",
    "lines": [
      "A",
      "C",
      "E"
    ]
  },
  {
    "id": "cx-245",
    "name": "Chambers St",
    "x": 320.0,
    "y": 1318.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 320.0,
    "labelY": 1318.0,
    "labelPos": "left",
    "lines": [
      "A",
      "C",
      "E"
    ]
  },
  {
    "id": "cx-246",
    "name": "World Trade Center",
    "x": 320.0,
    "y": 1332.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 320.0,
    "labelY": 1332.0,
    "labelPos": "left",
    "lines": [
      "E"
    ]
  },
  {
    "id": "cx-248",
    "name": "High St",
    "x": 635.6,
    "y": 1343.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 635.6,
    "labelY": 1343.0,
    "labelPos": "bottom",
    "lines": [
      "A",
      "C"
    ]
  },
  {
    "id": "cx-249",
    "name": "Jay St-MetroTech",
    "x": 665.5,
    "y": 1413.0,
    "length": 15.0,
    "angle": 0.0,
    "labelX": 673.0,
    "labelY": 1413.0,
    "labelPos": "left",
    "lines": [
      "A",
      "C",
      "R",
      "F"
    ]
  },
  {
    "id": "cx-250",
    "name": "Hoyt-Schermerhorn",
    "x": 725.5,
    "y": 1503.0,
    "length": 135.1,
    "angle": -1.7,
    "labelX": 793.0,
    "labelY": 1501.0,
    "labelPos": "top",
    "lines": [
      "A",
      "C",
      "G"
    ]
  },
  {
    "id": "cx-251",
    "name": "Lafayette Av",
    "x": 755.7,
    "y": 1484.3,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 755.7,
    "labelY": 1484.3,
    "labelPos": "right",
    "lines": [
      "C"
    ]
  },
  {
    "id": "cx-252",
    "name": "Clinton-Washington Avs",
    "x": 927.8,
    "y": 1411.2,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 927.8,
    "labelY": 1411.2,
    "labelPos": "right",
    "lines": [
      "C"
    ]
  },
  {
    "id": "cx-253",
    "name": "Franklin Av",
    "x": 953.0,
    "y": 1386.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 953.0,
    "labelY": 1386.0,
    "labelPos": "right",
    "lines": [
      "C",
      "S"
    ]
  },
  {
    "id": "cx-254",
    "name": "Nostrand Av",
    "x": 979.5,
    "y": 1359.5,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 979.5,
    "labelY": 1359.5,
    "labelPos": "right",
    "lines": [
      "A",
      "C"
    ]
  },
  {
    "id": "cx-255",
    "name": "Kingston-Throop Avs",
    "x": 1005.0,
    "y": 1334.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1005.0,
    "labelY": 1334.0,
    "labelPos": "right",
    "lines": [
      "C"
    ]
  },
  {
    "id": "cx-256",
    "name": "Utica Av",
    "x": 1038.2,
    "y": 1300.8,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1038.2,
    "labelY": 1300.8,
    "labelPos": "right",
    "lines": [
      "A",
      "C"
    ]
  },
  {
    "id": "cx-257",
    "name": "Ralph Av",
    "x": 1064.3,
    "y": 1274.7,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1064.3,
    "labelY": 1274.7,
    "labelPos": "right",
    "lines": [
      "C"
    ]
  },
  {
    "id": "cx-258",
    "name": "Rockaway Av",
    "x": 1085.6,
    "y": 1253.4,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1085.6,
    "labelY": 1253.4,
    "labelPos": "right",
    "lines": [
      "C"
    ]
  },
  {
    "id": "cx-259",
    "name": "Broadway Junction",
    "x": 1101.8,
    "y": 1199.2,
    "length": 59.2,
    "angle": -110.3,
    "labelX": 1145.0,
    "labelY": 1190.0,
    "labelPos": "right",
    "lines": [
      "A",
      "C",
      "J",
      "Z",
      "L"
    ]
  },
  {
    "id": "cx-260",
    "name": "Liberty Av",
    "x": 1134.0,
    "y": 1205.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1134.0,
    "labelY": 1205.0,
    "labelPos": "right",
    "lines": [
      "C"
    ]
  },
  {
    "id": "cx-261",
    "name": "Van Siclen Av",
    "x": 1156.0,
    "y": 1183.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1156.0,
    "labelY": 1183.0,
    "labelPos": "right",
    "lines": [
      "C"
    ]
  },
  {
    "id": "cx-262",
    "name": "Shepherd Av",
    "x": 1178.0,
    "y": 1161.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1178.0,
    "labelY": 1161.0,
    "labelPos": "right",
    "lines": [
      "C"
    ]
  },
  {
    "id": "cx-263",
    "name": "Euclid Av",
    "x": 1200.0,
    "y": 1139.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1200.0,
    "labelY": 1139.0,
    "labelPos": "right",
    "lines": [
      "A",
      "C"
    ]
  },
  {
    "id": "cx-264",
    "name": "Grant Av",
    "x": 1221.2,
    "y": 1117.8,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1221.2,
    "labelY": 1117.8,
    "labelPos": "left",
    "lines": [
      "A"
    ]
  },
  {
    "id": "cx-265",
    "name": "80 St",
    "x": 1242.5,
    "y": 1096.5,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1242.5,
    "labelY": 1096.5,
    "labelPos": "left",
    "lines": [
      "A"
    ]
  },
  {
    "id": "cx-266",
    "name": "88 St",
    "x": 1263.8,
    "y": 1075.2,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1263.8,
    "labelY": 1075.2,
    "labelPos": "left",
    "lines": [
      "A"
    ]
  },
  {
    "id": "cx-267",
    "name": "Rockaway Blvd",
    "x": 1285.0,
    "y": 1054.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1285.0,
    "labelY": 1054.0,
    "labelPos": "left",
    "lines": [
      "A"
    ]
  },
  {
    "id": "cx-268",
    "name": "104 St",
    "x": 1319.3,
    "y": 1019.7,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1319.3,
    "labelY": 1019.7,
    "labelPos": "left",
    "lines": [
      "A"
    ]
  },
  {
    "id": "cx-269",
    "name": "111 St",
    "x": 1353.7,
    "y": 985.3,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1353.7,
    "labelY": 985.3,
    "labelPos": "left",
    "lines": [
      "A"
    ]
  },
  {
    "id": "cx-270",
    "name": "Ozone Park-Lefferts Blvd",
    "x": 1388.0,
    "y": 951.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1388.0,
    "labelY": 951.0,
    "labelPos": "left",
    "lines": [
      "A"
    ]
  },
  {
    "id": "cx-271",
    "name": "Aqueduct Racetrack",
    "x": 1335.0,
    "y": 1104.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1335.0,
    "labelY": 1104.0,
    "labelPos": "right",
    "lines": [
      "A"
    ]
  },
  {
    "id": "cx-272",
    "name": "Aqueduct-N Conduit Av",
    "x": 1385.0,
    "y": 1154.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1385.0,
    "labelY": 1154.0,
    "labelPos": "right",
    "lines": [
      "A"
    ]
  },
  {
    "id": "cx-273",
    "name": "Howard Beach-JFK Airport",
    "x": 1435.0,
    "y": 1204.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1435.0,
    "labelY": 1204.0,
    "labelPos": "right",
    "lines": [
      "A"
    ]
  },
  {
    "id": "cx-274",
    "name": "Broad Channel",
    "x": 1479.0,
    "y": 1260.0,
    "length": 17.0,
    "angle": 135.0,
    "labelX": 1485.0,
    "labelY": 1254.0,
    "labelPos": "right",
    "lines": [
      "A",
      "S"
    ]
  },
  {
    "id": "cx-275",
    "name": "Beach 67 St",
    "x": 1520.7,
    "y": 1289.7,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1520.7,
    "labelY": 1289.7,
    "labelPos": "right",
    "lines": [
      "A"
    ]
  },
  {
    "id": "cx-276",
    "name": "Beach 60 St",
    "x": 1557.8,
    "y": 1297.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1557.8,
    "labelY": 1297.0,
    "labelPos": "right",
    "lines": [
      "A"
    ]
  },
  {
    "id": "cx-277",
    "name": "Beach 44 St",
    "x": 1558.0,
    "y": 1246.5,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1558.0,
    "labelY": 1246.5,
    "labelPos": "right",
    "lines": [
      "A"
    ]
  },
  {
    "id": "cx-278",
    "name": "Beach 36 St",
    "x": 1558.0,
    "y": 1196.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1558.0,
    "labelY": 1196.0,
    "labelPos": "right",
    "lines": [
      "A"
    ]
  },
  {
    "id": "cx-279",
    "name": "Beach 25 St",
    "x": 1558.0,
    "y": 1145.5,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1558.0,
    "labelY": 1145.5,
    "labelPos": "right",
    "lines": [
      "A"
    ]
  },
  {
    "id": "cx-280",
    "name": "Far Rockaway-Mott Av",
    "x": 1558.0,
    "y": 1095.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1558.0,
    "labelY": 1095.0,
    "labelPos": "right",
    "lines": [
      "A"
    ]
  },
  {
    "id": "cx-281",
    "name": "Beach 90 St",
    "x": 1523.8,
    "y": 1304.8,
    "length": 17.0,
    "angle": 135.0,
    "labelX": 1529.8,
    "labelY": 1298.8,
    "labelPos": "right",
    "lines": [
      "A",
      "S"
    ]
  },
  {
    "id": "cx-282",
    "name": "Beach 98 St",
    "x": 1520.5,
    "y": 1353.5,
    "length": 15.6,
    "angle": -135.0,
    "labelX": 1526.0,
    "labelY": 1359.0,
    "labelPos": "right",
    "lines": [
      "A",
      "S"
    ]
  },
  {
    "id": "cx-283",
    "name": "Beach 105 St",
    "x": 1475.7,
    "y": 1398.3,
    "length": 15.6,
    "angle": -135.0,
    "labelX": 1481.2,
    "labelY": 1403.8,
    "labelPos": "right",
    "lines": [
      "A",
      "S"
    ]
  },
  {
    "id": "cx-284",
    "name": "Rockaway Park-Beach 116 St",
    "x": 1431.0,
    "y": 1443.0,
    "length": 15.6,
    "angle": -140.2,
    "labelX": 1437.0,
    "labelY": 1448.0,
    "labelPos": "right",
    "lines": [
      "A",
      "S"
    ]
  },
  {
    "id": "cx-285",
    "name": "Norwood-205 St",
    "x": 485.0,
    "y": 244.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 485.0,
    "labelY": 244.0,
    "labelPos": "top",
    "lines": [
      "D"
    ]
  },
  {
    "id": "cx-286",
    "name": "Bedford Park Blvd",
    "x": 444.0,
    "y": 274.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 444.0,
    "labelY": 274.0,
    "labelPos": "right",
    "lines": [
      "B",
      "D"
    ]
  },
  {
    "id": "cx-287",
    "name": "Kingsbridge Rd",
    "x": 444.0,
    "y": 303.7,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 444.0,
    "labelY": 303.7,
    "labelPos": "right",
    "lines": [
      "B",
      "D"
    ]
  },
  {
    "id": "cx-288",
    "name": "Fordham Rd",
    "x": 444.0,
    "y": 333.5,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 444.0,
    "labelY": 333.5,
    "labelPos": "right",
    "lines": [
      "B",
      "D"
    ]
  },
  {
    "id": "cx-289",
    "name": "182-183 Sts",
    "x": 444.0,
    "y": 363.2,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 444.0,
    "labelY": 363.2,
    "labelPos": "right",
    "lines": [
      "B",
      "D"
    ]
  },
  {
    "id": "cx-290",
    "name": "Tremont Av",
    "x": 444.0,
    "y": 393.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 444.0,
    "labelY": 393.0,
    "labelPos": "right",
    "lines": [
      "B",
      "D"
    ]
  },
  {
    "id": "cx-291",
    "name": "174-175 Sts",
    "x": 444.0,
    "y": 422.7,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 444.0,
    "labelY": 422.7,
    "labelPos": "right",
    "lines": [
      "B",
      "D"
    ]
  },
  {
    "id": "cx-292",
    "name": "170 St",
    "x": 443.9,
    "y": 452.5,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 443.9,
    "labelY": 452.5,
    "labelPos": "right",
    "lines": [
      "B",
      "D"
    ]
  },
  {
    "id": "cx-293",
    "name": "167 St",
    "x": 420.2,
    "y": 464.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 420.2,
    "labelY": 464.0,
    "labelPos": "top",
    "lines": [
      "B",
      "D"
    ]
  },
  {
    "id": "cx-295",
    "name": "155 St",
    "x": 246.2,
    "y": 464.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 246.2,
    "labelY": 464.0,
    "labelPos": "top",
    "lines": [
      "B",
      "D"
    ]
  },
  {
    "id": "cx-308",
    "name": "47-50 Sts-Rockefeller Ctr",
    "x": 351.0,
    "y": 823.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 351.0,
    "labelY": 823.0,
    "labelPos": "top",
    "lines": [
      "B",
      "D",
      "F",
      "M"
    ]
  },
  {
    "id": "cx-309",
    "name": "Jamaica-179 St",
    "x": 1398.0,
    "y": 626.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1398.0,
    "labelY": 626.0,
    "labelPos": "right",
    "lines": [
      "F"
    ]
  },
  {
    "id": "cx-310",
    "name": "169 St",
    "x": 1367.0,
    "y": 656.9,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1367.0,
    "labelY": 656.9,
    "labelPos": "right",
    "lines": [
      "F"
    ]
  },
  {
    "id": "cx-311",
    "name": "Parsons Blvd",
    "x": 1352.5,
    "y": 671.5,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1352.5,
    "labelY": 671.5,
    "labelPos": "right",
    "lines": [
      "F"
    ]
  },
  {
    "id": "cx-312",
    "name": "Sutphin Blvd",
    "x": 1269.9,
    "y": 716.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1269.9,
    "labelY": 716.0,
    "labelPos": "top",
    "lines": [
      "F"
    ]
  },
  {
    "id": "cx-317",
    "name": "67 Av",
    "x": 1094.8,
    "y": 707.5,
    "length": 17.0,
    "angle": -90.0,
    "labelX": 1094.8,
    "labelY": 699.0,
    "labelPos": "top",
    "lines": [
      "M",
      "R"
    ]
  },
  {
    "id": "cx-318",
    "name": "63 Dr-Rego Park",
    "x": 1064.5,
    "y": 707.5,
    "length": 17.0,
    "angle": -90.0,
    "labelX": 1064.5,
    "labelY": 699.0,
    "labelPos": "top",
    "lines": [
      "M",
      "R"
    ]
  },
  {
    "id": "cx-319",
    "name": "Woodhaven Blvd",
    "x": 1019.0,
    "y": 707.5,
    "length": 17.0,
    "angle": -90.0,
    "labelX": 1019.0,
    "labelY": 699.0,
    "labelPos": "top",
    "lines": [
      "M",
      "R"
    ]
  },
  {
    "id": "cx-320",
    "name": "Grand Av-Newtown",
    "x": 997.6,
    "y": 707.5,
    "length": 17.0,
    "angle": -90.0,
    "labelX": 997.6,
    "labelY": 699.0,
    "labelPos": "top",
    "lines": [
      "M",
      "R"
    ]
  },
  {
    "id": "cx-321",
    "name": "Elmhurst Av",
    "x": 965.8,
    "y": 707.5,
    "length": 17.0,
    "angle": -90.0,
    "labelX": 965.8,
    "labelY": 699.0,
    "labelPos": "top",
    "lines": [
      "M",
      "R"
    ]
  },
  {
    "id": "cx-323",
    "name": "65 St",
    "x": 892.8,
    "y": 707.5,
    "length": 17.0,
    "angle": -90.0,
    "labelX": 892.8,
    "labelY": 699.0,
    "labelPos": "top",
    "lines": [
      "M",
      "R"
    ]
  },
  {
    "id": "cx-324",
    "name": "Northern Blvd",
    "x": 880.4,
    "y": 707.5,
    "length": 17.0,
    "angle": -90.0,
    "labelX": 880.4,
    "labelY": 699.0,
    "labelPos": "top",
    "lines": [
      "M",
      "R"
    ]
  },
  {
    "id": "cx-325",
    "name": "46 St",
    "x": 863.0,
    "y": 707.5,
    "length": 17.0,
    "angle": -90.0,
    "labelX": 863.0,
    "labelY": 699.0,
    "labelPos": "top",
    "lines": [
      "M",
      "R"
    ]
  },
  {
    "id": "cx-326",
    "name": "Steinway St",
    "x": 853.9,
    "y": 707.5,
    "length": 19.8,
    "angle": -121.0,
    "labelX": 848.8,
    "labelY": 699.0,
    "labelPos": "top",
    "lines": [
      "M",
      "R"
    ]
  },
  {
    "id": "cx-327",
    "name": "36 St",
    "x": 811.6,
    "y": 735.9,
    "length": 95.5,
    "angle": 155.4,
    "labelX": 855.0,
    "labelY": 716.0,
    "labelPos": "top",
    "lines": [
      "M",
      "R"
    ]
  },
  {
    "id": "cx-328",
    "name": "21 St-Queensbridge",
    "x": 755.6,
    "y": 757.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 755.6,
    "labelY": 757.0,
    "labelPos": "top",
    "lines": [
      "F"
    ]
  },
  {
    "id": "cx-329",
    "name": "Roosevelt Island",
    "x": 551.5,
    "y": 757.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 551.5,
    "labelY": 757.0,
    "labelPos": "top",
    "lines": [
      "F"
    ]
  },
  {
    "id": "cx-330",
    "name": "Lexington Av/63 St",
    "x": 457.1,
    "y": 748.5,
    "length": 17.0,
    "angle": -90.0,
    "labelX": 457.1,
    "labelY": 740.0,
    "labelPos": "top",
    "lines": [
      "F",
      "Q"
    ]
  },
  {
    "id": "cx-331",
    "name": "57 St",
    "x": 351.0,
    "y": 803.9,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 351.0,
    "labelY": 803.9,
    "labelPos": "right",
    "lines": [
      "F"
    ]
  },
  {
    "id": "cx-336",
    "name": "42 St-Bryant Pk",
    "x": 351.0,
    "y": 894.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 351.0,
    "labelY": 894.0,
    "labelPos": "right",
    "lines": [
      "B",
      "D",
      "F",
      "M"
    ]
  },
  {
    "id": "cx-337",
    "name": "34 St-Herald Sq",
    "x": 340.5,
    "y": 956.0,
    "length": 21.1,
    "angle": 174.6,
    "labelX": 351.0,
    "labelY": 955.0,
    "labelPos": "right",
    "lines": [
      "B",
      "D",
      "F",
      "M",
      "N",
      "Q",
      "R",
      "W"
    ]
  },
  {
    "id": "cx-338",
    "name": "23 St",
    "x": 351.0,
    "y": 1006.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 351.0,
    "labelY": 1006.0,
    "labelPos": "right",
    "lines": [
      "F",
      "M"
    ]
  },
  {
    "id": "cx-339",
    "name": "14 St",
    "x": 351.0,
    "y": 1057.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 351.0,
    "labelY": 1057.0,
    "labelPos": "right",
    "lines": [
      "F",
      "M"
    ]
  },
  {
    "id": "cx-341",
    "name": "Broadway-Lafayette St",
    "x": 351.0,
    "y": 1135.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 351.0,
    "labelY": 1135.0,
    "labelPos": "right",
    "lines": [
      "B",
      "D",
      "F",
      "M"
    ]
  },
  {
    "id": "cx-342",
    "name": "Grand St",
    "x": 569.1,
    "y": 1197.6,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 569.1,
    "labelY": 1197.6,
    "labelPos": "right",
    "lines": [
      "B",
      "D"
    ]
  },
  {
    "id": "cx-343",
    "name": "DeKalb Av",
    "x": 747.0,
    "y": 1397.5,
    "length": 33.3,
    "angle": 111.3,
    "labelX": 753.0,
    "labelY": 1382.0,
    "labelPos": "right",
    "lines": [
      "B",
      "Q",
      "R"
    ]
  },
  {
    "id": "cx-345",
    "name": "7 Av",
    "x": 832.8,
    "y": 1473.8,
    "length": 17.0,
    "angle": 135.0,
    "labelX": 838.8,
    "labelY": 1467.8,
    "labelPos": "right",
    "lines": [
      "B",
      "Q"
    ]
  },
  {
    "id": "cx-346",
    "name": "Prospect Park",
    "x": 940.2,
    "y": 1567.8,
    "length": 36.1,
    "angle": -45.0,
    "labelX": 953.0,
    "labelY": 1555.0,
    "labelPos": "right",
    "lines": [
      "B",
      "Q",
      "S"
    ]
  },
  {
    "id": "cx-347",
    "name": "Church Av",
    "x": 967.5,
    "y": 1608.5,
    "length": 17.0,
    "angle": 135.0,
    "labelX": 973.5,
    "labelY": 1602.5,
    "labelPos": "right",
    "lines": [
      "B",
      "Q"
    ]
  },
  {
    "id": "cx-348",
    "name": "Newkirk Plaza",
    "x": 994.5,
    "y": 1635.5,
    "length": 17.0,
    "angle": 135.0,
    "labelX": 1000.5,
    "labelY": 1629.5,
    "labelPos": "right",
    "lines": [
      "B",
      "Q"
    ]
  },
  {
    "id": "cx-349",
    "name": "Kings Hwy",
    "x": 1079.5,
    "y": 1720.5,
    "length": 17.0,
    "angle": 135.0,
    "labelX": 1085.5,
    "labelY": 1714.5,
    "labelPos": "right",
    "lines": [
      "B",
      "Q"
    ]
  },
  {
    "id": "cx-350",
    "name": "Sheepshead Bay",
    "x": 1109.7,
    "y": 1750.7,
    "length": 17.0,
    "angle": 135.0,
    "labelX": 1115.7,
    "labelY": 1744.7,
    "labelPos": "right",
    "lines": [
      "B",
      "Q"
    ]
  },
  {
    "id": "cx-351",
    "name": "Brighton Beach",
    "x": 1131.2,
    "y": 1775.0,
    "length": 29.6,
    "angle": -179.8,
    "labelX": 1146.0,
    "labelY": 1775.0,
    "labelPos": "right",
    "lines": [
      "B",
      "Q"
    ]
  },
  {
    "id": "cx-352",
    "name": "36 St",
    "x": 783.0,
    "y": 1470.3,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 783.0,
    "labelY": 1470.3,
    "labelPos": "right",
    "lines": [
      "D"
    ]
  },
  {
    "id": "cx-353",
    "name": "9 Av",
    "x": 783.0,
    "y": 1512.9,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 783.0,
    "labelY": 1512.9,
    "labelPos": "right",
    "lines": [
      "D"
    ]
  },
  {
    "id": "cx-354",
    "name": "Fort Hamilton Pkwy",
    "x": 783.0,
    "y": 1555.4,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 783.0,
    "labelY": 1555.4,
    "labelPos": "right",
    "lines": [
      "D"
    ]
  },
  {
    "id": "cx-355",
    "name": "50 St",
    "x": 783.0,
    "y": 1598.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 783.0,
    "labelY": 1598.0,
    "labelPos": "right",
    "lines": [
      "D"
    ]
  },
  {
    "id": "cx-356",
    "name": "55 St",
    "x": 792.3,
    "y": 1637.3,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 792.3,
    "labelY": 1637.3,
    "labelPos": "right",
    "lines": [
      "D"
    ]
  },
  {
    "id": "cx-357",
    "name": "62 St",
    "x": 822.3,
    "y": 1667.3,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 822.3,
    "labelY": 1667.3,
    "labelPos": "right",
    "lines": [
      "D"
    ]
  },
  {
    "id": "cx-358",
    "name": "71 St",
    "x": 852.4,
    "y": 1697.4,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 852.4,
    "labelY": 1697.4,
    "labelPos": "right",
    "lines": [
      "D"
    ]
  },
  {
    "id": "cx-359",
    "name": "79 St",
    "x": 882.5,
    "y": 1727.5,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 882.5,
    "labelY": 1727.5,
    "labelPos": "right",
    "lines": [
      "D"
    ]
  },
  {
    "id": "cx-360",
    "name": "18 Av",
    "x": 918.5,
    "y": 1763.5,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 918.5,
    "labelY": 1763.5,
    "labelPos": "right",
    "lines": [
      "D"
    ]
  },
  {
    "id": "cx-361",
    "name": "20 Av",
    "x": 948.5,
    "y": 1793.5,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 948.5,
    "labelY": 1793.5,
    "labelPos": "right",
    "lines": [
      "D"
    ]
  },
  {
    "id": "cx-362",
    "name": "Bay Pkwy",
    "x": 961.5,
    "y": 1806.5,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 961.5,
    "labelY": 1806.5,
    "labelPos": "right",
    "lines": [
      "D"
    ]
  },
  {
    "id": "cx-363",
    "name": "25 Av",
    "x": 984.4,
    "y": 1829.4,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 984.4,
    "labelY": 1829.4,
    "labelPos": "right",
    "lines": [
      "D"
    ]
  },
  {
    "id": "cx-364",
    "name": "Bay 50 St",
    "x": 1025.9,
    "y": 1881.1,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1025.9,
    "labelY": 1881.1,
    "labelPos": "right",
    "lines": [
      "D"
    ]
  },
  {
    "id": "cx-365",
    "name": "Coney Island-Stillwell Av",
    "x": 997.0,
    "y": 1903.5,
    "length": 17.0,
    "angle": -90.0,
    "labelX": 997.0,
    "labelY": 1912.0,
    "labelPos": "right",
    "lines": [
      "D",
      "F",
      "N",
      "Q"
    ]
  },
  {
    "id": "cx-366",
    "name": "2 Av",
    "x": 552.8,
    "y": 1135.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 552.8,
    "labelY": 1135.0,
    "labelPos": "top",
    "lines": [
      "F",
      "M"
    ]
  },
  {
    "id": "cx-367",
    "name": "Delancey St-Essex St",
    "x": 580.0,
    "y": 1157.0,
    "length": 44.0,
    "angle": 90.0,
    "labelX": 580.0,
    "labelY": 1135.0,
    "labelPos": "top",
    "lines": [
      "F",
      "M",
      "J",
      "Z"
    ]
  },
  {
    "id": "cx-368",
    "name": "East Broadway",
    "x": 623.4,
    "y": 1228.4,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 623.4,
    "labelY": 1228.4,
    "labelPos": "left",
    "lines": [
      "F"
    ]
  },
  {
    "id": "cx-369",
    "name": "York St",
    "x": 670.9,
    "y": 1276.3,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 670.9,
    "labelY": 1276.3,
    "labelPos": "left",
    "lines": [
      "F"
    ]
  },
  {
    "id": "cx-371",
    "name": "Bergen St",
    "x": 705.2,
    "y": 1484.0,
    "length": 73.0,
    "angle": 27.9,
    "labelX": 673.0,
    "labelY": 1466.9,
    "labelPos": "left",
    "lines": [
      "F",
      "G"
    ]
  },
  {
    "id": "cx-372",
    "name": "Carroll St",
    "x": 685.5,
    "y": 1489.5,
    "length": 35.4,
    "angle": 45.1,
    "labelX": 673.0,
    "labelY": 1476.9,
    "labelPos": "left",
    "lines": [
      "F",
      "G"
    ]
  },
  {
    "id": "cx-373",
    "name": "Smith-9 Sts",
    "x": 681.5,
    "y": 1505.7,
    "length": 26.0,
    "angle": 49.2,
    "labelX": 673.0,
    "labelY": 1495.8,
    "labelPos": "left",
    "lines": [
      "F",
      "G"
    ]
  },
  {
    "id": "cx-374",
    "name": "4 Av-9 St",
    "x": 681.5,
    "y": 1532.3,
    "length": 17.0,
    "angle": 0.0,
    "labelX": 673.0,
    "labelY": 1532.3,
    "labelPos": "left",
    "lines": [
      "F",
      "G"
    ]
  },
  {
    "id": "cx-375",
    "name": "7 Av",
    "x": 712.4,
    "y": 1581.5,
    "length": 17.0,
    "angle": -90.0,
    "labelX": 712.4,
    "labelY": 1573.0,
    "labelPos": "top",
    "lines": [
      "F",
      "G"
    ]
  },
  {
    "id": "cx-376",
    "name": "15 St-Prospect Park",
    "x": 754.6,
    "y": 1581.5,
    "length": 17.0,
    "angle": -90.0,
    "labelX": 754.6,
    "labelY": 1573.0,
    "labelPos": "top",
    "lines": [
      "F",
      "G"
    ]
  },
  {
    "id": "cx-377",
    "name": "Fort Hamilton Pkwy",
    "x": 797.5,
    "y": 1581.5,
    "length": 17.0,
    "angle": -89.7,
    "labelX": 797.6,
    "labelY": 1573.0,
    "labelPos": "top",
    "lines": [
      "F",
      "G"
    ]
  },
  {
    "id": "cx-378",
    "name": "Church Av",
    "x": 911.8,
    "y": 1657.2,
    "length": 17.7,
    "angle": -45.0,
    "labelX": 905.5,
    "labelY": 1663.5,
    "labelPos": "left",
    "lines": [
      "F",
      "G"
    ]
  },
  {
    "id": "cx-379",
    "name": "Ditmas Av",
    "x": 922.6,
    "y": 1680.6,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 922.6,
    "labelY": 1680.6,
    "labelPos": "left",
    "lines": [
      "F"
    ]
  },
  {
    "id": "cx-380",
    "name": "18 Av",
    "x": 946.5,
    "y": 1704.5,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 946.5,
    "labelY": 1704.5,
    "labelPos": "left",
    "lines": [
      "F"
    ]
  },
  {
    "id": "cx-381",
    "name": "Avenue I",
    "x": 967.0,
    "y": 1725.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 967.0,
    "labelY": 1725.0,
    "labelPos": "left",
    "lines": [
      "F"
    ]
  },
  {
    "id": "cx-382",
    "name": "Bay Pkwy",
    "x": 981.5,
    "y": 1739.5,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 981.5,
    "labelY": 1739.5,
    "labelPos": "left",
    "lines": [
      "F"
    ]
  },
  {
    "id": "cx-383",
    "name": "Avenue N",
    "x": 1008.0,
    "y": 1766.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1008.0,
    "labelY": 1766.0,
    "labelPos": "left",
    "lines": [
      "F"
    ]
  },
  {
    "id": "cx-384",
    "name": "Avenue P",
    "x": 1028.5,
    "y": 1786.5,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1028.5,
    "labelY": 1786.5,
    "labelPos": "left",
    "lines": [
      "F"
    ]
  },
  {
    "id": "cx-385",
    "name": "Kings Hwy",
    "x": 1049.0,
    "y": 1807.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1049.0,
    "labelY": 1807.0,
    "labelPos": "left",
    "lines": [
      "F"
    ]
  },
  {
    "id": "cx-386",
    "name": "Avenue U",
    "x": 1069.4,
    "y": 1827.4,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1069.4,
    "labelY": 1827.4,
    "labelPos": "left",
    "lines": [
      "F"
    ]
  },
  {
    "id": "cx-387",
    "name": "Avenue X",
    "x": 1081.4,
    "y": 1851.4,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1081.4,
    "labelY": 1851.4,
    "labelPos": "left",
    "lines": [
      "F"
    ]
  },
  {
    "id": "cx-388",
    "name": "Neptune Av",
    "x": 1061.6,
    "y": 1872.4,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1061.6,
    "labelY": 1872.4,
    "labelPos": "left",
    "lines": [
      "F"
    ]
  },
  {
    "id": "cx-389",
    "name": "W 8 St-NY Aquarium",
    "x": 1030.9,
    "y": 1882.6,
    "length": 29.0,
    "angle": -134.4,
    "labelX": 1020.8,
    "labelY": 1872.2,
    "labelPos": "left",
    "lines": [
      "F",
      "Q"
    ]
  },
  {
    "id": "cx-390",
    "name": "Marcy Av",
    "x": 606.7,
    "y": 1170.2,
    "length": 18.0,
    "angle": 99.6,
    "labelX": 608.2,
    "labelY": 1161.3,
    "labelPos": "top",
    "lines": [
      "M",
      "J",
      "Z"
    ]
  },
  {
    "id": "cx-391",
    "name": "Hewes St",
    "x": 649.3,
    "y": 1170.5,
    "length": 17.0,
    "angle": 90.0,
    "labelX": 649.3,
    "labelY": 1162.0,
    "labelPos": "top",
    "lines": [
      "M",
      "J"
    ]
  },
  {
    "id": "cx-392",
    "name": "Lorimer St",
    "x": 705.2,
    "y": 1170.5,
    "length": 17.0,
    "angle": 90.3,
    "labelX": 705.2,
    "labelY": 1162.0,
    "labelPos": "top",
    "lines": [
      "M",
      "J"
    ]
  },
  {
    "id": "cx-393",
    "name": "Flushing Av",
    "x": 747.5,
    "y": 1170.5,
    "length": 17.0,
    "angle": 90.0,
    "labelX": 747.5,
    "labelY": 1162.0,
    "labelPos": "top",
    "lines": [
      "M",
      "J"
    ]
  },
  {
    "id": "cx-394",
    "name": "Myrtle Av",
    "x": 809.2,
    "y": 1170.5,
    "length": 17.0,
    "angle": 90.0,
    "labelX": 809.2,
    "labelY": 1162.0,
    "labelPos": "top",
    "lines": [
      "M",
      "J",
      "Z"
    ]
  },
  {
    "id": "cx-395",
    "name": "Central Av",
    "x": 886.6,
    "y": 1162.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 886.6,
    "labelY": 1162.0,
    "labelPos": "top",
    "lines": [
      "M"
    ]
  },
  {
    "id": "cx-396",
    "name": "Knickerbocker Av",
    "x": 938.3,
    "y": 1128.7,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 938.3,
    "labelY": 1128.7,
    "labelPos": "right",
    "lines": [
      "M"
    ]
  },
  {
    "id": "cx-397",
    "name": "Myrtle-Wyckoff Avs",
    "x": 961.0,
    "y": 1057.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 961.0,
    "labelY": 1057.0,
    "labelPos": "right",
    "lines": [
      "M",
      "L"
    ]
  },
  {
    "id": "cx-398",
    "name": "Seneca Av",
    "x": 961.0,
    "y": 1019.9,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 961.0,
    "labelY": 1019.9,
    "labelPos": "right",
    "lines": [
      "M"
    ]
  },
  {
    "id": "cx-399",
    "name": "Forest Av",
    "x": 961.0,
    "y": 983.9,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 961.0,
    "labelY": 983.9,
    "labelPos": "right",
    "lines": [
      "M"
    ]
  },
  {
    "id": "cx-400",
    "name": "Fresh Pond Rd",
    "x": 961.0,
    "y": 945.6,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 961.0,
    "labelY": 945.6,
    "labelPos": "right",
    "lines": [
      "M"
    ]
  },
  {
    "id": "cx-401",
    "name": "Middle Village-Metropolitan Av",
    "x": 961.0,
    "y": 892.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 961.0,
    "labelY": 892.0,
    "labelPos": "right",
    "lines": [
      "M"
    ]
  },
  {
    "id": "cx-402",
    "name": "96 St",
    "x": 517.0,
    "y": 645.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 517.0,
    "labelY": 645.0,
    "labelPos": "right",
    "lines": [
      "Q"
    ]
  },
  {
    "id": "cx-403",
    "name": "86 St",
    "x": 517.0,
    "y": 684.7,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 517.0,
    "labelY": 684.7,
    "labelPos": "right",
    "lines": [
      "Q"
    ]
  },
  {
    "id": "cx-404",
    "name": "72 St",
    "x": 517.0,
    "y": 721.1,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 517.0,
    "labelY": 721.1,
    "labelPos": "right",
    "lines": [
      "Q"
    ]
  },
  {
    "id": "cx-406",
    "name": "57 St-7 Av",
    "x": 288.0,
    "y": 786.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 288.0,
    "labelY": 786.0,
    "labelPos": "right",
    "lines": [
      "N",
      "Q",
      "R",
      "W"
    ]
  },
  {
    "id": "cx-407",
    "name": "Astoria-Ditmars Blvd",
    "x": 713.0,
    "y": 598.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 713.0,
    "labelY": 598.0,
    "labelPos": "left",
    "lines": [
      "N",
      "W"
    ]
  },
  {
    "id": "cx-408",
    "name": "Astoria Blvd",
    "x": 713.0,
    "y": 637.8,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 713.0,
    "labelY": 637.8,
    "labelPos": "left",
    "lines": [
      "N",
      "W"
    ]
  },
  {
    "id": "cx-409",
    "name": "30 Av",
    "x": 713.0,
    "y": 664.8,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 713.0,
    "labelY": 664.8,
    "labelPos": "left",
    "lines": [
      "N",
      "W"
    ]
  },
  {
    "id": "cx-410",
    "name": "Broadway",
    "x": 713.0,
    "y": 692.5,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 713.0,
    "labelY": 692.5,
    "labelPos": "left",
    "lines": [
      "N",
      "W"
    ]
  },
  {
    "id": "cx-411",
    "name": "36 Av",
    "x": 713.0,
    "y": 720.9,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 713.0,
    "labelY": 720.9,
    "labelPos": "left",
    "lines": [
      "N",
      "W"
    ]
  },
  {
    "id": "cx-412",
    "name": "39 Av-Dutch Kills",
    "x": 713.0,
    "y": 739.1,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 713.0,
    "labelY": 739.1,
    "labelPos": "left",
    "lines": [
      "N",
      "W"
    ]
  },
  {
    "id": "cx-427",
    "name": "Lexington Av/59 St",
    "x": 557.3,
    "y": 786.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 557.3,
    "labelY": 786.0,
    "labelPos": "top",
    "lines": [
      "N",
      "R",
      "W"
    ]
  },
  {
    "id": "cx-428",
    "name": "5 Av/59 St",
    "x": 433.7,
    "y": 786.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 433.7,
    "labelY": 786.0,
    "labelPos": "top",
    "lines": [
      "N",
      "R",
      "W"
    ]
  },
  {
    "id": "cx-429",
    "name": "49 St",
    "x": 288.0,
    "y": 851.9,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 288.0,
    "labelY": 851.9,
    "labelPos": "left",
    "lines": [
      "R",
      "W"
    ]
  },
  {
    "id": "cx-432",
    "name": "28 St",
    "x": 384.0,
    "y": 1011.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 384.0,
    "labelY": 1011.0,
    "labelPos": "left",
    "lines": [
      "R",
      "W"
    ]
  },
  {
    "id": "cx-433",
    "name": "23 St",
    "x": 401.5,
    "y": 1028.5,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 401.5,
    "labelY": 1028.5,
    "labelPos": "left",
    "lines": [
      "R",
      "W"
    ]
  },
  {
    "id": "cx-435",
    "name": "8 St-NYU",
    "x": 414.0,
    "y": 1106.7,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 414.0,
    "labelY": 1106.7,
    "labelPos": "left",
    "lines": [
      "R",
      "W"
    ]
  },
  {
    "id": "cx-436",
    "name": "Prince St",
    "x": 414.0,
    "y": 1160.4,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 414.0,
    "labelY": 1160.4,
    "labelPos": "left",
    "lines": [
      "R",
      "W"
    ]
  },
  {
    "id": "cx-437",
    "name": "Canal St",
    "x": 414.0,
    "y": 1198.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 414.0,
    "labelY": 1198.0,
    "labelPos": "left",
    "lines": [
      "N",
      "Q",
      "R",
      "W"
    ]
  },
  {
    "id": "cx-442",
    "name": "Parkside Av",
    "x": 944.5,
    "y": 1597.5,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 944.5,
    "labelY": 1597.5,
    "labelPos": "left",
    "lines": [
      "Q"
    ]
  },
  {
    "id": "cx-444",
    "name": "Beverley Rd",
    "x": 970.5,
    "y": 1623.5,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 970.5,
    "labelY": 1623.5,
    "labelPos": "left",
    "lines": [
      "Q"
    ]
  },
  {
    "id": "cx-445",
    "name": "Cortelyou Rd",
    "x": 979.5,
    "y": 1632.5,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 979.5,
    "labelY": 1632.5,
    "labelPos": "left",
    "lines": [
      "Q"
    ]
  },
  {
    "id": "cx-447",
    "name": "Avenue H",
    "x": 1009.8,
    "y": 1662.8,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1009.8,
    "labelY": 1662.8,
    "labelPos": "left",
    "lines": [
      "Q"
    ]
  },
  {
    "id": "cx-448",
    "name": "Avenue J",
    "x": 1039.7,
    "y": 1692.7,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1039.7,
    "labelY": 1692.7,
    "labelPos": "left",
    "lines": [
      "Q"
    ]
  },
  {
    "id": "cx-449",
    "name": "Avenue M",
    "x": 1054.9,
    "y": 1707.9,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1054.9,
    "labelY": 1707.9,
    "labelPos": "left",
    "lines": [
      "Q"
    ]
  },
  {
    "id": "cx-451",
    "name": "Avenue U",
    "x": 1085.0,
    "y": 1738.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1085.0,
    "labelY": 1738.0,
    "labelPos": "left",
    "lines": [
      "Q"
    ]
  },
  {
    "id": "cx-452",
    "name": "Neck Rd",
    "x": 1093.6,
    "y": 1746.6,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1093.6,
    "labelY": 1746.6,
    "labelPos": "left",
    "lines": [
      "Q"
    ]
  },
  {
    "id": "cx-455",
    "name": "Ocean Pkwy",
    "x": 1070.3,
    "y": 1824.6,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1070.3,
    "labelY": 1824.6,
    "labelPos": "left",
    "lines": [
      "Q"
    ]
  },
  {
    "id": "cx-458",
    "name": "City Hall",
    "x": 414.0,
    "y": 1254.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 414.0,
    "labelY": 1254.0,
    "labelPos": "left",
    "lines": [
      "R",
      "W"
    ]
  },
  {
    "id": "cx-459",
    "name": "Cortlandt St",
    "x": 414.0,
    "y": 1305.5,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 414.0,
    "labelY": 1305.5,
    "labelPos": "left",
    "lines": [
      "R",
      "W"
    ]
  },
  {
    "id": "cx-460",
    "name": "Rector St",
    "x": 414.0,
    "y": 1369.8,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 414.0,
    "labelY": 1369.8,
    "labelPos": "left",
    "lines": [
      "R",
      "W"
    ]
  },
  {
    "id": "cx-461",
    "name": "Whitehall St-South Ferry",
    "x": 414.0,
    "y": 1413.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 414.0,
    "labelY": 1413.0,
    "labelPos": "left",
    "lines": [
      "R",
      "W"
    ]
  },
  {
    "id": "cx-462",
    "name": "Court St",
    "x": 484.8,
    "y": 1413.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 484.8,
    "labelY": 1413.0,
    "labelPos": "bottom",
    "lines": [
      "R"
    ]
  },
  {
    "id": "cx-465",
    "name": "Union St",
    "x": 766.0,
    "y": 1489.9,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 766.0,
    "labelY": 1489.9,
    "labelPos": "left",
    "lines": [
      "R"
    ]
  },
  {
    "id": "cx-466",
    "name": "9 St",
    "x": 766.0,
    "y": 1529.5,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 766.0,
    "labelY": 1529.5,
    "labelPos": "left",
    "lines": [
      "R"
    ]
  },
  {
    "id": "cx-467",
    "name": "Prospect Av",
    "x": 766.0,
    "y": 1565.8,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 766.0,
    "labelY": 1565.8,
    "labelPos": "left",
    "lines": [
      "R"
    ]
  },
  {
    "id": "cx-468",
    "name": "25 St",
    "x": 766.0,
    "y": 1622.1,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 766.0,
    "labelY": 1622.1,
    "labelPos": "left",
    "lines": [
      "R"
    ]
  },
  {
    "id": "cx-469",
    "name": "36 St",
    "x": 766.0,
    "y": 1645.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 766.0,
    "labelY": 1645.0,
    "labelPos": "left",
    "lines": [
      "N",
      "R"
    ]
  },
  {
    "id": "cx-470",
    "name": "45 St",
    "x": 766.0,
    "y": 1672.4,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 766.0,
    "labelY": 1672.4,
    "labelPos": "left",
    "lines": [
      "R"
    ]
  },
  {
    "id": "cx-471",
    "name": "53 St",
    "x": 766.0,
    "y": 1699.4,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 766.0,
    "labelY": 1699.4,
    "labelPos": "left",
    "lines": [
      "R"
    ]
  },
  {
    "id": "cx-472",
    "name": "59 St",
    "x": 766.0,
    "y": 1747.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 766.0,
    "labelY": 1747.0,
    "labelPos": "left",
    "lines": [
      "N",
      "R"
    ]
  },
  {
    "id": "cx-473",
    "name": "Bay Ridge Av",
    "x": 766.0,
    "y": 1775.2,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 766.0,
    "labelY": 1775.2,
    "labelPos": "left",
    "lines": [
      "R"
    ]
  },
  {
    "id": "cx-474",
    "name": "77 St",
    "x": 766.0,
    "y": 1803.5,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 766.0,
    "labelY": 1803.5,
    "labelPos": "left",
    "lines": [
      "R"
    ]
  },
  {
    "id": "cx-475",
    "name": "86 St",
    "x": 766.0,
    "y": 1831.8,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 766.0,
    "labelY": 1831.8,
    "labelPos": "left",
    "lines": [
      "R"
    ]
  },
  {
    "id": "cx-476",
    "name": "Bay Ridge-95 St",
    "x": 766.0,
    "y": 1860.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 766.0,
    "labelY": 1860.0,
    "labelPos": "left",
    "lines": [
      "R"
    ]
  },
  {
    "id": "cx-477",
    "name": "8 Av",
    "x": 792.5,
    "y": 1747.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 792.5,
    "labelY": 1747.0,
    "labelPos": "bottom",
    "lines": [
      "N"
    ]
  },
  {
    "id": "cx-478",
    "name": "Fort Hamilton Pkwy",
    "x": 814.8,
    "y": 1747.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 814.8,
    "labelY": 1747.0,
    "labelPos": "bottom",
    "lines": [
      "N"
    ]
  },
  {
    "id": "cx-479",
    "name": "New Utrecht Av",
    "x": 847.5,
    "y": 1747.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 847.5,
    "labelY": 1747.0,
    "labelPos": "bottom",
    "lines": [
      "N"
    ]
  },
  {
    "id": "cx-480",
    "name": "18 Av",
    "x": 925.6,
    "y": 1747.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 925.6,
    "labelY": 1747.0,
    "labelPos": "bottom",
    "lines": [
      "N"
    ]
  },
  {
    "id": "cx-481",
    "name": "20 Av",
    "x": 943.9,
    "y": 1747.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 943.9,
    "labelY": 1747.0,
    "labelPos": "bottom",
    "lines": [
      "N"
    ]
  },
  {
    "id": "cx-482",
    "name": "Bay Pkwy",
    "x": 964.5,
    "y": 1756.5,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 964.5,
    "labelY": 1756.5,
    "labelPos": "right",
    "lines": [
      "N"
    ]
  },
  {
    "id": "cx-483",
    "name": "Kings Hwy",
    "x": 988.0,
    "y": 1780.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 988.0,
    "labelY": 1780.0,
    "labelPos": "right",
    "lines": [
      "N"
    ]
  },
  {
    "id": "cx-484",
    "name": "Avenue U",
    "x": 1014.4,
    "y": 1806.4,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1014.4,
    "labelY": 1806.4,
    "labelPos": "right",
    "lines": [
      "N"
    ]
  },
  {
    "id": "cx-485",
    "name": "86 St",
    "x": 1029.1,
    "y": 1837.6,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1029.1,
    "labelY": 1837.6,
    "labelPos": "right",
    "lines": [
      "N"
    ]
  },
  {
    "id": "cx-488",
    "name": "121 St",
    "x": 1361.2,
    "y": 826.8,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1361.2,
    "labelY": 826.8,
    "labelPos": "right",
    "lines": [
      "J",
      "Z"
    ]
  },
  {
    "id": "cx-489",
    "name": "111 St",
    "x": 1334.3,
    "y": 853.7,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1334.3,
    "labelY": 853.7,
    "labelPos": "right",
    "lines": [
      "J"
    ]
  },
  {
    "id": "cx-490",
    "name": "104 St",
    "x": 1307.5,
    "y": 880.5,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1307.5,
    "labelY": 880.5,
    "labelPos": "right",
    "lines": [
      "J",
      "Z"
    ]
  },
  {
    "id": "cx-491",
    "name": "Woodhaven Blvd",
    "x": 1280.7,
    "y": 907.3,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1280.7,
    "labelY": 907.3,
    "labelPos": "right",
    "lines": [
      "J",
      "Z"
    ]
  },
  {
    "id": "cx-492",
    "name": "85 St-Forest Pkwy",
    "x": 1236.0,
    "y": 953.4,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1236.0,
    "labelY": 953.4,
    "labelPos": "right",
    "lines": [
      "J"
    ]
  },
  {
    "id": "cx-493",
    "name": "75 St-Elderts Ln",
    "x": 1235.0,
    "y": 971.4,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1235.0,
    "labelY": 971.4,
    "labelPos": "right",
    "lines": [
      "J",
      "Z"
    ]
  },
  {
    "id": "cx-494",
    "name": "Cypress Hills",
    "x": 1235.0,
    "y": 1005.8,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1235.0,
    "labelY": 1005.8,
    "labelPos": "right",
    "lines": [
      "J"
    ]
  },
  {
    "id": "cx-495",
    "name": "Crescent St",
    "x": 1212.4,
    "y": 1050.6,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1212.4,
    "labelY": 1050.6,
    "labelPos": "right",
    "lines": [
      "J",
      "Z"
    ]
  },
  {
    "id": "cx-496",
    "name": "Norwood Av",
    "x": 1192.6,
    "y": 1070.4,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1192.6,
    "labelY": 1070.4,
    "labelPos": "right",
    "lines": [
      "J"
    ]
  },
  {
    "id": "cx-497",
    "name": "Cleveland St",
    "x": 1172.9,
    "y": 1090.1,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1172.9,
    "labelY": 1090.1,
    "labelPos": "right",
    "lines": [
      "J",
      "Z"
    ]
  },
  {
    "id": "cx-498",
    "name": "Van Siclen Av",
    "x": 1152.1,
    "y": 1110.9,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1152.1,
    "labelY": 1110.9,
    "labelPos": "right",
    "lines": [
      "J"
    ]
  },
  {
    "id": "cx-499",
    "name": "Alabama Av",
    "x": 1133.8,
    "y": 1129.2,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1133.8,
    "labelY": 1129.2,
    "labelPos": "right",
    "lines": [
      "J",
      "Z"
    ]
  },
  {
    "id": "cx-501",
    "name": "Chauncey St",
    "x": 1013.0,
    "y": 1179.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1013.0,
    "labelY": 1179.0,
    "labelPos": "bottom",
    "lines": [
      "J"
    ]
  },
  {
    "id": "cx-502",
    "name": "Halsey St",
    "x": 980.1,
    "y": 1179.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 980.1,
    "labelY": 1179.0,
    "labelPos": "bottom",
    "lines": [
      "J"
    ]
  },
  {
    "id": "cx-503",
    "name": "Gates Av",
    "x": 886.6,
    "y": 1179.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 886.6,
    "labelY": 1179.0,
    "labelPos": "bottom",
    "lines": [
      "J",
      "Z"
    ]
  },
  {
    "id": "cx-504",
    "name": "Kosciuszko St",
    "x": 866.2,
    "y": 1179.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 866.2,
    "labelY": 1179.0,
    "labelPos": "bottom",
    "lines": [
      "J"
    ]
  },
  {
    "id": "cx-511",
    "name": "Bowery",
    "x": 534.0,
    "y": 1179.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 534.0,
    "labelY": 1179.0,
    "labelPos": "bottom",
    "lines": [
      "J",
      "Z"
    ]
  },
  {
    "id": "cx-512",
    "name": "Canal St",
    "x": 499.0,
    "y": 1223.3,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 499.0,
    "labelY": 1223.3,
    "labelPos": "right",
    "lines": [
      "J",
      "Z"
    ]
  },
  {
    "id": "cx-513",
    "name": "Chambers St",
    "x": 499.0,
    "y": 1318.6,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 499.0,
    "labelY": 1318.6,
    "labelPos": "right",
    "lines": [
      "J",
      "Z"
    ]
  },
  {
    "id": "cx-514",
    "name": "Broad St",
    "x": 499.0,
    "y": 1380.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 499.0,
    "labelY": 1380.0,
    "labelPos": "right",
    "lines": [
      "J",
      "Z"
    ]
  },
  {
    "id": "cx-516",
    "name": "21 St",
    "x": 628.3,
    "y": 876.7,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 628.3,
    "labelY": 876.7,
    "labelPos": "right",
    "lines": [
      "G"
    ]
  },
  {
    "id": "cx-517",
    "name": "Greenpoint Av",
    "x": 627.0,
    "y": 971.8,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 627.0,
    "labelY": 971.8,
    "labelPos": "right",
    "lines": [
      "G"
    ]
  },
  {
    "id": "cx-518",
    "name": "Nassau Av",
    "x": 629.2,
    "y": 1004.8,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 629.2,
    "labelY": 1004.8,
    "labelPos": "right",
    "lines": [
      "G"
    ]
  },
  {
    "id": "cx-519",
    "name": "Metropolitan Av",
    "x": 674.4,
    "y": 1050.3,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 674.4,
    "labelY": 1050.3,
    "labelPos": "right",
    "lines": [
      "G"
    ]
  },
  {
    "id": "cx-520",
    "name": "Broadway",
    "x": 765.5,
    "y": 1141.5,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 765.5,
    "labelY": 1141.5,
    "labelPos": "right",
    "lines": [
      "G"
    ]
  },
  {
    "id": "cx-521",
    "name": "Flushing Av",
    "x": 783.5,
    "y": 1159.5,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 783.5,
    "labelY": 1159.5,
    "labelPos": "right",
    "lines": [
      "G"
    ]
  },
  {
    "id": "cx-522",
    "name": "Myrtle-Willoughby Avs",
    "x": 824.0,
    "y": 1206.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 824.0,
    "labelY": 1206.0,
    "labelPos": "right",
    "lines": [
      "G"
    ]
  },
  {
    "id": "cx-523",
    "name": "Bedford-Nostrand Avs",
    "x": 824.0,
    "y": 1268.6,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 824.0,
    "labelY": 1268.6,
    "labelPos": "right",
    "lines": [
      "G"
    ]
  },
  {
    "id": "cx-524",
    "name": "Classon Av",
    "x": 824.0,
    "y": 1304.7,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 824.0,
    "labelY": 1304.7,
    "labelPos": "right",
    "lines": [
      "G"
    ]
  },
  {
    "id": "cx-525",
    "name": "Clinton-Washington Avs",
    "x": 824.0,
    "y": 1342.5,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 824.0,
    "labelY": 1342.5,
    "labelPos": "right",
    "lines": [
      "G"
    ]
  },
  {
    "id": "cx-526",
    "name": "Fulton St",
    "x": 811.0,
    "y": 1501.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 811.0,
    "labelY": 1501.0,
    "labelPos": "top",
    "lines": [
      "G"
    ]
  },
  {
    "id": "cx-536",
    "name": "8 Av",
    "x": 192.0,
    "y": 1057.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 192.0,
    "labelY": 1057.0,
    "labelPos": "top",
    "lines": [
      "L"
    ]
  },
  {
    "id": "cx-537",
    "name": "6 Av",
    "x": 351.0,
    "y": 1057.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 351.0,
    "labelY": 1057.0,
    "labelPos": "top",
    "lines": [
      "L"
    ]
  },
  {
    "id": "cx-539",
    "name": "3 Av",
    "x": 490.8,
    "y": 1057.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 490.8,
    "labelY": 1057.0,
    "labelPos": "top",
    "lines": [
      "L"
    ]
  },
  {
    "id": "cx-540",
    "name": "1 Av",
    "x": 545.5,
    "y": 1057.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 545.5,
    "labelY": 1057.0,
    "labelPos": "top",
    "lines": [
      "L"
    ]
  },
  {
    "id": "cx-541",
    "name": "Bedford Av",
    "x": 606.5,
    "y": 1057.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 606.5,
    "labelY": 1057.0,
    "labelPos": "top",
    "lines": [
      "L"
    ]
  },
  {
    "id": "cx-542",
    "name": "Lorimer St",
    "x": 655.0,
    "y": 1057.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 655.0,
    "labelY": 1057.0,
    "labelPos": "top",
    "lines": [
      "L"
    ]
  },
  {
    "id": "cx-543",
    "name": "Graham Av",
    "x": 719.0,
    "y": 1040.5,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 719.0,
    "labelY": 1040.5,
    "labelPos": "top",
    "lines": [
      "L"
    ]
  },
  {
    "id": "cx-544",
    "name": "Grand St",
    "x": 769.7,
    "y": 1057.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 769.7,
    "labelY": 1057.0,
    "labelPos": "top",
    "lines": [
      "L"
    ]
  },
  {
    "id": "cx-545",
    "name": "Montrose Av",
    "x": 790.3,
    "y": 1057.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 790.3,
    "labelY": 1057.0,
    "labelPos": "top",
    "lines": [
      "L"
    ]
  },
  {
    "id": "cx-546",
    "name": "Morgan Av",
    "x": 826.7,
    "y": 1057.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 826.7,
    "labelY": 1057.0,
    "labelPos": "top",
    "lines": [
      "L"
    ]
  },
  {
    "id": "cx-547",
    "name": "Jefferson St",
    "x": 865.8,
    "y": 1057.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 865.8,
    "labelY": 1057.0,
    "labelPos": "top",
    "lines": [
      "L"
    ]
  },
  {
    "id": "cx-548",
    "name": "DeKalb Av",
    "x": 911.7,
    "y": 1057.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 911.7,
    "labelY": 1057.0,
    "labelPos": "top",
    "lines": [
      "L"
    ]
  },
  {
    "id": "cx-549",
    "name": "Halsey St",
    "x": 1012.7,
    "y": 1058.5,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1012.7,
    "labelY": 1058.5,
    "labelPos": "top",
    "lines": [
      "L"
    ]
  },
  {
    "id": "cx-550",
    "name": "Wilson Av",
    "x": 1043.5,
    "y": 1088.5,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1043.5,
    "labelY": 1088.5,
    "labelPos": "right",
    "lines": [
      "L"
    ]
  },
  {
    "id": "cx-551",
    "name": "Bushwick Av-Aberdeen St",
    "x": 1069.3,
    "y": 1114.3,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1069.3,
    "labelY": 1114.3,
    "labelPos": "right",
    "lines": [
      "L"
    ]
  },
  {
    "id": "cx-553",
    "name": "Atlantic Av",
    "x": 1181.0,
    "y": 1226.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1181.0,
    "labelY": 1226.0,
    "labelPos": "right",
    "lines": [
      "L"
    ]
  },
  {
    "id": "cx-554",
    "name": "Sutter Av",
    "x": 1209.4,
    "y": 1254.4,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1209.4,
    "labelY": 1254.4,
    "labelPos": "right",
    "lines": [
      "L"
    ]
  },
  {
    "id": "cx-555",
    "name": "Livonia Av",
    "x": 1267.0,
    "y": 1312.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1267.0,
    "labelY": 1312.0,
    "labelPos": "right",
    "lines": [
      "L"
    ]
  },
  {
    "id": "cx-556",
    "name": "New Lots Av",
    "x": 1290.5,
    "y": 1336.3,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1290.5,
    "labelY": 1336.3,
    "labelPos": "right",
    "lines": [
      "L"
    ]
  },
  {
    "id": "cx-557",
    "name": "East 105 St",
    "x": 1292.0,
    "y": 1370.2,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1292.0,
    "labelY": 1370.2,
    "labelPos": "right",
    "lines": [
      "L"
    ]
  },
  {
    "id": "cx-558",
    "name": "Canarsie-Rockaway Pkwy",
    "x": 1292.0,
    "y": 1432.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 1292.0,
    "labelY": 1432.0,
    "labelPos": "right",
    "lines": [
      "L"
    ]
  },
  {
    "id": "cx-561",
    "name": "Park Pl",
    "x": 953.0,
    "y": 1441.7,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 953.0,
    "labelY": 1441.7,
    "labelPos": "right",
    "lines": [
      "S"
    ]
  },
  {
    "id": "cx-562",
    "name": "Botanic Garden",
    "x": 953.0,
    "y": 1535.3,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 953.0,
    "labelY": 1535.3,
    "labelPos": "right",
    "lines": [
      "S"
    ]
  },
  {
    "id": "cx-569",
    "name": "St George",
    "x": 421.0,
    "y": 1587.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 421.0,
    "labelY": 1587.0,
    "labelPos": "left",
    "lines": [
      "SIR"
    ]
  },
  {
    "id": "cx-570",
    "name": "Tompkinsville",
    "x": 421.0,
    "y": 1608.2,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 421.0,
    "labelY": 1608.2,
    "labelPos": "left",
    "lines": [
      "SIR"
    ]
  },
  {
    "id": "cx-571",
    "name": "Stapleton",
    "x": 421.0,
    "y": 1629.5,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 421.0,
    "labelY": 1629.5,
    "labelPos": "left",
    "lines": [
      "SIR"
    ]
  },
  {
    "id": "cx-572",
    "name": "Clifton",
    "x": 412.7,
    "y": 1660.3,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 412.7,
    "labelY": 1660.3,
    "labelPos": "left",
    "lines": [
      "SIR"
    ]
  },
  {
    "id": "cx-573",
    "name": "Grasmere",
    "x": 399.8,
    "y": 1673.2,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 399.8,
    "labelY": 1673.2,
    "labelPos": "left",
    "lines": [
      "SIR"
    ]
  },
  {
    "id": "cx-574",
    "name": "Old Town",
    "x": 384.3,
    "y": 1688.7,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 384.3,
    "labelY": 1688.7,
    "labelPos": "left",
    "lines": [
      "SIR"
    ]
  },
  {
    "id": "cx-575",
    "name": "Dongan Hills",
    "x": 364.5,
    "y": 1708.5,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 364.5,
    "labelY": 1708.5,
    "labelPos": "left",
    "lines": [
      "SIR"
    ]
  },
  {
    "id": "cx-576",
    "name": "Jefferson Av",
    "x": 352.1,
    "y": 1720.9,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 352.1,
    "labelY": 1720.9,
    "labelPos": "left",
    "lines": [
      "SIR"
    ]
  },
  {
    "id": "cx-577",
    "name": "Grant City",
    "x": 339.4,
    "y": 1733.6,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 339.4,
    "labelY": 1733.6,
    "labelPos": "left",
    "lines": [
      "SIR"
    ]
  },
  {
    "id": "cx-578",
    "name": "New Dorp",
    "x": 321.2,
    "y": 1751.8,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 321.2,
    "labelY": 1751.8,
    "labelPos": "left",
    "lines": [
      "SIR"
    ]
  },
  {
    "id": "cx-579",
    "name": "Oakwood Heights",
    "x": 300.6,
    "y": 1772.4,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 300.6,
    "labelY": 1772.4,
    "labelPos": "left",
    "lines": [
      "SIR"
    ]
  },
  {
    "id": "cx-580",
    "name": "Bay Terrace",
    "x": 290.6,
    "y": 1782.4,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 290.6,
    "labelY": 1782.4,
    "labelPos": "left",
    "lines": [
      "SIR"
    ]
  },
  {
    "id": "cx-581",
    "name": "Great Kills",
    "x": 275.4,
    "y": 1797.6,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 275.4,
    "labelY": 1797.6,
    "labelPos": "left",
    "lines": [
      "SIR"
    ]
  },
  {
    "id": "cx-582",
    "name": "Eltingville",
    "x": 262.8,
    "y": 1810.2,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 262.8,
    "labelY": 1810.2,
    "labelPos": "left",
    "lines": [
      "SIR"
    ]
  },
  {
    "id": "cx-583",
    "name": "Annadale",
    "x": 246.4,
    "y": 1826.5,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 246.4,
    "labelY": 1826.5,
    "labelPos": "left",
    "lines": [
      "SIR"
    ]
  },
  {
    "id": "cx-584",
    "name": "Huguenot",
    "x": 231.3,
    "y": 1841.7,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 231.3,
    "labelY": 1841.7,
    "labelPos": "left",
    "lines": [
      "SIR"
    ]
  },
  {
    "id": "cx-585",
    "name": "Prince's Bay",
    "x": 214.6,
    "y": 1858.3,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 214.6,
    "labelY": 1858.3,
    "labelPos": "left",
    "lines": [
      "SIR"
    ]
  },
  {
    "id": "cx-586",
    "name": "Pleasant Plains",
    "x": 196.3,
    "y": 1876.7,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 196.3,
    "labelY": 1876.7,
    "labelPos": "left",
    "lines": [
      "SIR"
    ]
  },
  {
    "id": "cx-587",
    "name": "Richmond Valley",
    "x": 180.4,
    "y": 1892.6,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 180.4,
    "labelY": 1892.6,
    "labelPos": "left",
    "lines": [
      "SIR"
    ]
  },
  {
    "id": "cx-588",
    "name": "Arthur Kill",
    "x": 168.9,
    "y": 1904.1,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 168.9,
    "labelY": 1904.1,
    "labelPos": "left",
    "lines": [
      "SIR"
    ]
  },
  {
    "id": "cx-589",
    "name": "Tottenville",
    "x": 158.0,
    "y": 1915.0,
    "length": 0.0,
    "angle": 0.0,
    "labelX": 158.0,
    "labelY": 1915.0,
    "labelPos": "left",
    "lines": [
      "SIR"
    ]
  }
];

export const SUBWAY_LINES: SubwayLine[] = [
  {
    "id": "1",
    "badge": "1",
    "color": "#d8223f",
    "textColor": "#FFFFFF",
    "dirA": "Uptown / Van Cortlandt 242 St",
    "dirB": "Downtown / South Ferry",
    "totalLength": 1414.9,
    "polyline": [
      [
        146.0,
        185.0
      ],
      [
        146.0,
        482.9
      ],
      [
        146.0,
        483.4
      ],
      [
        146.0,
        483.9
      ],
      [
        146.1,
        484.5
      ],
      [
        146.2,
        485.0
      ],
      [
        146.3,
        485.5
      ],
      [
        146.4,
        486.0
      ],
      [
        146.5,
        486.5
      ],
      [
        146.7,
        487.0
      ],
      [
        150.3,
        498.0
      ],
      [
        150.5,
        498.5
      ],
      [
        150.6,
        499.0
      ],
      [
        150.7,
        499.5
      ],
      [
        150.8,
        500.0
      ],
      [
        150.9,
        500.5
      ],
      [
        151.0,
        501.1
      ],
      [
        151.0,
        501.6
      ],
      [
        151.0,
        502.1
      ],
      [
        151.0,
        665.0
      ],
      [
        151.0,
        736.6
      ],
      [
        151.1,
        737.9
      ],
      [
        151.2,
        739.2
      ],
      [
        151.6,
        740.4
      ],
      [
        152.0,
        741.6
      ],
      [
        152.5,
        742.7
      ],
      [
        153.2,
        743.8
      ],
      [
        154.0,
        744.9
      ],
      [
        154.8,
        745.8
      ],
      [
        253.2,
        844.2
      ],
      [
        254.0,
        845.1
      ],
      [
        254.8,
        846.2
      ],
      [
        255.5,
        847.3
      ],
      [
        256.0,
        848.4
      ],
      [
        256.4,
        849.6
      ],
      [
        256.8,
        850.8
      ],
      [
        256.9,
        852.1
      ],
      [
        257.0,
        853.4
      ],
      [
        257.0,
        1290.0
      ],
      [
        257.0,
        1332.6
      ],
      [
        257.1,
        1333.9
      ],
      [
        257.2,
        1335.2
      ],
      [
        257.6,
        1336.4
      ],
      [
        258.0,
        1337.6
      ],
      [
        258.5,
        1338.7
      ],
      [
        259.2,
        1339.8
      ],
      [
        260.0,
        1340.9
      ],
      [
        260.8,
        1341.8
      ],
      [
        370.2,
        1451.2
      ],
      [
        371.1,
        1452.0
      ],
      [
        372.2,
        1452.8
      ],
      [
        373.3,
        1453.5
      ],
      [
        374.4,
        1454.0
      ],
      [
        375.6,
        1454.4
      ],
      [
        376.8,
        1454.8
      ],
      [
        378.1,
        1454.9
      ],
      [
        379.4,
        1455.0
      ],
      [
        428.0,
        1455.0
      ]
    ],
    "stops": [
      {
        "stationId": "cx-0",
        "dist": 0.0
      },
      {
        "stationId": "cx-1",
        "dist": 29.2
      },
      {
        "stationId": "cx-2",
        "dist": 49.4
      },
      {
        "stationId": "cx-3",
        "dist": 109.9
      },
      {
        "stationId": "cx-4",
        "dist": 146.6
      },
      {
        "stationId": "cx-5",
        "dist": 183.2
      },
      {
        "stationId": "cx-6",
        "dist": 219.8
      },
      {
        "stationId": "cx-7",
        "dist": 256.5
      },
      {
        "stationId": "cx-8",
        "dist": 293.1
      },
      {
        "stationId": "cx-9",
        "dist": 329.7
      },
      {
        "stationId": "cx-10",
        "dist": 348.6
      },
      {
        "stationId": "cx-11",
        "dist": 367.5
      },
      {
        "stationId": "cx-12",
        "dist": 386.3
      },
      {
        "stationId": "cx-13",
        "dist": 408.0
      },
      {
        "stationId": "cx-14",
        "dist": 424.1
      },
      {
        "stationId": "cx-15",
        "dist": 442.9
      },
      {
        "stationId": "cx-16",
        "dist": 463.3
      },
      {
        "stationId": "cx-17",
        "dist": 480.7
      },
      {
        "stationId": "cx-44",
        "dist": 523.3
      },
      {
        "stationId": "cx-45",
        "dist": 546.3
      },
      {
        "stationId": "cx-46",
        "dist": 572.5
      },
      {
        "stationId": "cx-47",
        "dist": 603.0
      },
      {
        "stationId": "cx-48",
        "dist": 633.6
      },
      {
        "stationId": "cx-49",
        "dist": 693.1
      },
      {
        "stationId": "cx-50",
        "dist": 752.5
      },
      {
        "stationId": "cx-51",
        "dist": 813.5
      },
      {
        "stationId": "cx-52",
        "dist": 839.0
      },
      {
        "stationId": "cx-53",
        "dist": 864.5
      },
      {
        "stationId": "cx-54",
        "dist": 890.0
      },
      {
        "stationId": "cx-55",
        "dist": 915.5
      },
      {
        "stationId": "cx-56",
        "dist": 964.8
      },
      {
        "stationId": "cx-57",
        "dist": 1031.5
      },
      {
        "stationId": "cx-58",
        "dist": 1063.5
      },
      {
        "stationId": "cx-59",
        "dist": 1087.2
      },
      {
        "stationId": "cx-60",
        "dist": 1148.5
      },
      {
        "stationId": "cx-61",
        "dist": 1211.8
      },
      {
        "stationId": "cx-62",
        "dist": 1264.3
      },
      {
        "stationId": "cx-63",
        "dist": 1414.9
      }
    ]
  },
  {
    "id": "2",
    "badge": "2",
    "color": "#d8223f",
    "textColor": "#FFFFFF",
    "dirA": "Uptown / Wakefield-241 St",
    "dirB": "Brooklyn / Flatbush Av",
    "totalLength": 2764.8,
    "polyline": [
      [
        615.0,
        132.0
      ],
      [
        615.0,
        484.0
      ],
      [
        614.8,
        486.5
      ],
      [
        614.0,
        489.0
      ],
      [
        612.8,
        491.2
      ],
      [
        611.2,
        493.2
      ],
      [
        609.2,
        494.8
      ],
      [
        607.0,
        496.0
      ],
      [
        604.5,
        496.8
      ],
      [
        602.0,
        497.0
      ],
      [
        337.0,
        497.0
      ],
      [
        334.5,
        497.2
      ],
      [
        332.0,
        498.0
      ],
      [
        329.8,
        499.2
      ],
      [
        327.8,
        500.8
      ],
      [
        326.2,
        502.8
      ],
      [
        325.0,
        505.0
      ],
      [
        324.2,
        507.5
      ],
      [
        324.0,
        510.0
      ],
      [
        324.0,
        652.0
      ],
      [
        323.8,
        654.5
      ],
      [
        323.0,
        657.0
      ],
      [
        321.8,
        659.2
      ],
      [
        320.2,
        661.2
      ],
      [
        318.2,
        662.8
      ],
      [
        316.0,
        664.0
      ],
      [
        313.5,
        664.8
      ],
      [
        311.0,
        665.0
      ],
      [
        164.0,
        665.0
      ],
      [
        161.5,
        665.2
      ],
      [
        159.0,
        666.0
      ],
      [
        156.8,
        667.2
      ],
      [
        154.8,
        668.8
      ],
      [
        153.2,
        670.8
      ],
      [
        152.0,
        673.0
      ],
      [
        151.2,
        675.5
      ],
      [
        151.0,
        678.0
      ],
      [
        151.0,
        736.6
      ],
      [
        151.1,
        737.9
      ],
      [
        151.2,
        739.2
      ],
      [
        151.6,
        740.4
      ],
      [
        152.0,
        741.6
      ],
      [
        152.5,
        742.7
      ],
      [
        153.2,
        743.8
      ],
      [
        154.0,
        744.9
      ],
      [
        154.8,
        745.8
      ],
      [
        253.2,
        844.2
      ],
      [
        254.0,
        845.1
      ],
      [
        254.8,
        846.2
      ],
      [
        255.5,
        847.3
      ],
      [
        256.0,
        848.4
      ],
      [
        256.4,
        849.6
      ],
      [
        256.8,
        850.8
      ],
      [
        256.9,
        852.1
      ],
      [
        257.0,
        853.4
      ],
      [
        257.0,
        1277.0
      ],
      [
        257.2,
        1279.5
      ],
      [
        258.0,
        1282.0
      ],
      [
        259.2,
        1284.2
      ],
      [
        260.8,
        1286.2
      ],
      [
        262.8,
        1287.8
      ],
      [
        265.0,
        1289.0
      ],
      [
        267.5,
        1289.8
      ],
      [
        270.0,
        1290.0
      ],
      [
        535.0,
        1290.0
      ],
      [
        537.5,
        1290.2
      ],
      [
        540.0,
        1291.0
      ],
      [
        542.2,
        1292.2
      ],
      [
        544.2,
        1293.8
      ],
      [
        545.8,
        1295.8
      ],
      [
        547.0,
        1298.0
      ],
      [
        547.8,
        1300.5
      ],
      [
        548.0,
        1303.0
      ],
      [
        548.0,
        1353.0
      ],
      [
        548.2,
        1355.5
      ],
      [
        549.0,
        1358.0
      ],
      [
        550.2,
        1360.2
      ],
      [
        551.8,
        1362.2
      ],
      [
        553.8,
        1363.8
      ],
      [
        556.0,
        1365.0
      ],
      [
        558.5,
        1365.8
      ],
      [
        561.0,
        1366.0
      ],
      [
        601.0,
        1366.0
      ],
      [
        603.5,
        1366.2
      ],
      [
        606.0,
        1367.0
      ],
      [
        608.2,
        1368.2
      ],
      [
        610.2,
        1369.8
      ],
      [
        611.8,
        1371.8
      ],
      [
        613.0,
        1374.0
      ],
      [
        613.8,
        1376.5
      ],
      [
        614.0,
        1379.0
      ],
      [
        614.0,
        1457.0
      ],
      [
        614.2,
        1459.5
      ],
      [
        615.0,
        1462.0
      ],
      [
        616.2,
        1464.2
      ],
      [
        617.8,
        1466.2
      ],
      [
        619.8,
        1467.8
      ],
      [
        622.0,
        1469.0
      ],
      [
        624.5,
        1469.8
      ],
      [
        627.0,
        1470.0
      ],
      [
        774.6,
        1470.0
      ],
      [
        775.9,
        1470.1
      ],
      [
        777.2,
        1470.2
      ],
      [
        778.4,
        1470.6
      ],
      [
        779.6,
        1471.0
      ],
      [
        780.7,
        1471.5
      ],
      [
        781.8,
        1472.2
      ],
      [
        782.9,
        1473.0
      ],
      [
        783.8,
        1473.8
      ],
      [
        825.2,
        1515.2
      ],
      [
        826.1,
        1516.0
      ],
      [
        827.2,
        1516.8
      ],
      [
        828.3,
        1517.5
      ],
      [
        829.4,
        1518.0
      ],
      [
        830.6,
        1518.4
      ],
      [
        831.8,
        1518.8
      ],
      [
        833.1,
        1518.9
      ],
      [
        834.4,
        1519.0
      ],
      [
        1009.6,
        1519.0
      ],
      [
        1010.9,
        1519.1
      ],
      [
        1012.2,
        1519.2
      ],
      [
        1013.4,
        1519.6
      ],
      [
        1014.6,
        1520.0
      ],
      [
        1015.7,
        1520.5
      ],
      [
        1016.8,
        1521.2
      ],
      [
        1017.9,
        1522.0
      ],
      [
        1018.8,
        1522.8
      ],
      [
        1152.0,
        1656.0
      ]
    ],
    "stops": [
      {
        "stationId": "cx-18",
        "dist": 0.0
      },
      {
        "stationId": "cx-19",
        "dist": 28.0
      },
      {
        "stationId": "cx-20",
        "dist": 48.4
      },
      {
        "stationId": "cx-21",
        "dist": 85.5
      },
      {
        "stationId": "cx-22",
        "dist": 105.7
      },
      {
        "stationId": "cx-23",
        "dist": 125.9
      },
      {
        "stationId": "cx-24",
        "dist": 145.8
      },
      {
        "stationId": "cx-25",
        "dist": 166.3
      },
      {
        "stationId": "cx-26",
        "dist": 179.6
      },
      {
        "stationId": "cx-27",
        "dist": 192.9
      },
      {
        "stationId": "cx-28",
        "dist": 212.0
      },
      {
        "stationId": "cx-29",
        "dist": 239.5
      },
      {
        "stationId": "cx-30",
        "dist": 266.1
      },
      {
        "stationId": "cx-31",
        "dist": 285.6
      },
      {
        "stationId": "cx-32",
        "dist": 318.2
      },
      {
        "stationId": "cx-33",
        "dist": 342.9
      },
      {
        "stationId": "cx-34",
        "dist": 367.6
      },
      {
        "stationId": "cx-35",
        "dist": 386.9
      },
      {
        "stationId": "cx-36",
        "dist": 414.4
      },
      {
        "stationId": "cx-37",
        "dist": 521.5
      },
      {
        "stationId": "cx-40",
        "dist": 712.5
      },
      {
        "stationId": "cx-41",
        "dist": 739.4
      },
      {
        "stationId": "cx-42",
        "dist": 846.0
      },
      {
        "stationId": "cx-43",
        "dist": 913.1
      },
      {
        "stationId": "cx-17",
        "dist": 977.4
      },
      {
        "stationId": "cx-46",
        "dist": 1066.3
      },
      {
        "stationId": "cx-48",
        "dist": 1127.4
      },
      {
        "stationId": "cx-50",
        "dist": 1246.4
      },
      {
        "stationId": "cx-51",
        "dist": 1307.4
      },
      {
        "stationId": "cx-55",
        "dist": 1409.4
      },
      {
        "stationId": "cx-60",
        "dist": 1639.6
      },
      {
        "stationId": "cx-64",
        "dist": 1735.4
      },
      {
        "stationId": "cx-65",
        "dist": 1857.8
      },
      {
        "stationId": "cx-66",
        "dist": 2010.2
      },
      {
        "stationId": "cx-67",
        "dist": 2033.2
      },
      {
        "stationId": "cx-68",
        "dist": 2136.0
      },
      {
        "stationId": "cx-69",
        "dist": 2223.2
      },
      {
        "stationId": "cx-70",
        "dist": 2245.2
      },
      {
        "stationId": "cx-71",
        "dist": 2319.6
      },
      {
        "stationId": "cx-72",
        "dist": 2373.9
      },
      {
        "stationId": "cx-73",
        "dist": 2445.6
      },
      {
        "stationId": "cx-74",
        "dist": 2508.6
      },
      {
        "stationId": "cx-75",
        "dist": 2571.3
      },
      {
        "stationId": "cx-76",
        "dist": 2595.2
      },
      {
        "stationId": "cx-77",
        "dist": 2622.8
      },
      {
        "stationId": "cx-78",
        "dist": 2650.1
      },
      {
        "stationId": "cx-79",
        "dist": 2680.0
      },
      {
        "stationId": "cx-80",
        "dist": 2705.1
      },
      {
        "stationId": "cx-81",
        "dist": 2733.5
      },
      {
        "stationId": "cx-82",
        "dist": 2764.8
      }
    ]
  },
  {
    "id": "3",
    "badge": "3",
    "color": "#d8223f",
    "textColor": "#FFFFFF",
    "dirA": "Uptown / Harlem-148 St",
    "dirB": "Brooklyn / New Lots Av",
    "totalLength": 2406.3,
    "polyline": [
      [
        260.0,
        497.0
      ],
      [
        311.0,
        497.0
      ],
      [
        313.5,
        497.2
      ],
      [
        316.0,
        498.0
      ],
      [
        318.2,
        499.2
      ],
      [
        320.2,
        500.8
      ],
      [
        321.8,
        502.8
      ],
      [
        323.0,
        505.0
      ],
      [
        323.8,
        507.5
      ],
      [
        324.0,
        510.0
      ],
      [
        324.0,
        652.0
      ],
      [
        323.8,
        654.5
      ],
      [
        323.0,
        657.0
      ],
      [
        321.8,
        659.2
      ],
      [
        320.2,
        661.2
      ],
      [
        318.2,
        662.8
      ],
      [
        316.0,
        664.0
      ],
      [
        313.5,
        664.8
      ],
      [
        311.0,
        665.0
      ],
      [
        164.0,
        665.0
      ],
      [
        161.5,
        665.2
      ],
      [
        159.0,
        666.0
      ],
      [
        156.8,
        667.2
      ],
      [
        154.8,
        668.8
      ],
      [
        153.2,
        670.8
      ],
      [
        152.0,
        673.0
      ],
      [
        151.2,
        675.5
      ],
      [
        151.0,
        678.0
      ],
      [
        151.0,
        736.6
      ],
      [
        151.1,
        737.9
      ],
      [
        151.2,
        739.2
      ],
      [
        151.6,
        740.4
      ],
      [
        152.0,
        741.6
      ],
      [
        152.5,
        742.7
      ],
      [
        153.2,
        743.8
      ],
      [
        154.0,
        744.9
      ],
      [
        154.8,
        745.8
      ],
      [
        253.2,
        844.2
      ],
      [
        254.0,
        845.1
      ],
      [
        254.8,
        846.2
      ],
      [
        255.5,
        847.3
      ],
      [
        256.0,
        848.4
      ],
      [
        256.4,
        849.6
      ],
      [
        256.8,
        850.8
      ],
      [
        256.9,
        852.1
      ],
      [
        257.0,
        853.4
      ],
      [
        257.0,
        1277.0
      ],
      [
        257.2,
        1279.5
      ],
      [
        258.0,
        1282.0
      ],
      [
        259.2,
        1284.2
      ],
      [
        260.8,
        1286.2
      ],
      [
        262.8,
        1287.8
      ],
      [
        265.0,
        1289.0
      ],
      [
        267.5,
        1289.8
      ],
      [
        270.0,
        1290.0
      ],
      [
        535.0,
        1290.0
      ],
      [
        537.5,
        1290.2
      ],
      [
        540.0,
        1291.0
      ],
      [
        542.2,
        1292.2
      ],
      [
        544.2,
        1293.8
      ],
      [
        545.8,
        1295.8
      ],
      [
        547.0,
        1298.0
      ],
      [
        547.8,
        1300.5
      ],
      [
        548.0,
        1303.0
      ],
      [
        548.0,
        1353.0
      ],
      [
        548.2,
        1355.5
      ],
      [
        549.0,
        1358.0
      ],
      [
        550.2,
        1360.2
      ],
      [
        551.8,
        1362.2
      ],
      [
        553.8,
        1363.8
      ],
      [
        556.0,
        1365.0
      ],
      [
        558.5,
        1365.8
      ],
      [
        561.0,
        1366.0
      ],
      [
        601.0,
        1366.0
      ],
      [
        603.5,
        1366.2
      ],
      [
        606.0,
        1367.0
      ],
      [
        608.2,
        1368.2
      ],
      [
        610.2,
        1369.8
      ],
      [
        611.8,
        1371.8
      ],
      [
        613.0,
        1374.0
      ],
      [
        613.8,
        1376.5
      ],
      [
        614.0,
        1379.0
      ],
      [
        614.0,
        1457.0
      ],
      [
        614.2,
        1459.5
      ],
      [
        615.0,
        1462.0
      ],
      [
        616.2,
        1464.2
      ],
      [
        617.8,
        1466.2
      ],
      [
        619.8,
        1467.8
      ],
      [
        622.0,
        1469.0
      ],
      [
        624.5,
        1469.8
      ],
      [
        627.0,
        1470.0
      ],
      [
        774.6,
        1470.0
      ],
      [
        775.9,
        1470.1
      ],
      [
        777.2,
        1470.2
      ],
      [
        778.4,
        1470.6
      ],
      [
        779.6,
        1471.0
      ],
      [
        780.7,
        1471.5
      ],
      [
        781.8,
        1472.2
      ],
      [
        782.9,
        1473.0
      ],
      [
        783.8,
        1473.8
      ],
      [
        825.2,
        1515.2
      ],
      [
        826.1,
        1516.0
      ],
      [
        827.2,
        1516.8
      ],
      [
        828.3,
        1517.5
      ],
      [
        829.4,
        1518.0
      ],
      [
        830.6,
        1518.4
      ],
      [
        831.8,
        1518.8
      ],
      [
        833.1,
        1518.9
      ],
      [
        834.4,
        1519.0
      ],
      [
        1015.0,
        1519.0
      ],
      [
        1020.8,
        1519.0
      ],
      [
        1021.8,
        1519.0
      ],
      [
        1022.8,
        1518.8
      ],
      [
        1023.7,
        1518.6
      ],
      [
        1024.7,
        1518.2
      ],
      [
        1025.6,
        1517.8
      ],
      [
        1026.4,
        1517.3
      ],
      [
        1027.2,
        1516.7
      ],
      [
        1028.0,
        1516.0
      ],
      [
        1316.0,
        1228.0
      ]
    ],
    "stops": [
      {
        "stationId": "cx-38",
        "dist": 0.0
      },
      {
        "stationId": "cx-39",
        "dist": 43.5
      },
      {
        "stationId": "cx-40",
        "dist": 126.1
      },
      {
        "stationId": "cx-41",
        "dist": 153.0
      },
      {
        "stationId": "cx-42",
        "dist": 259.6
      },
      {
        "stationId": "cx-43",
        "dist": 326.7
      },
      {
        "stationId": "cx-17",
        "dist": 391.0
      },
      {
        "stationId": "cx-46",
        "dist": 479.9
      },
      {
        "stationId": "cx-48",
        "dist": 541.0
      },
      {
        "stationId": "cx-50",
        "dist": 660.0
      },
      {
        "stationId": "cx-51",
        "dist": 721.0
      },
      {
        "stationId": "cx-55",
        "dist": 823.0
      },
      {
        "stationId": "cx-60",
        "dist": 1053.2
      },
      {
        "stationId": "cx-64",
        "dist": 1149.0
      },
      {
        "stationId": "cx-65",
        "dist": 1271.4
      },
      {
        "stationId": "cx-66",
        "dist": 1423.8
      },
      {
        "stationId": "cx-67",
        "dist": 1446.8
      },
      {
        "stationId": "cx-68",
        "dist": 1549.6
      },
      {
        "stationId": "cx-69",
        "dist": 1636.8
      },
      {
        "stationId": "cx-70",
        "dist": 1658.8
      },
      {
        "stationId": "cx-71",
        "dist": 1733.2
      },
      {
        "stationId": "cx-72",
        "dist": 1787.5
      },
      {
        "stationId": "cx-73",
        "dist": 1859.2
      },
      {
        "stationId": "cx-74",
        "dist": 1922.2
      },
      {
        "stationId": "cx-75",
        "dist": 1985.2
      },
      {
        "stationId": "cx-83",
        "dist": 2015.2
      },
      {
        "stationId": "cx-84",
        "dist": 2045.2
      },
      {
        "stationId": "cx-85",
        "dist": 2075.3
      },
      {
        "stationId": "cx-86",
        "dist": 2122.6
      },
      {
        "stationId": "cx-87",
        "dist": 2170.0
      },
      {
        "stationId": "cx-88",
        "dist": 2217.2
      },
      {
        "stationId": "cx-89",
        "dist": 2276.9
      },
      {
        "stationId": "cx-90",
        "dist": 2311.7
      },
      {
        "stationId": "cx-91",
        "dist": 2386.2
      },
      {
        "stationId": "cx-92",
        "dist": 2406.3
      }
    ]
  },
  {
    "id": "4",
    "badge": "4",
    "color": "#00934e",
    "textColor": "#FFFFFF",
    "dirA": "Uptown / Woodlawn",
    "dirB": "Brooklyn / Crown Hts-Utica Av",
    "totalLength": 1935.2,
    "polyline": [
      [
        404.0,
        185.0
      ],
      [
        404.0,
        489.6
      ],
      [
        404.1,
        490.9
      ],
      [
        404.2,
        492.2
      ],
      [
        404.6,
        493.4
      ],
      [
        405.0,
        494.6
      ],
      [
        405.5,
        495.7
      ],
      [
        406.2,
        496.8
      ],
      [
        407.0,
        497.9
      ],
      [
        407.8,
        498.8
      ],
      [
        453.2,
        544.2
      ],
      [
        454.0,
        545.1
      ],
      [
        454.8,
        546.2
      ],
      [
        455.5,
        547.3
      ],
      [
        456.0,
        548.4
      ],
      [
        456.4,
        549.6
      ],
      [
        456.8,
        550.8
      ],
      [
        456.9,
        552.1
      ],
      [
        457.0,
        553.4
      ],
      [
        457.0,
        1255.0
      ],
      [
        457.0,
        1436.0
      ],
      [
        457.2,
        1438.5
      ],
      [
        458.0,
        1441.0
      ],
      [
        459.2,
        1443.2
      ],
      [
        460.8,
        1445.2
      ],
      [
        462.8,
        1446.8
      ],
      [
        465.0,
        1448.0
      ],
      [
        467.5,
        1448.8
      ],
      [
        470.0,
        1449.0
      ],
      [
        752.6,
        1449.0
      ],
      [
        753.9,
        1449.1
      ],
      [
        755.2,
        1449.2
      ],
      [
        756.4,
        1449.6
      ],
      [
        757.6,
        1450.0
      ],
      [
        758.7,
        1450.5
      ],
      [
        759.8,
        1451.2
      ],
      [
        760.9,
        1452.0
      ],
      [
        761.8,
        1452.8
      ],
      [
        807.2,
        1498.2
      ],
      [
        808.1,
        1499.0
      ],
      [
        809.2,
        1499.8
      ],
      [
        810.3,
        1500.5
      ],
      [
        811.4,
        1501.0
      ],
      [
        812.6,
        1501.4
      ],
      [
        813.8,
        1501.8
      ],
      [
        815.1,
        1501.9
      ],
      [
        816.4,
        1502.0
      ],
      [
        1016.6,
        1502.0
      ],
      [
        1017.9,
        1501.9
      ],
      [
        1019.2,
        1501.8
      ],
      [
        1020.4,
        1501.4
      ],
      [
        1021.6,
        1501.0
      ],
      [
        1022.7,
        1500.5
      ],
      [
        1023.8,
        1499.8
      ],
      [
        1024.9,
        1499.0
      ],
      [
        1025.8,
        1498.2
      ],
      [
        1072.0,
        1452.0
      ]
    ],
    "stops": [
      {
        "stationId": "cx-93",
        "dist": 0.0
      },
      {
        "stationId": "cx-94",
        "dist": 25.6
      },
      {
        "stationId": "cx-95",
        "dist": 51.3
      },
      {
        "stationId": "cx-96",
        "dist": 92.8
      },
      {
        "stationId": "cx-97",
        "dist": 113.3
      },
      {
        "stationId": "cx-98",
        "dist": 133.6
      },
      {
        "stationId": "cx-99",
        "dist": 153.2
      },
      {
        "stationId": "cx-100",
        "dist": 170.5
      },
      {
        "stationId": "cx-101",
        "dist": 192.7
      },
      {
        "stationId": "cx-102",
        "dist": 213.1
      },
      {
        "stationId": "cx-103",
        "dist": 256.3
      },
      {
        "stationId": "cx-104",
        "dist": 281.9
      },
      {
        "stationId": "cx-37",
        "dist": 362.2
      },
      {
        "stationId": "cx-106",
        "dist": 376.6
      },
      {
        "stationId": "cx-150",
        "dist": 437.8
      },
      {
        "stationId": "cx-155",
        "dist": 535.8
      },
      {
        "stationId": "cx-158",
        "dist": 621.8
      },
      {
        "stationId": "cx-160",
        "dist": 729.8
      },
      {
        "stationId": "cx-164",
        "dist": 892.8
      },
      {
        "stationId": "cx-169",
        "dist": 1090.8
      },
      {
        "stationId": "cx-65",
        "dist": 1178.8
      },
      {
        "stationId": "cx-171",
        "dist": 1217.5
      },
      {
        "stationId": "cx-172",
        "dist": 1350.4
      },
      {
        "stationId": "cx-68",
        "dist": 1436.2
      },
      {
        "stationId": "cx-70",
        "dist": 1530.0
      },
      {
        "stationId": "cx-71",
        "dist": 1654.3
      },
      {
        "stationId": "cx-75",
        "dist": 1864.8
      },
      {
        "stationId": "cx-85",
        "dist": 1935.2
      }
    ]
  },
  {
    "id": "5",
    "badge": "5",
    "color": "#00934e",
    "textColor": "#FFFFFF",
    "dirA": "Bronx / Eastchester-Dyre Av",
    "dirB": "Brooklyn / Flatbush Av",
    "totalLength": 2215.3,
    "polyline": [
      [
        694.0,
        180.0
      ],
      [
        694.0,
        276.6
      ],
      [
        693.9,
        277.9
      ],
      [
        693.8,
        279.2
      ],
      [
        693.4,
        280.4
      ],
      [
        693.0,
        281.6
      ],
      [
        692.5,
        282.7
      ],
      [
        691.8,
        283.8
      ],
      [
        691.0,
        284.9
      ],
      [
        690.2,
        285.8
      ],
      [
        635.8,
        340.2
      ],
      [
        635.0,
        341.1
      ],
      [
        634.2,
        342.2
      ],
      [
        633.5,
        343.3
      ],
      [
        633.0,
        344.4
      ],
      [
        632.6,
        345.6
      ],
      [
        632.2,
        346.8
      ],
      [
        632.1,
        348.1
      ],
      [
        632.0,
        349.4
      ],
      [
        632.0,
        501.0
      ],
      [
        631.8,
        503.5
      ],
      [
        631.0,
        506.0
      ],
      [
        629.8,
        508.2
      ],
      [
        628.2,
        510.2
      ],
      [
        626.2,
        511.8
      ],
      [
        624.0,
        513.0
      ],
      [
        621.5,
        513.8
      ],
      [
        619.0,
        514.0
      ],
      [
        496.4,
        514.0
      ],
      [
        495.1,
        514.1
      ],
      [
        493.8,
        514.2
      ],
      [
        492.6,
        514.6
      ],
      [
        491.4,
        515.0
      ],
      [
        490.3,
        515.5
      ],
      [
        489.2,
        516.2
      ],
      [
        488.1,
        517.0
      ],
      [
        487.2,
        517.8
      ],
      [
        460.8,
        544.2
      ],
      [
        460.0,
        545.1
      ],
      [
        459.2,
        546.2
      ],
      [
        458.5,
        547.3
      ],
      [
        458.0,
        548.4
      ],
      [
        457.6,
        549.6
      ],
      [
        457.2,
        550.8
      ],
      [
        457.1,
        552.1
      ],
      [
        457.0,
        553.4
      ],
      [
        457.0,
        1255.0
      ],
      [
        457.0,
        1436.0
      ],
      [
        457.2,
        1438.5
      ],
      [
        458.0,
        1441.0
      ],
      [
        459.2,
        1443.2
      ],
      [
        460.8,
        1445.2
      ],
      [
        462.8,
        1446.8
      ],
      [
        465.0,
        1448.0
      ],
      [
        467.5,
        1448.8
      ],
      [
        470.0,
        1449.0
      ],
      [
        752.6,
        1449.0
      ],
      [
        753.9,
        1449.1
      ],
      [
        755.2,
        1449.2
      ],
      [
        756.4,
        1449.6
      ],
      [
        757.6,
        1450.0
      ],
      [
        758.7,
        1450.5
      ],
      [
        759.8,
        1451.2
      ],
      [
        760.9,
        1452.0
      ],
      [
        761.8,
        1452.8
      ],
      [
        807.2,
        1498.2
      ],
      [
        808.1,
        1499.0
      ],
      [
        809.2,
        1499.8
      ],
      [
        810.3,
        1500.5
      ],
      [
        811.4,
        1501.0
      ],
      [
        812.6,
        1501.4
      ],
      [
        813.8,
        1501.8
      ],
      [
        815.1,
        1501.9
      ],
      [
        816.4,
        1502.0
      ],
      [
        1016.6,
        1502.0
      ],
      [
        1017.9,
        1502.1
      ],
      [
        1019.2,
        1502.2
      ],
      [
        1020.4,
        1502.6
      ],
      [
        1021.6,
        1503.0
      ],
      [
        1022.7,
        1503.5
      ],
      [
        1023.8,
        1504.2
      ],
      [
        1024.9,
        1505.0
      ],
      [
        1025.8,
        1505.8
      ],
      [
        1159.0,
        1639.0
      ]
    ],
    "stops": [
      {
        "stationId": "cx-107",
        "dist": 0.0
      },
      {
        "stationId": "cx-108",
        "dist": 37.9
      },
      {
        "stationId": "cx-109",
        "dist": 78.2
      },
      {
        "stationId": "cx-110",
        "dist": 120.2
      },
      {
        "stationId": "cx-111",
        "dist": 165.5
      },
      {
        "stationId": "cx-28",
        "dist": 188.8
      },
      {
        "stationId": "cx-29",
        "dist": 216.1
      },
      {
        "stationId": "cx-30",
        "dist": 242.7
      },
      {
        "stationId": "cx-31",
        "dist": 262.2
      },
      {
        "stationId": "cx-32",
        "dist": 294.8
      },
      {
        "stationId": "cx-33",
        "dist": 319.5
      },
      {
        "stationId": "cx-34",
        "dist": 375.5
      },
      {
        "stationId": "cx-35",
        "dist": 397.5
      },
      {
        "stationId": "cx-36",
        "dist": 425.0
      },
      {
        "stationId": "cx-37",
        "dist": 525.2
      },
      {
        "stationId": "cx-106",
        "dist": 533.3
      },
      {
        "stationId": "cx-150",
        "dist": 594.9
      },
      {
        "stationId": "cx-155",
        "dist": 692.9
      },
      {
        "stationId": "cx-158",
        "dist": 778.9
      },
      {
        "stationId": "cx-160",
        "dist": 886.9
      },
      {
        "stationId": "cx-164",
        "dist": 1049.9
      },
      {
        "stationId": "cx-169",
        "dist": 1247.9
      },
      {
        "stationId": "cx-65",
        "dist": 1335.9
      },
      {
        "stationId": "cx-171",
        "dist": 1374.6
      },
      {
        "stationId": "cx-172",
        "dist": 1507.5
      },
      {
        "stationId": "cx-68",
        "dist": 1593.3
      },
      {
        "stationId": "cx-70",
        "dist": 1687.1
      },
      {
        "stationId": "cx-71",
        "dist": 1811.4
      },
      {
        "stationId": "cx-75",
        "dist": 2021.9
      },
      {
        "stationId": "cx-76",
        "dist": 2052.9
      },
      {
        "stationId": "cx-77",
        "dist": 2080.4
      },
      {
        "stationId": "cx-78",
        "dist": 2107.7
      },
      {
        "stationId": "cx-79",
        "dist": 2137.7
      },
      {
        "stationId": "cx-80",
        "dist": 2162.7
      },
      {
        "stationId": "cx-81",
        "dist": 2191.2
      },
      {
        "stationId": "cx-82",
        "dist": 2215.3
      }
    ]
  },
  {
    "id": "5-N",
    "badge": "5",
    "color": "#00934e",
    "textColor": "#FFFFFF",
    "dirA": "Bronx / Nereid Av",
    "dirB": "Brooklyn / Flatbush Av",
    "totalLength": 2210.8,
    "polyline": [
      [
        632.0,
        160.0
      ],
      [
        632.0,
        344.0
      ],
      [
        632.0,
        501.0
      ],
      [
        631.8,
        503.5
      ],
      [
        631.0,
        506.0
      ],
      [
        629.8,
        508.2
      ],
      [
        628.2,
        510.2
      ],
      [
        626.2,
        511.8
      ],
      [
        624.0,
        513.0
      ],
      [
        621.5,
        513.8
      ],
      [
        619.0,
        514.0
      ],
      [
        496.4,
        514.0
      ],
      [
        495.1,
        514.1
      ],
      [
        493.8,
        514.2
      ],
      [
        492.6,
        514.6
      ],
      [
        491.4,
        515.0
      ],
      [
        490.3,
        515.5
      ],
      [
        489.2,
        516.2
      ],
      [
        488.1,
        517.0
      ],
      [
        487.2,
        517.8
      ],
      [
        460.8,
        544.2
      ],
      [
        460.0,
        545.1
      ],
      [
        459.2,
        546.2
      ],
      [
        458.5,
        547.3
      ],
      [
        458.0,
        548.4
      ],
      [
        457.6,
        549.6
      ],
      [
        457.2,
        550.8
      ],
      [
        457.1,
        552.1
      ],
      [
        457.0,
        553.4
      ],
      [
        457.0,
        1255.0
      ],
      [
        457.0,
        1436.0
      ],
      [
        457.2,
        1438.5
      ],
      [
        458.0,
        1441.0
      ],
      [
        459.2,
        1443.2
      ],
      [
        460.8,
        1445.2
      ],
      [
        462.8,
        1446.8
      ],
      [
        465.0,
        1448.0
      ],
      [
        467.5,
        1448.8
      ],
      [
        470.0,
        1449.0
      ],
      [
        752.6,
        1449.0
      ],
      [
        753.9,
        1449.1
      ],
      [
        755.2,
        1449.2
      ],
      [
        756.4,
        1449.6
      ],
      [
        757.6,
        1450.0
      ],
      [
        758.7,
        1450.5
      ],
      [
        759.8,
        1451.2
      ],
      [
        760.9,
        1452.0
      ],
      [
        761.8,
        1452.8
      ],
      [
        807.2,
        1498.2
      ],
      [
        808.1,
        1499.0
      ],
      [
        809.2,
        1499.8
      ],
      [
        810.3,
        1500.5
      ],
      [
        811.4,
        1501.0
      ],
      [
        812.6,
        1501.4
      ],
      [
        813.8,
        1501.8
      ],
      [
        815.1,
        1501.9
      ],
      [
        816.4,
        1502.0
      ],
      [
        1016.6,
        1502.0
      ],
      [
        1017.9,
        1502.1
      ],
      [
        1019.2,
        1502.2
      ],
      [
        1020.4,
        1502.6
      ],
      [
        1021.6,
        1503.0
      ],
      [
        1022.7,
        1503.5
      ],
      [
        1023.8,
        1504.2
      ],
      [
        1024.9,
        1505.0
      ],
      [
        1025.8,
        1505.8
      ],
      [
        1159.0,
        1639.0
      ]
    ],
    "stops": [
      {
        "stationId": "cx-19",
        "dist": 0.0
      },
      {
        "stationId": "cx-20",
        "dist": 20.4
      },
      {
        "stationId": "cx-21",
        "dist": 57.5
      },
      {
        "stationId": "cx-22",
        "dist": 77.7
      },
      {
        "stationId": "cx-23",
        "dist": 97.9
      },
      {
        "stationId": "cx-24",
        "dist": 117.8
      },
      {
        "stationId": "cx-25",
        "dist": 138.3
      },
      {
        "stationId": "cx-26",
        "dist": 151.6
      },
      {
        "stationId": "cx-27",
        "dist": 164.9
      },
      {
        "stationId": "cx-28",
        "dist": 184.0
      },
      {
        "stationId": "cx-29",
        "dist": 211.5
      },
      {
        "stationId": "cx-30",
        "dist": 238.1
      },
      {
        "stationId": "cx-31",
        "dist": 257.6
      },
      {
        "stationId": "cx-32",
        "dist": 290.2
      },
      {
        "stationId": "cx-33",
        "dist": 314.9
      },
      {
        "stationId": "cx-34",
        "dist": 370.9
      },
      {
        "stationId": "cx-35",
        "dist": 392.9
      },
      {
        "stationId": "cx-36",
        "dist": 420.4
      },
      {
        "stationId": "cx-37",
        "dist": 520.7
      },
      {
        "stationId": "cx-106",
        "dist": 528.7
      },
      {
        "stationId": "cx-150",
        "dist": 590.4
      },
      {
        "stationId": "cx-155",
        "dist": 688.4
      },
      {
        "stationId": "cx-158",
        "dist": 774.4
      },
      {
        "stationId": "cx-160",
        "dist": 882.4
      },
      {
        "stationId": "cx-164",
        "dist": 1045.4
      },
      {
        "stationId": "cx-169",
        "dist": 1243.4
      },
      {
        "stationId": "cx-65",
        "dist": 1331.4
      },
      {
        "stationId": "cx-171",
        "dist": 1370.1
      },
      {
        "stationId": "cx-172",
        "dist": 1503.0
      },
      {
        "stationId": "cx-68",
        "dist": 1588.8
      },
      {
        "stationId": "cx-70",
        "dist": 1682.6
      },
      {
        "stationId": "cx-71",
        "dist": 1806.9
      },
      {
        "stationId": "cx-75",
        "dist": 2017.3
      },
      {
        "stationId": "cx-76",
        "dist": 2048.3
      },
      {
        "stationId": "cx-77",
        "dist": 2075.9
      },
      {
        "stationId": "cx-78",
        "dist": 2103.2
      },
      {
        "stationId": "cx-79",
        "dist": 2133.1
      },
      {
        "stationId": "cx-80",
        "dist": 2158.2
      },
      {
        "stationId": "cx-81",
        "dist": 2186.6
      },
      {
        "stationId": "cx-82",
        "dist": 2210.8
      }
    ]
  },
  {
    "id": "6",
    "badge": "6",
    "color": "#00934e",
    "textColor": "#FFFFFF",
    "dirA": "Bronx / Pelham Bay Park",
    "dirB": "Manhattan / Brooklyn Bridge",
    "totalLength": 1346.2,
    "polyline": [
      [
        898.0,
        232.0
      ],
      [
        712.8,
        417.2
      ],
      [
        712.0,
        418.1
      ],
      [
        711.2,
        419.2
      ],
      [
        710.5,
        420.3
      ],
      [
        710.0,
        421.4
      ],
      [
        709.6,
        422.6
      ],
      [
        709.2,
        423.8
      ],
      [
        709.1,
        425.1
      ],
      [
        709.0,
        426.4
      ],
      [
        709.0,
        530.0
      ],
      [
        708.8,
        532.5
      ],
      [
        708.0,
        535.0
      ],
      [
        706.8,
        537.2
      ],
      [
        705.2,
        539.2
      ],
      [
        703.2,
        540.8
      ],
      [
        701.0,
        542.0
      ],
      [
        698.5,
        542.8
      ],
      [
        696.0,
        543.0
      ],
      [
        459.1,
        543.0
      ],
      [
        458.3,
        543.2
      ],
      [
        457.6,
        543.6
      ],
      [
        457.2,
        544.3
      ],
      [
        457.0,
        545.1
      ],
      [
        457.0,
        548.0
      ],
      [
        457.0,
        1255.0
      ]
    ],
    "stops": [
      {
        "stationId": "cx-132",
        "dist": 0.0
      },
      {
        "stationId": "cx-133",
        "dist": 54.0
      },
      {
        "stationId": "cx-134",
        "dist": 72.0
      },
      {
        "stationId": "cx-135",
        "dist": 106.5
      },
      {
        "stationId": "cx-136",
        "dist": 142.0
      },
      {
        "stationId": "cx-137",
        "dist": 177.5
      },
      {
        "stationId": "cx-138",
        "dist": 213.1
      },
      {
        "stationId": "cx-139",
        "dist": 248.6
      },
      {
        "stationId": "cx-140",
        "dist": 284.1
      },
      {
        "stationId": "cx-141",
        "dist": 319.6
      },
      {
        "stationId": "cx-142",
        "dist": 355.1
      },
      {
        "stationId": "cx-143",
        "dist": 390.6
      },
      {
        "stationId": "cx-144",
        "dist": 426.1
      },
      {
        "stationId": "cx-145",
        "dist": 461.6
      },
      {
        "stationId": "cx-146",
        "dist": 497.1
      },
      {
        "stationId": "cx-147",
        "dist": 532.6
      },
      {
        "stationId": "cx-148",
        "dist": 568.1
      },
      {
        "stationId": "cx-149",
        "dist": 603.7
      },
      {
        "stationId": "cx-150",
        "dist": 693.2
      },
      {
        "stationId": "cx-151",
        "dist": 712.8
      },
      {
        "stationId": "cx-152",
        "dist": 732.4
      },
      {
        "stationId": "cx-153",
        "dist": 752.0
      },
      {
        "stationId": "cx-154",
        "dist": 771.6
      },
      {
        "stationId": "cx-155",
        "dist": 791.2
      },
      {
        "stationId": "cx-156",
        "dist": 819.9
      },
      {
        "stationId": "cx-157",
        "dist": 848.5
      },
      {
        "stationId": "cx-158",
        "dist": 877.2
      },
      {
        "stationId": "cx-159",
        "dist": 931.2
      },
      {
        "stationId": "cx-160",
        "dist": 985.2
      },
      {
        "stationId": "cx-161",
        "dist": 1054.5
      },
      {
        "stationId": "cx-162",
        "dist": 1078.6
      },
      {
        "stationId": "cx-163",
        "dist": 1107.4
      },
      {
        "stationId": "cx-164",
        "dist": 1148.2
      },
      {
        "stationId": "cx-165",
        "dist": 1169.8
      },
      {
        "stationId": "cx-166",
        "dist": 1226.2
      },
      {
        "stationId": "cx-167",
        "dist": 1251.9
      },
      {
        "stationId": "cx-168",
        "dist": 1289.2
      },
      {
        "stationId": "cx-169",
        "dist": 1346.2
      }
    ]
  },
  {
    "id": "7",
    "badge": "7",
    "color": "#af3791",
    "textColor": "#FFFFFF",
    "dirA": "Queens / Flushing-Main St",
    "dirB": "Manhattan / 34 St-Hudson Yards",
    "totalLength": 1226.2,
    "polyline": [
      [
        1092.0,
        538.0
      ],
      [
        828.8,
        801.2
      ],
      [
        827.9,
        802.0
      ],
      [
        826.8,
        802.8
      ],
      [
        825.7,
        803.5
      ],
      [
        824.6,
        804.0
      ],
      [
        823.4,
        804.4
      ],
      [
        822.2,
        804.8
      ],
      [
        820.9,
        804.9
      ],
      [
        819.6,
        805.0
      ],
      [
        745.4,
        805.0
      ],
      [
        744.1,
        805.1
      ],
      [
        742.8,
        805.2
      ],
      [
        741.6,
        805.6
      ],
      [
        740.4,
        806.0
      ],
      [
        739.3,
        806.5
      ],
      [
        738.2,
        807.2
      ],
      [
        737.1,
        808.0
      ],
      [
        736.2,
        808.8
      ],
      [
        654.8,
        890.2
      ],
      [
        653.9,
        891.0
      ],
      [
        652.8,
        891.8
      ],
      [
        651.7,
        892.5
      ],
      [
        650.6,
        893.0
      ],
      [
        649.4,
        893.4
      ],
      [
        648.2,
        893.8
      ],
      [
        646.9,
        893.9
      ],
      [
        645.6,
        894.0
      ],
      [
        127.0,
        894.0
      ],
      [
        124.5,
        894.2
      ],
      [
        122.0,
        895.0
      ],
      [
        119.8,
        896.2
      ],
      [
        117.8,
        897.8
      ],
      [
        116.2,
        899.8
      ],
      [
        115.0,
        902.0
      ],
      [
        114.2,
        904.5
      ],
      [
        114.0,
        907.0
      ],
      [
        114.0,
        1002.0
      ]
    ],
    "stops": [
      {
        "stationId": "cx-184",
        "dist": 0.0
      },
      {
        "stationId": "cx-185",
        "dist": 35.2
      },
      {
        "stationId": "cx-186",
        "dist": 88.7
      },
      {
        "stationId": "cx-187",
        "dist": 129.8
      },
      {
        "stationId": "cx-188",
        "dist": 147.8
      },
      {
        "stationId": "cx-189",
        "dist": 184.7
      },
      {
        "stationId": "cx-190",
        "dist": 210.9
      },
      {
        "stationId": "cx-191",
        "dist": 246.1
      },
      {
        "stationId": "cx-192",
        "dist": 289.2
      },
      {
        "stationId": "cx-193",
        "dist": 313.4
      },
      {
        "stationId": "cx-194",
        "dist": 344.4
      },
      {
        "stationId": "cx-195",
        "dist": 398.4
      },
      {
        "stationId": "cx-196",
        "dist": 437.2
      },
      {
        "stationId": "cx-197",
        "dist": 463.4
      },
      {
        "stationId": "cx-198",
        "dist": 499.7
      },
      {
        "stationId": "cx-199",
        "dist": 577.4
      },
      {
        "stationId": "cx-200",
        "dist": 645.2
      },
      {
        "stationId": "cx-201",
        "dist": 713.0
      },
      {
        "stationId": "cx-160",
        "dist": 780.8
      },
      {
        "stationId": "cx-202",
        "dist": 886.8
      },
      {
        "stationId": "cx-50",
        "dist": 965.8
      },
      {
        "stationId": "cx-204",
        "dist": 1226.2
      }
    ]
  },
  {
    "id": "A",
    "badge": "A",
    "color": "#0078c6",
    "textColor": "#FFFFFF",
    "dirA": "Uptown / Inwood-207 St",
    "dirB": "Queens / Far Rockaway",
    "totalLength": 3081.8,
    "polyline": [
      [
        97.0,
        310.0
      ],
      [
        97.0,
        416.6
      ],
      [
        97.1,
        417.9
      ],
      [
        97.2,
        419.2
      ],
      [
        97.6,
        420.4
      ],
      [
        98.0,
        421.6
      ],
      [
        98.5,
        422.7
      ],
      [
        99.2,
        423.8
      ],
      [
        100.0,
        424.9
      ],
      [
        100.8,
        425.8
      ],
      [
        185.2,
        510.2
      ],
      [
        186.0,
        511.1
      ],
      [
        186.8,
        512.2
      ],
      [
        187.5,
        513.3
      ],
      [
        188.0,
        514.4
      ],
      [
        188.4,
        515.6
      ],
      [
        188.8,
        516.8
      ],
      [
        188.9,
        518.1
      ],
      [
        189.0,
        519.4
      ],
      [
        189.0,
        777.7
      ],
      [
        189.0,
        778.2
      ],
      [
        192.0,
        839.7
      ],
      [
        192.0,
        840.2
      ],
      [
        192.0,
        1092.0
      ],
      [
        192.2,
        1094.5
      ],
      [
        193.0,
        1097.0
      ],
      [
        194.2,
        1099.2
      ],
      [
        195.8,
        1101.2
      ],
      [
        197.8,
        1102.8
      ],
      [
        200.0,
        1104.0
      ],
      [
        202.5,
        1104.8
      ],
      [
        205.0,
        1105.0
      ],
      [
        307.0,
        1105.0
      ],
      [
        309.5,
        1105.2
      ],
      [
        312.0,
        1106.0
      ],
      [
        314.2,
        1107.2
      ],
      [
        316.2,
        1108.8
      ],
      [
        317.8,
        1110.8
      ],
      [
        319.0,
        1113.0
      ],
      [
        319.8,
        1115.5
      ],
      [
        320.0,
        1118.0
      ],
      [
        320.0,
        1318.0
      ],
      [
        320.0,
        1332.5
      ],
      [
        320.2,
        1334.5
      ],
      [
        320.8,
        1336.5
      ],
      [
        321.8,
        1338.3
      ],
      [
        323.1,
        1339.9
      ],
      [
        324.7,
        1341.2
      ],
      [
        326.5,
        1342.2
      ],
      [
        328.5,
        1342.8
      ],
      [
        330.5,
        1343.0
      ],
      [
        645.0,
        1343.0
      ],
      [
        647.5,
        1343.2
      ],
      [
        650.0,
        1344.0
      ],
      [
        652.2,
        1345.2
      ],
      [
        654.2,
        1346.8
      ],
      [
        655.8,
        1348.8
      ],
      [
        657.0,
        1351.0
      ],
      [
        657.8,
        1353.5
      ],
      [
        658.0,
        1356.0
      ],
      [
        658.0,
        1505.0
      ],
      [
        658.2,
        1507.5
      ],
      [
        659.0,
        1510.0
      ],
      [
        660.2,
        1512.2
      ],
      [
        661.8,
        1514.2
      ],
      [
        663.8,
        1515.8
      ],
      [
        666.0,
        1517.0
      ],
      [
        668.5,
        1517.8
      ],
      [
        671.0,
        1518.0
      ],
      [
        716.6,
        1518.0
      ],
      [
        717.9,
        1517.9
      ],
      [
        719.2,
        1517.8
      ],
      [
        720.4,
        1517.4
      ],
      [
        721.6,
        1517.0
      ],
      [
        722.7,
        1516.5
      ],
      [
        723.8,
        1515.8
      ],
      [
        724.9,
        1515.0
      ],
      [
        725.8,
        1514.2
      ],
      [
        802.2,
        1437.8
      ],
      [
        803.1,
        1437.0
      ],
      [
        804.2,
        1436.2
      ],
      [
        805.3,
        1435.5
      ],
      [
        806.4,
        1435.0
      ],
      [
        807.6,
        1434.6
      ],
      [
        808.8,
        1434.2
      ],
      [
        810.1,
        1434.1
      ],
      [
        811.4,
        1434.0
      ],
      [
        899.6,
        1434.0
      ],
      [
        900.9,
        1433.9
      ],
      [
        902.2,
        1433.8
      ],
      [
        903.4,
        1433.4
      ],
      [
        904.6,
        1433.0
      ],
      [
        905.7,
        1432.5
      ],
      [
        906.8,
        1431.8
      ],
      [
        907.9,
        1431.0
      ],
      [
        908.8,
        1430.2
      ],
      [
        1200.0,
        1139.0
      ],
      [
        1275.8,
        1063.2
      ],
      [
        1277.8,
        1061.6
      ],
      [
        1280.0,
        1060.4
      ],
      [
        1282.5,
        1059.6
      ],
      [
        1285.0,
        1059.4
      ],
      [
        1287.5,
        1059.6
      ],
      [
        1290.0,
        1060.4
      ],
      [
        1292.2,
        1061.6
      ],
      [
        1294.2,
        1063.2
      ],
      [
        1485.0,
        1254.0
      ],
      [
        1535.8,
        1304.8
      ],
      [
        1538.9,
        1307.1
      ],
      [
        1542.5,
        1308.4
      ],
      [
        1546.3,
        1308.6
      ],
      [
        1550.0,
        1307.6
      ],
      [
        1553.2,
        1305.7
      ],
      [
        1555.8,
        1302.8
      ],
      [
        1557.4,
        1299.4
      ],
      [
        1558.0,
        1295.6
      ],
      [
        1558.0,
        1095.0
      ]
    ],
    "stops": [
      {
        "stationId": "cx-205",
        "dist": 0.0
      },
      {
        "stationId": "cx-206",
        "dist": 57.1
      },
      {
        "stationId": "cx-207",
        "dist": 76.0
      },
      {
        "stationId": "cx-208",
        "dist": 145.0
      },
      {
        "stationId": "cx-209",
        "dist": 193.2
      },
      {
        "stationId": "cx-9",
        "dist": 241.3
      },
      {
        "stationId": "cx-213",
        "dist": 272.0
      },
      {
        "stationId": "cx-215",
        "dist": 329.0
      },
      {
        "stationId": "cx-48",
        "dist": 536.5
      },
      {
        "stationId": "cx-238",
        "dist": 621.1
      },
      {
        "stationId": "cx-239",
        "dist": 682.1
      },
      {
        "stationId": "cx-241",
        "dist": 784.1
      },
      {
        "stationId": "cx-242",
        "dist": 879.5
      },
      {
        "stationId": "cx-244",
        "dist": 1048.9
      },
      {
        "stationId": "cx-245",
        "dist": 1161.9
      },
      {
        "stationId": "cx-65",
        "dist": 1361.3
      },
      {
        "stationId": "cx-248",
        "dist": 1497.9
      },
      {
        "stationId": "cx-249",
        "dist": 1584.7
      },
      {
        "stationId": "cx-250",
        "dist": 1676.7
      },
      {
        "stationId": "cx-254",
        "dist": 2069.6
      },
      {
        "stationId": "cx-256",
        "dist": 2152.6
      },
      {
        "stationId": "cx-259",
        "dist": 2257.0
      },
      {
        "stationId": "cx-263",
        "dist": 2381.4
      },
      {
        "stationId": "cx-264",
        "dist": 2411.4
      },
      {
        "stationId": "cx-265",
        "dist": 2441.5
      },
      {
        "stationId": "cx-266",
        "dist": 2471.6
      },
      {
        "stationId": "cx-267",
        "dist": 2498.8
      },
      {
        "stationId": "cx-271",
        "dist": 2566.7
      },
      {
        "stationId": "cx-272",
        "dist": 2637.4
      },
      {
        "stationId": "cx-273",
        "dist": 2708.1
      },
      {
        "stationId": "cx-274",
        "dist": 2778.8
      },
      {
        "stationId": "cx-275",
        "dist": 2829.3
      },
      {
        "stationId": "cx-276",
        "dist": 2879.8
      },
      {
        "stationId": "cx-277",
        "dist": 2930.3
      },
      {
        "stationId": "cx-278",
        "dist": 2980.8
      },
      {
        "stationId": "cx-279",
        "dist": 3031.3
      },
      {
        "stationId": "cx-280",
        "dist": 3081.8
      }
    ]
  },
  {
    "id": "A-L",
    "badge": "A",
    "color": "#0078c6",
    "textColor": "#FFFFFF",
    "dirA": "Uptown / Inwood-207 St",
    "dirB": "Queens / Lefferts Blvd",
    "totalLength": 2647.3,
    "polyline": [
      [
        97.0,
        310.0
      ],
      [
        97.0,
        416.6
      ],
      [
        97.1,
        417.9
      ],
      [
        97.2,
        419.2
      ],
      [
        97.6,
        420.4
      ],
      [
        98.0,
        421.6
      ],
      [
        98.5,
        422.7
      ],
      [
        99.2,
        423.8
      ],
      [
        100.0,
        424.9
      ],
      [
        100.8,
        425.8
      ],
      [
        185.2,
        510.2
      ],
      [
        186.0,
        511.1
      ],
      [
        186.8,
        512.2
      ],
      [
        187.5,
        513.3
      ],
      [
        188.0,
        514.4
      ],
      [
        188.4,
        515.6
      ],
      [
        188.8,
        516.8
      ],
      [
        188.9,
        518.1
      ],
      [
        189.0,
        519.4
      ],
      [
        189.0,
        777.7
      ],
      [
        189.0,
        778.2
      ],
      [
        192.0,
        839.7
      ],
      [
        192.0,
        840.2
      ],
      [
        192.0,
        1092.0
      ],
      [
        192.2,
        1094.5
      ],
      [
        193.0,
        1097.0
      ],
      [
        194.2,
        1099.2
      ],
      [
        195.8,
        1101.2
      ],
      [
        197.8,
        1102.8
      ],
      [
        200.0,
        1104.0
      ],
      [
        202.5,
        1104.8
      ],
      [
        205.0,
        1105.0
      ],
      [
        307.0,
        1105.0
      ],
      [
        309.5,
        1105.2
      ],
      [
        312.0,
        1106.0
      ],
      [
        314.2,
        1107.2
      ],
      [
        316.2,
        1108.8
      ],
      [
        317.8,
        1110.8
      ],
      [
        319.0,
        1113.0
      ],
      [
        319.8,
        1115.5
      ],
      [
        320.0,
        1118.0
      ],
      [
        320.0,
        1318.0
      ],
      [
        320.0,
        1332.5
      ],
      [
        320.2,
        1334.5
      ],
      [
        320.8,
        1336.5
      ],
      [
        321.8,
        1338.3
      ],
      [
        323.1,
        1339.9
      ],
      [
        324.7,
        1341.2
      ],
      [
        326.5,
        1342.2
      ],
      [
        328.5,
        1342.8
      ],
      [
        330.5,
        1343.0
      ],
      [
        645.0,
        1343.0
      ],
      [
        647.5,
        1343.2
      ],
      [
        650.0,
        1344.0
      ],
      [
        652.2,
        1345.2
      ],
      [
        654.2,
        1346.8
      ],
      [
        655.8,
        1348.8
      ],
      [
        657.0,
        1351.0
      ],
      [
        657.8,
        1353.5
      ],
      [
        658.0,
        1356.0
      ],
      [
        658.0,
        1505.0
      ],
      [
        658.2,
        1507.5
      ],
      [
        659.0,
        1510.0
      ],
      [
        660.2,
        1512.2
      ],
      [
        661.8,
        1514.2
      ],
      [
        663.8,
        1515.8
      ],
      [
        666.0,
        1517.0
      ],
      [
        668.5,
        1517.8
      ],
      [
        671.0,
        1518.0
      ],
      [
        716.6,
        1518.0
      ],
      [
        717.9,
        1517.9
      ],
      [
        719.2,
        1517.8
      ],
      [
        720.4,
        1517.4
      ],
      [
        721.6,
        1517.0
      ],
      [
        722.7,
        1516.5
      ],
      [
        723.8,
        1515.8
      ],
      [
        724.9,
        1515.0
      ],
      [
        725.8,
        1514.2
      ],
      [
        802.2,
        1437.8
      ],
      [
        803.1,
        1437.0
      ],
      [
        804.2,
        1436.2
      ],
      [
        805.3,
        1435.5
      ],
      [
        806.4,
        1435.0
      ],
      [
        807.6,
        1434.6
      ],
      [
        808.8,
        1434.2
      ],
      [
        810.1,
        1434.1
      ],
      [
        811.4,
        1434.0
      ],
      [
        899.6,
        1434.0
      ],
      [
        900.9,
        1433.9
      ],
      [
        902.2,
        1433.8
      ],
      [
        903.4,
        1433.4
      ],
      [
        904.6,
        1433.0
      ],
      [
        905.7,
        1432.5
      ],
      [
        906.8,
        1431.8
      ],
      [
        907.9,
        1431.0
      ],
      [
        908.8,
        1430.2
      ],
      [
        1200.0,
        1139.0
      ],
      [
        1285.0,
        1054.0
      ],
      [
        1388.0,
        951.0
      ]
    ],
    "stops": [
      {
        "stationId": "cx-205",
        "dist": 0.0
      },
      {
        "stationId": "cx-206",
        "dist": 57.1
      },
      {
        "stationId": "cx-207",
        "dist": 76.0
      },
      {
        "stationId": "cx-208",
        "dist": 145.0
      },
      {
        "stationId": "cx-209",
        "dist": 193.2
      },
      {
        "stationId": "cx-9",
        "dist": 241.3
      },
      {
        "stationId": "cx-213",
        "dist": 272.0
      },
      {
        "stationId": "cx-215",
        "dist": 329.0
      },
      {
        "stationId": "cx-48",
        "dist": 536.5
      },
      {
        "stationId": "cx-238",
        "dist": 621.1
      },
      {
        "stationId": "cx-239",
        "dist": 682.1
      },
      {
        "stationId": "cx-241",
        "dist": 784.1
      },
      {
        "stationId": "cx-242",
        "dist": 879.5
      },
      {
        "stationId": "cx-244",
        "dist": 1048.9
      },
      {
        "stationId": "cx-245",
        "dist": 1161.9
      },
      {
        "stationId": "cx-65",
        "dist": 1361.3
      },
      {
        "stationId": "cx-248",
        "dist": 1497.9
      },
      {
        "stationId": "cx-249",
        "dist": 1584.7
      },
      {
        "stationId": "cx-250",
        "dist": 1676.7
      },
      {
        "stationId": "cx-254",
        "dist": 2069.6
      },
      {
        "stationId": "cx-256",
        "dist": 2152.6
      },
      {
        "stationId": "cx-259",
        "dist": 2257.0
      },
      {
        "stationId": "cx-263",
        "dist": 2381.4
      },
      {
        "stationId": "cx-264",
        "dist": 2411.4
      },
      {
        "stationId": "cx-265",
        "dist": 2441.5
      },
      {
        "stationId": "cx-266",
        "dist": 2471.6
      },
      {
        "stationId": "cx-267",
        "dist": 2501.6
      },
      {
        "stationId": "cx-268",
        "dist": 2550.1
      },
      {
        "stationId": "cx-269",
        "dist": 2598.8
      },
      {
        "stationId": "cx-270",
        "dist": 2647.3
      }
    ]
  },
  {
    "id": "A-RP",
    "badge": "A",
    "color": "#0078c6",
    "textColor": "#FFFFFF",
    "dirA": "Uptown / Inwood-207 St",
    "dirB": "Queens / Rockaway Park",
    "totalLength": 3047.6,
    "polyline": [
      [
        97.0,
        310.0
      ],
      [
        97.0,
        416.6
      ],
      [
        97.1,
        417.9
      ],
      [
        97.2,
        419.2
      ],
      [
        97.6,
        420.4
      ],
      [
        98.0,
        421.6
      ],
      [
        98.5,
        422.7
      ],
      [
        99.2,
        423.8
      ],
      [
        100.0,
        424.9
      ],
      [
        100.8,
        425.8
      ],
      [
        185.2,
        510.2
      ],
      [
        186.0,
        511.1
      ],
      [
        186.8,
        512.2
      ],
      [
        187.5,
        513.3
      ],
      [
        188.0,
        514.4
      ],
      [
        188.4,
        515.6
      ],
      [
        188.8,
        516.8
      ],
      [
        188.9,
        518.1
      ],
      [
        189.0,
        519.4
      ],
      [
        189.0,
        777.7
      ],
      [
        189.0,
        778.2
      ],
      [
        192.0,
        839.7
      ],
      [
        192.0,
        840.2
      ],
      [
        192.0,
        1092.0
      ],
      [
        192.2,
        1094.5
      ],
      [
        193.0,
        1097.0
      ],
      [
        194.2,
        1099.2
      ],
      [
        195.8,
        1101.2
      ],
      [
        197.8,
        1102.8
      ],
      [
        200.0,
        1104.0
      ],
      [
        202.5,
        1104.8
      ],
      [
        205.0,
        1105.0
      ],
      [
        307.0,
        1105.0
      ],
      [
        309.5,
        1105.2
      ],
      [
        312.0,
        1106.0
      ],
      [
        314.2,
        1107.2
      ],
      [
        316.2,
        1108.8
      ],
      [
        317.8,
        1110.8
      ],
      [
        319.0,
        1113.0
      ],
      [
        319.8,
        1115.5
      ],
      [
        320.0,
        1118.0
      ],
      [
        320.0,
        1318.0
      ],
      [
        320.0,
        1332.5
      ],
      [
        320.2,
        1334.5
      ],
      [
        320.8,
        1336.5
      ],
      [
        321.8,
        1338.3
      ],
      [
        323.1,
        1339.9
      ],
      [
        324.7,
        1341.2
      ],
      [
        326.5,
        1342.2
      ],
      [
        328.5,
        1342.8
      ],
      [
        330.5,
        1343.0
      ],
      [
        645.0,
        1343.0
      ],
      [
        647.5,
        1343.2
      ],
      [
        650.0,
        1344.0
      ],
      [
        652.2,
        1345.2
      ],
      [
        654.2,
        1346.8
      ],
      [
        655.8,
        1348.8
      ],
      [
        657.0,
        1351.0
      ],
      [
        657.8,
        1353.5
      ],
      [
        658.0,
        1356.0
      ],
      [
        658.0,
        1505.0
      ],
      [
        658.2,
        1507.5
      ],
      [
        659.0,
        1510.0
      ],
      [
        660.2,
        1512.2
      ],
      [
        661.8,
        1514.2
      ],
      [
        663.8,
        1515.8
      ],
      [
        666.0,
        1517.0
      ],
      [
        668.5,
        1517.8
      ],
      [
        671.0,
        1518.0
      ],
      [
        716.6,
        1518.0
      ],
      [
        717.9,
        1517.9
      ],
      [
        719.2,
        1517.8
      ],
      [
        720.4,
        1517.4
      ],
      [
        721.6,
        1517.0
      ],
      [
        722.7,
        1516.5
      ],
      [
        723.8,
        1515.8
      ],
      [
        724.9,
        1515.0
      ],
      [
        725.8,
        1514.2
      ],
      [
        802.2,
        1437.8
      ],
      [
        803.1,
        1437.0
      ],
      [
        804.2,
        1436.2
      ],
      [
        805.3,
        1435.5
      ],
      [
        806.4,
        1435.0
      ],
      [
        807.6,
        1434.6
      ],
      [
        808.8,
        1434.2
      ],
      [
        810.1,
        1434.1
      ],
      [
        811.4,
        1434.0
      ],
      [
        899.6,
        1434.0
      ],
      [
        900.9,
        1433.9
      ],
      [
        902.2,
        1433.8
      ],
      [
        903.4,
        1433.4
      ],
      [
        904.6,
        1433.0
      ],
      [
        905.7,
        1432.5
      ],
      [
        906.8,
        1431.8
      ],
      [
        907.9,
        1431.0
      ],
      [
        908.8,
        1430.2
      ],
      [
        1200.0,
        1139.0
      ],
      [
        1275.8,
        1063.2
      ],
      [
        1277.8,
        1061.6
      ],
      [
        1280.0,
        1060.4
      ],
      [
        1282.5,
        1059.6
      ],
      [
        1285.0,
        1059.4
      ],
      [
        1287.5,
        1059.6
      ],
      [
        1290.0,
        1060.4
      ],
      [
        1292.2,
        1061.6
      ],
      [
        1294.2,
        1063.2
      ],
      [
        1485.0,
        1254.0
      ],
      [
        1548.8,
        1317.8
      ],
      [
        1550.4,
        1319.8
      ],
      [
        1551.6,
        1322.0
      ],
      [
        1552.4,
        1324.5
      ],
      [
        1552.6,
        1327.0
      ],
      [
        1552.4,
        1329.5
      ],
      [
        1551.6,
        1332.0
      ],
      [
        1550.4,
        1334.2
      ],
      [
        1548.8,
        1336.2
      ],
      [
        1437.0,
        1448.0
      ]
    ],
    "stops": [
      {
        "stationId": "cx-205",
        "dist": 0.0
      },
      {
        "stationId": "cx-206",
        "dist": 57.1
      },
      {
        "stationId": "cx-207",
        "dist": 76.0
      },
      {
        "stationId": "cx-208",
        "dist": 145.0
      },
      {
        "stationId": "cx-209",
        "dist": 193.2
      },
      {
        "stationId": "cx-9",
        "dist": 241.3
      },
      {
        "stationId": "cx-213",
        "dist": 272.0
      },
      {
        "stationId": "cx-215",
        "dist": 329.0
      },
      {
        "stationId": "cx-48",
        "dist": 536.5
      },
      {
        "stationId": "cx-238",
        "dist": 621.1
      },
      {
        "stationId": "cx-239",
        "dist": 682.1
      },
      {
        "stationId": "cx-241",
        "dist": 784.1
      },
      {
        "stationId": "cx-242",
        "dist": 879.5
      },
      {
        "stationId": "cx-244",
        "dist": 1048.9
      },
      {
        "stationId": "cx-245",
        "dist": 1161.9
      },
      {
        "stationId": "cx-65",
        "dist": 1361.3
      },
      {
        "stationId": "cx-248",
        "dist": 1497.9
      },
      {
        "stationId": "cx-249",
        "dist": 1584.7
      },
      {
        "stationId": "cx-250",
        "dist": 1676.7
      },
      {
        "stationId": "cx-254",
        "dist": 2069.6
      },
      {
        "stationId": "cx-256",
        "dist": 2152.6
      },
      {
        "stationId": "cx-259",
        "dist": 2257.0
      },
      {
        "stationId": "cx-263",
        "dist": 2381.4
      },
      {
        "stationId": "cx-264",
        "dist": 2411.4
      },
      {
        "stationId": "cx-265",
        "dist": 2441.5
      },
      {
        "stationId": "cx-266",
        "dist": 2471.6
      },
      {
        "stationId": "cx-267",
        "dist": 2498.8
      },
      {
        "stationId": "cx-271",
        "dist": 2566.7
      },
      {
        "stationId": "cx-272",
        "dist": 2637.4
      },
      {
        "stationId": "cx-273",
        "dist": 2708.1
      },
      {
        "stationId": "cx-274",
        "dist": 2778.8
      },
      {
        "stationId": "cx-281",
        "dist": 2842.2
      },
      {
        "stationId": "cx-282",
        "dist": 2921.7
      },
      {
        "stationId": "cx-283",
        "dist": 2985.1
      },
      {
        "stationId": "cx-284",
        "dist": 3047.6
      }
    ]
  },
  {
    "id": "C",
    "badge": "C",
    "color": "#0078c6",
    "textColor": "#FFFFFF",
    "dirA": "Uptown / 168 St",
    "dirB": "Brooklyn / Euclid Av",
    "totalLength": 2140.4,
    "polyline": [
      [
        189.0,
        514.0
      ],
      [
        189.0,
        777.7
      ],
      [
        189.0,
        778.2
      ],
      [
        192.0,
        839.7
      ],
      [
        192.0,
        840.2
      ],
      [
        192.0,
        1092.0
      ],
      [
        192.2,
        1094.5
      ],
      [
        193.0,
        1097.0
      ],
      [
        194.2,
        1099.2
      ],
      [
        195.8,
        1101.2
      ],
      [
        197.8,
        1102.8
      ],
      [
        200.0,
        1104.0
      ],
      [
        202.5,
        1104.8
      ],
      [
        205.0,
        1105.0
      ],
      [
        307.0,
        1105.0
      ],
      [
        309.5,
        1105.2
      ],
      [
        312.0,
        1106.0
      ],
      [
        314.2,
        1107.2
      ],
      [
        316.2,
        1108.8
      ],
      [
        317.8,
        1110.8
      ],
      [
        319.0,
        1113.0
      ],
      [
        319.8,
        1115.5
      ],
      [
        320.0,
        1118.0
      ],
      [
        320.0,
        1318.0
      ],
      [
        320.0,
        1332.5
      ],
      [
        320.2,
        1334.5
      ],
      [
        320.8,
        1336.5
      ],
      [
        321.8,
        1338.3
      ],
      [
        323.1,
        1339.9
      ],
      [
        324.7,
        1341.2
      ],
      [
        326.5,
        1342.2
      ],
      [
        328.5,
        1342.8
      ],
      [
        330.5,
        1343.0
      ],
      [
        645.0,
        1343.0
      ],
      [
        647.5,
        1343.2
      ],
      [
        650.0,
        1344.0
      ],
      [
        652.2,
        1345.2
      ],
      [
        654.2,
        1346.8
      ],
      [
        655.8,
        1348.8
      ],
      [
        657.0,
        1351.0
      ],
      [
        657.8,
        1353.5
      ],
      [
        658.0,
        1356.0
      ],
      [
        658.0,
        1505.0
      ],
      [
        658.2,
        1507.5
      ],
      [
        659.0,
        1510.0
      ],
      [
        660.2,
        1512.2
      ],
      [
        661.8,
        1514.2
      ],
      [
        663.8,
        1515.8
      ],
      [
        666.0,
        1517.0
      ],
      [
        668.5,
        1517.8
      ],
      [
        671.0,
        1518.0
      ],
      [
        716.6,
        1518.0
      ],
      [
        717.9,
        1517.9
      ],
      [
        719.2,
        1517.8
      ],
      [
        720.4,
        1517.4
      ],
      [
        721.6,
        1517.0
      ],
      [
        722.7,
        1516.5
      ],
      [
        723.8,
        1515.8
      ],
      [
        724.9,
        1515.0
      ],
      [
        725.8,
        1514.2
      ],
      [
        802.2,
        1437.8
      ],
      [
        803.1,
        1437.0
      ],
      [
        804.2,
        1436.2
      ],
      [
        805.3,
        1435.5
      ],
      [
        806.4,
        1435.0
      ],
      [
        807.6,
        1434.6
      ],
      [
        808.8,
        1434.2
      ],
      [
        810.1,
        1434.1
      ],
      [
        811.4,
        1434.0
      ],
      [
        899.6,
        1434.0
      ],
      [
        900.9,
        1433.9
      ],
      [
        902.2,
        1433.8
      ],
      [
        903.4,
        1433.4
      ],
      [
        904.6,
        1433.0
      ],
      [
        905.7,
        1432.5
      ],
      [
        906.8,
        1431.8
      ],
      [
        907.9,
        1431.0
      ],
      [
        908.8,
        1430.2
      ],
      [
        1200.0,
        1139.0
      ]
    ],
    "stops": [
      {
        "stationId": "cx-9",
        "dist": 0.0
      },
      {
        "stationId": "cx-211",
        "dist": 10.3
      },
      {
        "stationId": "cx-212",
        "dist": 20.7
      },
      {
        "stationId": "cx-213",
        "dist": 31.0
      },
      {
        "stationId": "cx-214",
        "dist": 50.6
      },
      {
        "stationId": "cx-215",
        "dist": 88.0
      },
      {
        "stationId": "cx-216",
        "dist": 103.2
      },
      {
        "stationId": "cx-217",
        "dist": 123.8
      },
      {
        "stationId": "cx-218",
        "dist": 155.6
      },
      {
        "stationId": "cx-219",
        "dist": 184.6
      },
      {
        "stationId": "cx-220",
        "dist": 216.8
      },
      {
        "stationId": "cx-221",
        "dist": 251.0
      },
      {
        "stationId": "cx-222",
        "dist": 275.1
      },
      {
        "stationId": "cx-48",
        "dist": 295.5
      },
      {
        "stationId": "cx-224",
        "dist": 326.1
      },
      {
        "stationId": "cx-238",
        "dist": 380.1
      },
      {
        "stationId": "cx-239",
        "dist": 441.1
      },
      {
        "stationId": "cx-240",
        "dist": 510.6
      },
      {
        "stationId": "cx-241",
        "dist": 543.1
      },
      {
        "stationId": "cx-242",
        "dist": 638.5
      },
      {
        "stationId": "cx-243",
        "dist": 763.6
      },
      {
        "stationId": "cx-244",
        "dist": 807.9
      },
      {
        "stationId": "cx-245",
        "dist": 920.9
      },
      {
        "stationId": "cx-65",
        "dist": 1120.3
      },
      {
        "stationId": "cx-248",
        "dist": 1256.9
      },
      {
        "stationId": "cx-249",
        "dist": 1343.7
      },
      {
        "stationId": "cx-250",
        "dist": 1435.7
      },
      {
        "stationId": "cx-251",
        "dist": 1554.2
      },
      {
        "stationId": "cx-252",
        "dist": 1755.5
      },
      {
        "stationId": "cx-253",
        "dist": 1791.1
      },
      {
        "stationId": "cx-254",
        "dist": 1828.6
      },
      {
        "stationId": "cx-255",
        "dist": 1864.6
      },
      {
        "stationId": "cx-256",
        "dist": 1911.6
      },
      {
        "stationId": "cx-257",
        "dist": 1948.5
      },
      {
        "stationId": "cx-258",
        "dist": 1978.6
      },
      {
        "stationId": "cx-259",
        "dist": 2016.0
      },
      {
        "stationId": "cx-260",
        "dist": 2047.1
      },
      {
        "stationId": "cx-261",
        "dist": 2078.2
      },
      {
        "stationId": "cx-262",
        "dist": 2109.3
      },
      {
        "stationId": "cx-263",
        "dist": 2140.4
      }
    ]
  },
  {
    "id": "E",
    "badge": "E",
    "color": "#0078c6",
    "textColor": "#FFFFFF",
    "dirA": "Queens / Jamaica Center",
    "dirB": "Manhattan / World Trade Ctr",
    "totalLength": 1912.3,
    "polyline": [
      [
        1404.0,
        760.0
      ],
      [
        1354.2,
        809.8
      ],
      [
        1352.2,
        811.4
      ],
      [
        1350.0,
        812.6
      ],
      [
        1347.5,
        813.4
      ],
      [
        1345.0,
        813.6
      ],
      [
        1342.5,
        813.4
      ],
      [
        1340.0,
        812.6
      ],
      [
        1337.8,
        811.4
      ],
      [
        1335.8,
        809.8
      ],
      [
        1262.8,
        736.8
      ],
      [
        1261.9,
        736.0
      ],
      [
        1260.8,
        735.2
      ],
      [
        1259.7,
        734.5
      ],
      [
        1258.6,
        734.0
      ],
      [
        1257.4,
        733.6
      ],
      [
        1256.2,
        733.2
      ],
      [
        1254.9,
        733.1
      ],
      [
        1253.6,
        733.0
      ],
      [
        867.4,
        733.0
      ],
      [
        866.1,
        733.1
      ],
      [
        864.8,
        733.2
      ],
      [
        863.6,
        733.6
      ],
      [
        862.4,
        734.0
      ],
      [
        861.3,
        734.5
      ],
      [
        860.2,
        735.2
      ],
      [
        859.1,
        736.0
      ],
      [
        858.2,
        736.8
      ],
      [
        758.8,
        836.2
      ],
      [
        757.9,
        837.0
      ],
      [
        756.8,
        837.8
      ],
      [
        755.7,
        838.5
      ],
      [
        754.6,
        839.0
      ],
      [
        753.4,
        839.4
      ],
      [
        752.2,
        839.8
      ],
      [
        750.9,
        839.9
      ],
      [
        749.6,
        840.0
      ],
      [
        205.0,
        840.0
      ],
      [
        202.5,
        840.2
      ],
      [
        200.0,
        841.0
      ],
      [
        197.8,
        842.2
      ],
      [
        195.8,
        843.8
      ],
      [
        194.2,
        845.8
      ],
      [
        193.0,
        848.0
      ],
      [
        192.2,
        850.5
      ],
      [
        192.0,
        853.0
      ],
      [
        192.0,
        1092.0
      ],
      [
        192.2,
        1094.5
      ],
      [
        193.0,
        1097.0
      ],
      [
        194.2,
        1099.2
      ],
      [
        195.8,
        1101.2
      ],
      [
        197.8,
        1102.8
      ],
      [
        200.0,
        1104.0
      ],
      [
        202.5,
        1104.8
      ],
      [
        205.0,
        1105.0
      ],
      [
        307.0,
        1105.0
      ],
      [
        309.5,
        1105.2
      ],
      [
        312.0,
        1106.0
      ],
      [
        314.2,
        1107.2
      ],
      [
        316.2,
        1108.8
      ],
      [
        317.8,
        1110.8
      ],
      [
        319.0,
        1113.0
      ],
      [
        319.8,
        1115.5
      ],
      [
        320.0,
        1118.0
      ],
      [
        320.0,
        1318.0
      ],
      [
        320.0,
        1332.0
      ]
    ],
    "stops": [
      {
        "stationId": "cx-225",
        "dist": 0.0
      },
      {
        "stationId": "cx-226",
        "dist": 39.6
      },
      {
        "stationId": "cx-227",
        "dist": 149.2
      },
      {
        "stationId": "cx-228",
        "dist": 243.0
      },
      {
        "stationId": "cx-229",
        "dist": 305.9
      },
      {
        "stationId": "cx-230",
        "dist": 344.1
      },
      {
        "stationId": "cx-231",
        "dist": 471.4
      },
      {
        "stationId": "cx-232",
        "dist": 552.6
      },
      {
        "stationId": "cx-233",
        "dist": 719.5
      },
      {
        "stationId": "cx-234",
        "dist": 843.5
      },
      {
        "stationId": "cx-235",
        "dist": 988.8
      },
      {
        "stationId": "cx-236",
        "dist": 1084.0
      },
      {
        "stationId": "cx-237",
        "dist": 1218.8
      },
      {
        "stationId": "cx-224",
        "dist": 1306.3
      },
      {
        "stationId": "cx-238",
        "dist": 1357.5
      },
      {
        "stationId": "cx-239",
        "dist": 1418.5
      },
      {
        "stationId": "cx-240",
        "dist": 1488.0
      },
      {
        "stationId": "cx-241",
        "dist": 1520.5
      },
      {
        "stationId": "cx-242",
        "dist": 1615.9
      },
      {
        "stationId": "cx-243",
        "dist": 1741.0
      },
      {
        "stationId": "cx-244",
        "dist": 1785.3
      },
      {
        "stationId": "cx-245",
        "dist": 1898.3
      },
      {
        "stationId": "cx-246",
        "dist": 1912.3
      }
    ]
  },
  {
    "id": "B",
    "badge": "B",
    "color": "#f1820c",
    "textColor": "#FFFFFF",
    "dirA": "Bronx / Bedford Park Blvd",
    "dirB": "Brooklyn / Brighton Beach",
    "totalLength": 2291.1,
    "polyline": [
      [
        444.0,
        274.0
      ],
      [
        444.0,
        451.0
      ],
      [
        443.8,
        453.5
      ],
      [
        443.0,
        456.0
      ],
      [
        441.8,
        458.2
      ],
      [
        440.2,
        460.2
      ],
      [
        438.2,
        461.8
      ],
      [
        436.0,
        463.0
      ],
      [
        433.5,
        463.8
      ],
      [
        431.0,
        464.0
      ],
      [
        219.0,
        464.0
      ],
      [
        216.5,
        464.2
      ],
      [
        214.0,
        465.0
      ],
      [
        211.8,
        466.2
      ],
      [
        209.8,
        467.8
      ],
      [
        208.2,
        469.8
      ],
      [
        207.0,
        472.0
      ],
      [
        206.2,
        474.5
      ],
      [
        206.0,
        477.0
      ],
      [
        206.0,
        810.0
      ],
      [
        206.2,
        812.5
      ],
      [
        207.0,
        815.0
      ],
      [
        208.2,
        817.2
      ],
      [
        209.8,
        819.2
      ],
      [
        211.8,
        820.8
      ],
      [
        214.0,
        822.0
      ],
      [
        216.5,
        822.8
      ],
      [
        219.0,
        823.0
      ],
      [
        338.0,
        823.0
      ],
      [
        340.5,
        823.2
      ],
      [
        343.0,
        824.0
      ],
      [
        345.2,
        825.2
      ],
      [
        347.2,
        826.8
      ],
      [
        348.8,
        828.8
      ],
      [
        350.0,
        831.0
      ],
      [
        350.8,
        833.5
      ],
      [
        351.0,
        836.0
      ],
      [
        351.0,
        1122.0
      ],
      [
        351.2,
        1124.5
      ],
      [
        352.0,
        1127.0
      ],
      [
        353.2,
        1129.2
      ],
      [
        354.8,
        1131.2
      ],
      [
        356.8,
        1132.8
      ],
      [
        359.0,
        1134.0
      ],
      [
        361.5,
        1134.8
      ],
      [
        364.0,
        1135.0
      ],
      [
        536.0,
        1135.0
      ],
      [
        538.0,
        1135.1
      ],
      [
        539.9,
        1135.6
      ],
      [
        541.7,
        1136.3
      ],
      [
        543.4,
        1137.3
      ],
      [
        544.9,
        1138.5
      ],
      [
        546.3,
        1140.0
      ],
      [
        547.4,
        1141.6
      ],
      [
        548.2,
        1143.4
      ],
      [
        568.0,
        1195.4
      ],
      [
        568.3,
        1196.0
      ],
      [
        568.6,
        1196.7
      ],
      [
        568.9,
        1197.3
      ],
      [
        569.2,
        1197.8
      ],
      [
        569.6,
        1198.4
      ],
      [
        570.1,
        1198.9
      ],
      [
        570.5,
        1199.5
      ],
      [
        571.0,
        1200.0
      ],
      [
        809.0,
        1438.0
      ],
      [
        1146.0,
        1775.0
      ]
    ],
    "stops": [
      {
        "stationId": "cx-286",
        "dist": 0.0
      },
      {
        "stationId": "cx-287",
        "dist": 29.7
      },
      {
        "stationId": "cx-288",
        "dist": 59.5
      },
      {
        "stationId": "cx-289",
        "dist": 89.2
      },
      {
        "stationId": "cx-290",
        "dist": 119.0
      },
      {
        "stationId": "cx-291",
        "dist": 148.7
      },
      {
        "stationId": "cx-292",
        "dist": 178.5
      },
      {
        "stationId": "cx-293",
        "dist": 208.2
      },
      {
        "stationId": "cx-104",
        "dist": 238.0
      },
      {
        "stationId": "cx-295",
        "dist": 382.2
      },
      {
        "stationId": "cx-213",
        "dist": 497.8
      },
      {
        "stationId": "cx-214",
        "dist": 517.4
      },
      {
        "stationId": "cx-215",
        "dist": 554.8
      },
      {
        "stationId": "cx-216",
        "dist": 570.0
      },
      {
        "stationId": "cx-217",
        "dist": 590.6
      },
      {
        "stationId": "cx-218",
        "dist": 622.4
      },
      {
        "stationId": "cx-219",
        "dist": 651.4
      },
      {
        "stationId": "cx-220",
        "dist": 683.6
      },
      {
        "stationId": "cx-221",
        "dist": 717.8
      },
      {
        "stationId": "cx-222",
        "dist": 741.5
      },
      {
        "stationId": "cx-48",
        "dist": 755.6
      },
      {
        "stationId": "cx-237",
        "dist": 846.5
      },
      {
        "stationId": "cx-308",
        "dist": 912.4
      },
      {
        "stationId": "cx-336",
        "dist": 980.6
      },
      {
        "stationId": "cx-337",
        "dist": 1041.6
      },
      {
        "stationId": "cx-242",
        "dist": 1191.6
      },
      {
        "stationId": "cx-341",
        "dist": 1218.8
      },
      {
        "stationId": "cx-342",
        "dist": 1474.9
      },
      {
        "stationId": "cx-343",
        "dist": 1735.3
      },
      {
        "stationId": "cx-71",
        "dist": 1814.5
      },
      {
        "stationId": "cx-345",
        "dist": 1856.7
      },
      {
        "stationId": "cx-346",
        "dist": 1999.1
      },
      {
        "stationId": "cx-347",
        "dist": 2047.2
      },
      {
        "stationId": "cx-348",
        "dist": 2085.3
      },
      {
        "stationId": "cx-349",
        "dist": 2205.6
      },
      {
        "stationId": "cx-350",
        "dist": 2248.3
      },
      {
        "stationId": "cx-351",
        "dist": 2291.1
      }
    ]
  },
  {
    "id": "D",
    "badge": "D",
    "color": "#f1820c",
    "textColor": "#FFFFFF",
    "dirA": "Bronx / Norwood-205 St",
    "dirB": "Brooklyn / Coney Island",
    "totalLength": 2470.1,
    "polyline": [
      [
        485.0,
        244.0
      ],
      [
        456.6,
        244.0
      ],
      [
        454.1,
        244.2
      ],
      [
        451.8,
        245.0
      ],
      [
        449.6,
        246.1
      ],
      [
        447.7,
        247.7
      ],
      [
        446.1,
        249.6
      ],
      [
        445.0,
        251.8
      ],
      [
        444.2,
        254.1
      ],
      [
        444.0,
        256.6
      ],
      [
        444.0,
        274.0
      ],
      [
        444.0,
        451.0
      ],
      [
        443.8,
        453.5
      ],
      [
        443.0,
        456.0
      ],
      [
        441.8,
        458.2
      ],
      [
        440.2,
        460.2
      ],
      [
        438.2,
        461.8
      ],
      [
        436.0,
        463.0
      ],
      [
        433.5,
        463.8
      ],
      [
        431.0,
        464.0
      ],
      [
        219.0,
        464.0
      ],
      [
        216.5,
        464.2
      ],
      [
        214.0,
        465.0
      ],
      [
        211.8,
        466.2
      ],
      [
        209.8,
        467.8
      ],
      [
        208.2,
        469.8
      ],
      [
        207.0,
        472.0
      ],
      [
        206.2,
        474.5
      ],
      [
        206.0,
        477.0
      ],
      [
        206.0,
        810.0
      ],
      [
        206.2,
        812.5
      ],
      [
        207.0,
        815.0
      ],
      [
        208.2,
        817.2
      ],
      [
        209.8,
        819.2
      ],
      [
        211.8,
        820.8
      ],
      [
        214.0,
        822.0
      ],
      [
        216.5,
        822.8
      ],
      [
        219.0,
        823.0
      ],
      [
        338.0,
        823.0
      ],
      [
        340.5,
        823.2
      ],
      [
        343.0,
        824.0
      ],
      [
        345.2,
        825.2
      ],
      [
        347.2,
        826.8
      ],
      [
        348.8,
        828.8
      ],
      [
        350.0,
        831.0
      ],
      [
        350.8,
        833.5
      ],
      [
        351.0,
        836.0
      ],
      [
        351.0,
        1122.0
      ],
      [
        351.2,
        1124.5
      ],
      [
        352.0,
        1127.0
      ],
      [
        353.2,
        1129.2
      ],
      [
        354.8,
        1131.2
      ],
      [
        356.8,
        1132.8
      ],
      [
        359.0,
        1134.0
      ],
      [
        361.5,
        1134.8
      ],
      [
        364.0,
        1135.0
      ],
      [
        536.0,
        1135.0
      ],
      [
        538.0,
        1135.1
      ],
      [
        539.9,
        1135.6
      ],
      [
        541.7,
        1136.3
      ],
      [
        543.4,
        1137.3
      ],
      [
        544.9,
        1138.5
      ],
      [
        546.3,
        1140.0
      ],
      [
        547.4,
        1141.6
      ],
      [
        548.2,
        1143.4
      ],
      [
        568.0,
        1195.4
      ],
      [
        568.3,
        1196.0
      ],
      [
        568.6,
        1196.7
      ],
      [
        568.9,
        1197.3
      ],
      [
        569.2,
        1197.8
      ],
      [
        569.6,
        1198.4
      ],
      [
        570.1,
        1198.9
      ],
      [
        570.5,
        1199.5
      ],
      [
        571.0,
        1200.0
      ],
      [
        799.8,
        1428.8
      ],
      [
        801.4,
        1430.8
      ],
      [
        802.6,
        1433.0
      ],
      [
        803.4,
        1435.5
      ],
      [
        803.6,
        1438.0
      ],
      [
        803.4,
        1440.5
      ],
      [
        802.6,
        1443.0
      ],
      [
        801.4,
        1445.2
      ],
      [
        799.8,
        1447.2
      ],
      [
        786.8,
        1460.2
      ],
      [
        786.0,
        1461.1
      ],
      [
        785.2,
        1462.2
      ],
      [
        784.5,
        1463.3
      ],
      [
        784.0,
        1464.4
      ],
      [
        783.6,
        1465.6
      ],
      [
        783.2,
        1466.8
      ],
      [
        783.1,
        1468.1
      ],
      [
        783.0,
        1469.4
      ],
      [
        783.0,
        1622.6
      ],
      [
        783.1,
        1623.9
      ],
      [
        783.2,
        1625.2
      ],
      [
        783.6,
        1626.4
      ],
      [
        784.0,
        1627.6
      ],
      [
        784.5,
        1628.7
      ],
      [
        785.2,
        1629.8
      ],
      [
        786.0,
        1630.9
      ],
      [
        786.8,
        1631.8
      ],
      [
        1022.8,
        1867.8
      ],
      [
        1024.4,
        1869.8
      ],
      [
        1025.6,
        1872.0
      ],
      [
        1026.4,
        1874.5
      ],
      [
        1026.6,
        1877.0
      ],
      [
        1026.4,
        1879.5
      ],
      [
        1025.6,
        1882.0
      ],
      [
        1024.4,
        1884.2
      ],
      [
        1022.8,
        1886.2
      ],
      [
        997.0,
        1912.0
      ]
    ],
    "stops": [
      {
        "stationId": "cx-285",
        "dist": 0.0
      },
      {
        "stationId": "cx-286",
        "dist": 65.6
      },
      {
        "stationId": "cx-287",
        "dist": 95.3
      },
      {
        "stationId": "cx-288",
        "dist": 125.1
      },
      {
        "stationId": "cx-289",
        "dist": 154.8
      },
      {
        "stationId": "cx-290",
        "dist": 184.6
      },
      {
        "stationId": "cx-291",
        "dist": 214.3
      },
      {
        "stationId": "cx-292",
        "dist": 244.1
      },
      {
        "stationId": "cx-293",
        "dist": 273.8
      },
      {
        "stationId": "cx-104",
        "dist": 303.6
      },
      {
        "stationId": "cx-295",
        "dist": 447.8
      },
      {
        "stationId": "cx-213",
        "dist": 563.4
      },
      {
        "stationId": "cx-215",
        "dist": 620.4
      },
      {
        "stationId": "cx-48",
        "dist": 821.2
      },
      {
        "stationId": "cx-237",
        "dist": 912.1
      },
      {
        "stationId": "cx-308",
        "dist": 978.0
      },
      {
        "stationId": "cx-336",
        "dist": 1046.2
      },
      {
        "stationId": "cx-337",
        "dist": 1107.2
      },
      {
        "stationId": "cx-242",
        "dist": 1257.2
      },
      {
        "stationId": "cx-341",
        "dist": 1284.4
      },
      {
        "stationId": "cx-342",
        "dist": 1540.4
      },
      {
        "stationId": "cx-71",
        "dist": 1877.3
      },
      {
        "stationId": "cx-352",
        "dist": 1917.0
      },
      {
        "stationId": "cx-353",
        "dist": 1959.6
      },
      {
        "stationId": "cx-354",
        "dist": 2002.1
      },
      {
        "stationId": "cx-355",
        "dist": 2044.7
      },
      {
        "stationId": "cx-356",
        "dist": 2087.3
      },
      {
        "stationId": "cx-357",
        "dist": 2129.7
      },
      {
        "stationId": "cx-358",
        "dist": 2172.3
      },
      {
        "stationId": "cx-359",
        "dist": 2214.8
      },
      {
        "stationId": "cx-360",
        "dist": 2265.8
      },
      {
        "stationId": "cx-361",
        "dist": 2308.2
      },
      {
        "stationId": "cx-362",
        "dist": 2326.6
      },
      {
        "stationId": "cx-363",
        "dist": 2358.9
      },
      {
        "stationId": "cx-364",
        "dist": 2427.6
      },
      {
        "stationId": "cx-365",
        "dist": 2470.1
      }
    ]
  },
  {
    "id": "F",
    "badge": "F",
    "color": "#f1820c",
    "textColor": "#FFFFFF",
    "dirA": "Queens / Jamaica-179 St",
    "dirB": "Brooklyn / Coney Island",
    "totalLength": 2828.5,
    "polyline": [
      [
        1398.0,
        626.0
      ],
      [
        1311.8,
        712.2
      ],
      [
        1310.9,
        713.0
      ],
      [
        1309.8,
        713.8
      ],
      [
        1308.7,
        714.5
      ],
      [
        1307.6,
        715.0
      ],
      [
        1306.4,
        715.4
      ],
      [
        1305.2,
        715.8
      ],
      [
        1303.9,
        715.9
      ],
      [
        1302.6,
        716.0
      ],
      [
        1125.0,
        716.0
      ],
      [
        860.4,
        716.0
      ],
      [
        859.1,
        716.1
      ],
      [
        857.8,
        716.2
      ],
      [
        856.6,
        716.6
      ],
      [
        855.4,
        717.0
      ],
      [
        854.3,
        717.5
      ],
      [
        853.2,
        718.2
      ],
      [
        852.1,
        719.0
      ],
      [
        851.2,
        719.8
      ],
      [
        817.8,
        753.2
      ],
      [
        816.9,
        754.0
      ],
      [
        815.8,
        754.8
      ],
      [
        814.7,
        755.5
      ],
      [
        813.6,
        756.0
      ],
      [
        812.4,
        756.4
      ],
      [
        811.2,
        756.8
      ],
      [
        809.9,
        756.9
      ],
      [
        808.6,
        757.0
      ],
      [
        364.0,
        757.0
      ],
      [
        361.5,
        757.2
      ],
      [
        359.0,
        758.0
      ],
      [
        356.8,
        759.2
      ],
      [
        354.8,
        760.8
      ],
      [
        353.2,
        762.8
      ],
      [
        352.0,
        765.0
      ],
      [
        351.2,
        767.5
      ],
      [
        351.0,
        770.0
      ],
      [
        351.0,
        823.0
      ],
      [
        351.0,
        1122.0
      ],
      [
        351.2,
        1124.5
      ],
      [
        352.0,
        1127.0
      ],
      [
        353.2,
        1129.2
      ],
      [
        354.8,
        1131.2
      ],
      [
        356.8,
        1132.8
      ],
      [
        359.0,
        1134.0
      ],
      [
        361.5,
        1134.8
      ],
      [
        364.0,
        1135.0
      ],
      [
        580.0,
        1135.0
      ],
      [
        597.4,
        1135.0
      ],
      [
        599.9,
        1135.2
      ],
      [
        602.2,
        1136.0
      ],
      [
        604.4,
        1137.1
      ],
      [
        606.3,
        1138.7
      ],
      [
        607.9,
        1140.6
      ],
      [
        609.0,
        1142.8
      ],
      [
        609.8,
        1145.1
      ],
      [
        610.0,
        1147.6
      ],
      [
        610.0,
        1209.6
      ],
      [
        610.1,
        1210.9
      ],
      [
        610.2,
        1212.2
      ],
      [
        610.6,
        1213.4
      ],
      [
        611.0,
        1214.6
      ],
      [
        611.5,
        1215.7
      ],
      [
        612.2,
        1216.8
      ],
      [
        613.0,
        1217.9
      ],
      [
        613.8,
        1218.8
      ],
      [
        669.2,
        1274.2
      ],
      [
        670.0,
        1275.1
      ],
      [
        670.8,
        1276.2
      ],
      [
        671.5,
        1277.3
      ],
      [
        672.0,
        1278.4
      ],
      [
        672.4,
        1279.6
      ],
      [
        672.8,
        1280.8
      ],
      [
        672.9,
        1282.1
      ],
      [
        673.0,
        1283.4
      ],
      [
        673.0,
        1577.0
      ],
      [
        673.2,
        1579.5
      ],
      [
        674.0,
        1582.0
      ],
      [
        675.2,
        1584.2
      ],
      [
        676.8,
        1586.2
      ],
      [
        678.8,
        1587.8
      ],
      [
        681.0,
        1589.0
      ],
      [
        683.5,
        1589.8
      ],
      [
        686.0,
        1590.0
      ],
      [
        826.6,
        1590.0
      ],
      [
        827.9,
        1590.1
      ],
      [
        829.2,
        1590.2
      ],
      [
        830.4,
        1590.6
      ],
      [
        831.6,
        1591.0
      ],
      [
        832.7,
        1591.5
      ],
      [
        833.8,
        1592.2
      ],
      [
        834.9,
        1593.0
      ],
      [
        835.8,
        1593.8
      ],
      [
        1078.8,
        1836.8
      ],
      [
        1080.4,
        1838.8
      ],
      [
        1081.6,
        1841.0
      ],
      [
        1082.4,
        1843.5
      ],
      [
        1082.6,
        1846.0
      ],
      [
        1082.4,
        1848.5
      ],
      [
        1081.6,
        1851.0
      ],
      [
        1080.4,
        1853.2
      ],
      [
        1078.8,
        1855.2
      ],
      [
        1022.9,
        1911.1
      ],
      [
        1021.7,
        1912.2
      ],
      [
        1020.4,
        1913.1
      ],
      [
        1019.0,
        1913.8
      ],
      [
        1017.5,
        1914.4
      ],
      [
        1016.0,
        1914.7
      ],
      [
        1014.4,
        1914.9
      ],
      [
        1012.8,
        1914.9
      ],
      [
        1011.2,
        1914.7
      ],
      [
        997.0,
        1912.0
      ]
    ],
    "stops": [
      {
        "stationId": "cx-309",
        "dist": 0.0
      },
      {
        "stationId": "cx-310",
        "dist": 43.8
      },
      {
        "stationId": "cx-311",
        "dist": 64.3
      },
      {
        "stationId": "cx-312",
        "dist": 164.8
      },
      {
        "stationId": "cx-228",
        "dist": 219.8
      },
      {
        "stationId": "cx-229",
        "dist": 282.7
      },
      {
        "stationId": "cx-230",
        "dist": 296.2
      },
      {
        "stationId": "cx-231",
        "dist": 309.7
      },
      {
        "stationId": "cx-232",
        "dist": 529.4
      },
      {
        "stationId": "cx-328",
        "dist": 695.0
      },
      {
        "stationId": "cx-329",
        "dist": 899.1
      },
      {
        "stationId": "cx-330",
        "dist": 993.5
      },
      {
        "stationId": "cx-331",
        "dist": 1140.9
      },
      {
        "stationId": "cx-308",
        "dist": 1160.0
      },
      {
        "stationId": "cx-336",
        "dist": 1231.0
      },
      {
        "stationId": "cx-337",
        "dist": 1292.0
      },
      {
        "stationId": "cx-338",
        "dist": 1343.0
      },
      {
        "stationId": "cx-339",
        "dist": 1394.0
      },
      {
        "stationId": "cx-242",
        "dist": 1442.0
      },
      {
        "stationId": "cx-341",
        "dist": 1469.2
      },
      {
        "stationId": "cx-366",
        "dist": 1668.2
      },
      {
        "stationId": "cx-367",
        "dist": 1695.4
      },
      {
        "stationId": "cx-368",
        "dist": 1818.3
      },
      {
        "stationId": "cx-369",
        "dist": 1885.8
      },
      {
        "stationId": "cx-249",
        "dist": 2022.9
      },
      {
        "stationId": "cx-371",
        "dist": 2076.8
      },
      {
        "stationId": "cx-372",
        "dist": 2086.8
      },
      {
        "stationId": "cx-373",
        "dist": 2105.7
      },
      {
        "stationId": "cx-374",
        "dist": 2142.2
      },
      {
        "stationId": "cx-375",
        "dist": 2233.7
      },
      {
        "stationId": "cx-376",
        "dist": 2275.9
      },
      {
        "stationId": "cx-377",
        "dist": 2318.8
      },
      {
        "stationId": "cx-378",
        "dist": 2456.7
      },
      {
        "stationId": "cx-379",
        "dist": 2480.9
      },
      {
        "stationId": "cx-380",
        "dist": 2514.7
      },
      {
        "stationId": "cx-381",
        "dist": 2543.7
      },
      {
        "stationId": "cx-382",
        "dist": 2564.2
      },
      {
        "stationId": "cx-383",
        "dist": 2601.7
      },
      {
        "stationId": "cx-384",
        "dist": 2630.7
      },
      {
        "stationId": "cx-385",
        "dist": 2659.7
      },
      {
        "stationId": "cx-386",
        "dist": 2688.5
      },
      {
        "stationId": "cx-387",
        "dist": 2717.6
      },
      {
        "stationId": "cx-388",
        "dist": 2746.5
      },
      {
        "stationId": "cx-389",
        "dist": 2775.5
      },
      {
        "stationId": "cx-365",
        "dist": 2828.5
      }
    ]
  },
  {
    "id": "M",
    "badge": "M",
    "color": "#f1820c",
    "textColor": "#FFFFFF",
    "dirA": "Queens / Forest Hills-71 Av",
    "dirB": "Queens / Middle Village",
    "totalLength": 1974.1,
    "polyline": [
      [
        1125.0,
        716.0
      ],
      [
        860.4,
        716.0
      ],
      [
        859.1,
        716.1
      ],
      [
        857.8,
        716.2
      ],
      [
        856.6,
        716.6
      ],
      [
        855.4,
        717.0
      ],
      [
        854.3,
        717.5
      ],
      [
        853.2,
        718.2
      ],
      [
        852.1,
        719.0
      ],
      [
        851.2,
        719.8
      ],
      [
        751.8,
        819.2
      ],
      [
        750.9,
        820.0
      ],
      [
        749.8,
        820.8
      ],
      [
        748.7,
        821.5
      ],
      [
        747.6,
        822.0
      ],
      [
        746.4,
        822.4
      ],
      [
        745.2,
        822.8
      ],
      [
        743.9,
        822.9
      ],
      [
        742.6,
        823.0
      ],
      [
        364.0,
        823.0
      ],
      [
        361.5,
        823.2
      ],
      [
        359.0,
        824.0
      ],
      [
        356.8,
        825.2
      ],
      [
        354.8,
        826.8
      ],
      [
        353.2,
        828.8
      ],
      [
        352.0,
        831.0
      ],
      [
        351.2,
        833.5
      ],
      [
        351.0,
        836.0
      ],
      [
        351.0,
        1122.0
      ],
      [
        351.2,
        1124.5
      ],
      [
        352.0,
        1127.0
      ],
      [
        353.2,
        1129.2
      ],
      [
        354.8,
        1131.2
      ],
      [
        356.8,
        1132.8
      ],
      [
        359.0,
        1134.0
      ],
      [
        361.5,
        1134.8
      ],
      [
        364.0,
        1135.0
      ],
      [
        574.6,
        1135.0
      ],
      [
        575.9,
        1135.1
      ],
      [
        577.2,
        1135.2
      ],
      [
        578.4,
        1135.6
      ],
      [
        579.6,
        1136.0
      ],
      [
        580.7,
        1136.5
      ],
      [
        581.8,
        1137.2
      ],
      [
        582.9,
        1138.0
      ],
      [
        583.8,
        1138.8
      ],
      [
        603.2,
        1158.2
      ],
      [
        604.1,
        1159.0
      ],
      [
        605.2,
        1159.8
      ],
      [
        606.3,
        1160.5
      ],
      [
        607.4,
        1161.0
      ],
      [
        608.6,
        1161.4
      ],
      [
        609.8,
        1161.8
      ],
      [
        611.1,
        1161.9
      ],
      [
        612.4,
        1162.0
      ],
      [
        899.6,
        1162.0
      ],
      [
        900.9,
        1161.9
      ],
      [
        902.2,
        1161.8
      ],
      [
        903.4,
        1161.4
      ],
      [
        904.6,
        1161.0
      ],
      [
        905.7,
        1160.5
      ],
      [
        906.8,
        1159.8
      ],
      [
        907.9,
        1159.0
      ],
      [
        908.8,
        1158.2
      ],
      [
        957.2,
        1109.8
      ],
      [
        958.0,
        1108.9
      ],
      [
        958.8,
        1107.8
      ],
      [
        959.5,
        1106.7
      ],
      [
        960.0,
        1105.6
      ],
      [
        960.4,
        1104.4
      ],
      [
        960.8,
        1103.2
      ],
      [
        960.9,
        1101.9
      ],
      [
        961.0,
        1100.6
      ],
      [
        961.0,
        892.0
      ]
    ],
    "stops": [
      {
        "stationId": "cx-231",
        "dist": 0.0
      },
      {
        "stationId": "cx-317",
        "dist": 30.2
      },
      {
        "stationId": "cx-318",
        "dist": 60.5
      },
      {
        "stationId": "cx-319",
        "dist": 106.0
      },
      {
        "stationId": "cx-320",
        "dist": 127.4
      },
      {
        "stationId": "cx-321",
        "dist": 159.2
      },
      {
        "stationId": "cx-232",
        "dist": 219.7
      },
      {
        "stationId": "cx-323",
        "dist": 232.2
      },
      {
        "stationId": "cx-324",
        "dist": 244.6
      },
      {
        "stationId": "cx-325",
        "dist": 262.0
      },
      {
        "stationId": "cx-326",
        "dist": 266.0
      },
      {
        "stationId": "cx-327",
        "dist": 269.7
      },
      {
        "stationId": "cx-233",
        "dist": 400.7
      },
      {
        "stationId": "cx-234",
        "dist": 510.6
      },
      {
        "stationId": "cx-235",
        "dist": 655.9
      },
      {
        "stationId": "cx-236",
        "dist": 751.1
      },
      {
        "stationId": "cx-308",
        "dist": 814.4
      },
      {
        "stationId": "cx-336",
        "dist": 882.6
      },
      {
        "stationId": "cx-337",
        "dist": 943.6
      },
      {
        "stationId": "cx-338",
        "dist": 994.6
      },
      {
        "stationId": "cx-339",
        "dist": 1045.6
      },
      {
        "stationId": "cx-242",
        "dist": 1093.6
      },
      {
        "stationId": "cx-341",
        "dist": 1120.8
      },
      {
        "stationId": "cx-366",
        "dist": 1319.8
      },
      {
        "stationId": "cx-367",
        "dist": 1346.7
      },
      {
        "stationId": "cx-390",
        "dist": 1385.2
      },
      {
        "stationId": "cx-391",
        "dist": 1426.4
      },
      {
        "stationId": "cx-392",
        "dist": 1482.3
      },
      {
        "stationId": "cx-393",
        "dist": 1524.6
      },
      {
        "stationId": "cx-394",
        "dist": 1586.3
      },
      {
        "stationId": "cx-395",
        "dist": 1663.7
      },
      {
        "stationId": "cx-396",
        "dist": 1728.6
      },
      {
        "stationId": "cx-397",
        "dist": 1809.1
      },
      {
        "stationId": "cx-398",
        "dist": 1846.2
      },
      {
        "stationId": "cx-399",
        "dist": 1882.2
      },
      {
        "stationId": "cx-400",
        "dist": 1920.5
      },
      {
        "stationId": "cx-401",
        "dist": 1974.1
      }
    ]
  },
  {
    "id": "G",
    "badge": "G",
    "color": "#73b030",
    "textColor": "#FFFFFF",
    "dirA": "Queens / Court Sq",
    "dirB": "Brooklyn / Church Av",
    "totalLength": 1182.6,
    "polyline": [
      [
        648.0,
        856.0
      ],
      [
        630.8,
        873.2
      ],
      [
        630.0,
        874.1
      ],
      [
        629.2,
        875.2
      ],
      [
        628.5,
        876.3
      ],
      [
        628.0,
        877.4
      ],
      [
        627.6,
        878.6
      ],
      [
        627.2,
        879.8
      ],
      [
        627.1,
        881.1
      ],
      [
        627.0,
        882.4
      ],
      [
        627.0,
        997.6
      ],
      [
        627.1,
        998.9
      ],
      [
        627.2,
        1000.2
      ],
      [
        627.6,
        1001.4
      ],
      [
        628.0,
        1002.6
      ],
      [
        628.5,
        1003.7
      ],
      [
        629.2,
        1004.8
      ],
      [
        630.0,
        1005.9
      ],
      [
        630.8,
        1006.8
      ],
      [
        820.2,
        1196.2
      ],
      [
        821.0,
        1197.1
      ],
      [
        821.8,
        1198.2
      ],
      [
        822.5,
        1199.3
      ],
      [
        823.0,
        1200.4
      ],
      [
        823.4,
        1201.6
      ],
      [
        823.8,
        1202.8
      ],
      [
        823.9,
        1204.1
      ],
      [
        824.0,
        1205.4
      ],
      [
        824.0,
        1488.0
      ],
      [
        823.8,
        1490.5
      ],
      [
        823.0,
        1493.0
      ],
      [
        821.8,
        1495.2
      ],
      [
        820.2,
        1497.2
      ],
      [
        818.2,
        1498.8
      ],
      [
        816.0,
        1500.0
      ],
      [
        813.5,
        1500.8
      ],
      [
        811.0,
        1501.0
      ],
      [
        703.0,
        1501.0
      ],
      [
        700.5,
        1501.2
      ],
      [
        698.0,
        1502.0
      ],
      [
        695.8,
        1503.2
      ],
      [
        693.8,
        1504.8
      ],
      [
        692.2,
        1506.8
      ],
      [
        691.0,
        1509.0
      ],
      [
        690.2,
        1511.5
      ],
      [
        690.0,
        1514.0
      ],
      [
        690.0,
        1560.0
      ],
      [
        690.2,
        1562.5
      ],
      [
        691.0,
        1565.0
      ],
      [
        692.2,
        1567.2
      ],
      [
        693.8,
        1569.2
      ],
      [
        695.8,
        1570.8
      ],
      [
        698.0,
        1572.0
      ],
      [
        700.5,
        1572.8
      ],
      [
        703.0,
        1573.0
      ],
      [
        834.6,
        1573.0
      ],
      [
        835.9,
        1573.1
      ],
      [
        837.2,
        1573.2
      ],
      [
        838.4,
        1573.6
      ],
      [
        839.6,
        1574.0
      ],
      [
        840.7,
        1574.5
      ],
      [
        841.8,
        1575.2
      ],
      [
        842.9,
        1576.0
      ],
      [
        843.8,
        1576.8
      ],
      [
        918.0,
        1651.0
      ]
    ],
    "stops": [
      {
        "stationId": "cx-199",
        "dist": 0.0
      },
      {
        "stationId": "cx-516",
        "dist": 28.6
      },
      {
        "stationId": "cx-517",
        "dist": 123.9
      },
      {
        "stationId": "cx-518",
        "dist": 157.4
      },
      {
        "stationId": "cx-519",
        "dist": 221.5
      },
      {
        "stationId": "cx-520",
        "dist": 350.4
      },
      {
        "stationId": "cx-521",
        "dist": 375.9
      },
      {
        "stationId": "cx-522",
        "dist": 438.6
      },
      {
        "stationId": "cx-523",
        "dist": 501.2
      },
      {
        "stationId": "cx-524",
        "dist": 537.3
      },
      {
        "stationId": "cx-525",
        "dist": 575.1
      },
      {
        "stationId": "cx-526",
        "dist": 741.0
      },
      {
        "stationId": "cx-250",
        "dist": 759.0
      },
      {
        "stationId": "cx-371",
        "dist": 814.5
      },
      {
        "stationId": "cx-372",
        "dist": 854.2
      },
      {
        "stationId": "cx-373",
        "dist": 870.9
      },
      {
        "stationId": "cx-374",
        "dist": 887.7
      },
      {
        "stationId": "cx-375",
        "dist": 945.2
      },
      {
        "stationId": "cx-376",
        "dist": 987.4
      },
      {
        "stationId": "cx-377",
        "dist": 1030.4
      },
      {
        "stationId": "cx-378",
        "dist": 1182.6
      }
    ]
  },
  {
    "id": "J",
    "badge": "J",
    "color": "#a5722c",
    "textColor": "#FFFFFF",
    "dirA": "Queens / Jamaica Center",
    "dirB": "Manhattan / Broad St",
    "totalLength": 1330.3,
    "polyline": [
      [
        1421.0,
        767.0
      ],
      [
        1238.8,
        949.2
      ],
      [
        1238.0,
        950.1
      ],
      [
        1237.2,
        951.2
      ],
      [
        1236.5,
        952.3
      ],
      [
        1236.0,
        953.4
      ],
      [
        1235.6,
        954.6
      ],
      [
        1235.2,
        955.8
      ],
      [
        1235.1,
        957.1
      ],
      [
        1235.0,
        958.4
      ],
      [
        1235.0,
        1022.6
      ],
      [
        1234.9,
        1023.9
      ],
      [
        1234.8,
        1025.2
      ],
      [
        1234.4,
        1026.4
      ],
      [
        1234.0,
        1027.6
      ],
      [
        1233.5,
        1028.7
      ],
      [
        1232.8,
        1029.8
      ],
      [
        1232.0,
        1030.9
      ],
      [
        1231.2,
        1031.8
      ],
      [
        1087.8,
        1175.2
      ],
      [
        1086.9,
        1176.0
      ],
      [
        1085.8,
        1176.8
      ],
      [
        1084.7,
        1177.5
      ],
      [
        1083.6,
        1178.0
      ],
      [
        1082.4,
        1178.4
      ],
      [
        1081.2,
        1178.8
      ],
      [
        1079.9,
        1178.9
      ],
      [
        1078.6,
        1179.0
      ],
      [
        512.0,
        1179.0
      ],
      [
        509.5,
        1179.2
      ],
      [
        507.0,
        1180.0
      ],
      [
        504.8,
        1181.2
      ],
      [
        502.8,
        1182.8
      ],
      [
        501.2,
        1184.8
      ],
      [
        500.0,
        1187.0
      ],
      [
        499.2,
        1189.5
      ],
      [
        499.0,
        1192.0
      ],
      [
        499.0,
        1380.0
      ]
    ],
    "stops": [
      {
        "stationId": "cx-225",
        "dist": 0.0
      },
      {
        "stationId": "cx-226",
        "dist": 46.7
      },
      {
        "stationId": "cx-488",
        "dist": 84.6
      },
      {
        "stationId": "cx-489",
        "dist": 122.6
      },
      {
        "stationId": "cx-490",
        "dist": 160.5
      },
      {
        "stationId": "cx-491",
        "dist": 198.4
      },
      {
        "stationId": "cx-492",
        "dist": 262.7
      },
      {
        "stationId": "cx-493",
        "dist": 280.9
      },
      {
        "stationId": "cx-494",
        "dist": 315.3
      },
      {
        "stationId": "cx-495",
        "dist": 368.9
      },
      {
        "stationId": "cx-496",
        "dist": 396.9
      },
      {
        "stationId": "cx-497",
        "dist": 424.7
      },
      {
        "stationId": "cx-498",
        "dist": 454.2
      },
      {
        "stationId": "cx-499",
        "dist": 480.0
      },
      {
        "stationId": "cx-259",
        "dist": 539.9
      },
      {
        "stationId": "cx-501",
        "dist": 620.9
      },
      {
        "stationId": "cx-502",
        "dist": 653.8
      },
      {
        "stationId": "cx-503",
        "dist": 747.3
      },
      {
        "stationId": "cx-504",
        "dist": 767.7
      },
      {
        "stationId": "cx-394",
        "dist": 824.7
      },
      {
        "stationId": "cx-393",
        "dist": 886.4
      },
      {
        "stationId": "cx-392",
        "dist": 928.8
      },
      {
        "stationId": "cx-391",
        "dist": 984.6
      },
      {
        "stationId": "cx-390",
        "dist": 1028.7
      },
      {
        "stationId": "cx-367",
        "dist": 1053.9
      },
      {
        "stationId": "cx-511",
        "dist": 1099.9
      },
      {
        "stationId": "cx-512",
        "dist": 1173.6
      },
      {
        "stationId": "cx-513",
        "dist": 1268.9
      },
      {
        "stationId": "cx-65",
        "dist": 1293.3
      },
      {
        "stationId": "cx-514",
        "dist": 1330.3
      }
    ]
  },
  {
    "id": "Z",
    "badge": "Z",
    "color": "#a5722c",
    "textColor": "#FFFFFF",
    "dirA": "Queens / Jamaica Center",
    "dirB": "Manhattan / Broad St",
    "totalLength": 1330.3,
    "polyline": [
      [
        1421.0,
        767.0
      ],
      [
        1238.8,
        949.2
      ],
      [
        1238.0,
        950.1
      ],
      [
        1237.2,
        951.2
      ],
      [
        1236.5,
        952.3
      ],
      [
        1236.0,
        953.4
      ],
      [
        1235.6,
        954.6
      ],
      [
        1235.2,
        955.8
      ],
      [
        1235.1,
        957.1
      ],
      [
        1235.0,
        958.4
      ],
      [
        1235.0,
        1022.6
      ],
      [
        1234.9,
        1023.9
      ],
      [
        1234.8,
        1025.2
      ],
      [
        1234.4,
        1026.4
      ],
      [
        1234.0,
        1027.6
      ],
      [
        1233.5,
        1028.7
      ],
      [
        1232.8,
        1029.8
      ],
      [
        1232.0,
        1030.9
      ],
      [
        1231.2,
        1031.8
      ],
      [
        1087.8,
        1175.2
      ],
      [
        1086.9,
        1176.0
      ],
      [
        1085.8,
        1176.8
      ],
      [
        1084.7,
        1177.5
      ],
      [
        1083.6,
        1178.0
      ],
      [
        1082.4,
        1178.4
      ],
      [
        1081.2,
        1178.8
      ],
      [
        1079.9,
        1178.9
      ],
      [
        1078.6,
        1179.0
      ],
      [
        512.0,
        1179.0
      ],
      [
        509.5,
        1179.2
      ],
      [
        507.0,
        1180.0
      ],
      [
        504.8,
        1181.2
      ],
      [
        502.8,
        1182.8
      ],
      [
        501.2,
        1184.8
      ],
      [
        500.0,
        1187.0
      ],
      [
        499.2,
        1189.5
      ],
      [
        499.0,
        1192.0
      ],
      [
        499.0,
        1380.0
      ]
    ],
    "stops": [
      {
        "stationId": "cx-225",
        "dist": 0.0
      },
      {
        "stationId": "cx-226",
        "dist": 46.7
      },
      {
        "stationId": "cx-488",
        "dist": 84.6
      },
      {
        "stationId": "cx-490",
        "dist": 160.5
      },
      {
        "stationId": "cx-491",
        "dist": 198.4
      },
      {
        "stationId": "cx-493",
        "dist": 280.9
      },
      {
        "stationId": "cx-495",
        "dist": 368.9
      },
      {
        "stationId": "cx-497",
        "dist": 424.7
      },
      {
        "stationId": "cx-499",
        "dist": 480.0
      },
      {
        "stationId": "cx-259",
        "dist": 539.9
      },
      {
        "stationId": "cx-503",
        "dist": 747.3
      },
      {
        "stationId": "cx-394",
        "dist": 824.7
      },
      {
        "stationId": "cx-390",
        "dist": 1028.7
      },
      {
        "stationId": "cx-367",
        "dist": 1053.9
      },
      {
        "stationId": "cx-511",
        "dist": 1099.9
      },
      {
        "stationId": "cx-512",
        "dist": 1173.6
      },
      {
        "stationId": "cx-513",
        "dist": 1268.9
      },
      {
        "stationId": "cx-65",
        "dist": 1293.3
      },
      {
        "stationId": "cx-514",
        "dist": 1330.3
      }
    ]
  },
  {
    "id": "L",
    "badge": "L",
    "color": "#949699",
    "textColor": "#FFFFFF",
    "dirA": "Manhattan / 8 Av-14 St",
    "dirB": "Brooklyn / Canarsie",
    "totalLength": 1323.0,
    "polyline": [
      [
        192.0,
        1057.0
      ],
      [
        682.6,
        1057.0
      ],
      [
        683.9,
        1056.9
      ],
      [
        685.2,
        1056.8
      ],
      [
        686.4,
        1056.4
      ],
      [
        687.6,
        1056.0
      ],
      [
        688.7,
        1055.5
      ],
      [
        689.8,
        1054.8
      ],
      [
        690.9,
        1054.0
      ],
      [
        691.8,
        1053.2
      ],
      [
        702.8,
        1042.2
      ],
      [
        704.8,
        1040.6
      ],
      [
        707.0,
        1039.4
      ],
      [
        709.5,
        1038.6
      ],
      [
        712.0,
        1038.4
      ],
      [
        714.5,
        1038.6
      ],
      [
        717.0,
        1039.4
      ],
      [
        719.2,
        1040.6
      ],
      [
        721.2,
        1042.2
      ],
      [
        732.2,
        1053.2
      ],
      [
        733.1,
        1054.0
      ],
      [
        734.2,
        1054.8
      ],
      [
        735.3,
        1055.5
      ],
      [
        736.4,
        1056.0
      ],
      [
        737.6,
        1056.4
      ],
      [
        738.8,
        1056.8
      ],
      [
        740.1,
        1056.9
      ],
      [
        741.4,
        1057.0
      ],
      [
        1006.6,
        1057.0
      ],
      [
        1007.9,
        1057.1
      ],
      [
        1009.2,
        1057.2
      ],
      [
        1010.4,
        1057.6
      ],
      [
        1011.6,
        1058.0
      ],
      [
        1012.7,
        1058.5
      ],
      [
        1013.8,
        1059.2
      ],
      [
        1014.9,
        1060.0
      ],
      [
        1015.8,
        1060.8
      ],
      [
        1288.2,
        1333.2
      ],
      [
        1289.0,
        1334.1
      ],
      [
        1289.8,
        1335.2
      ],
      [
        1290.5,
        1336.3
      ],
      [
        1291.0,
        1337.4
      ],
      [
        1291.4,
        1338.6
      ],
      [
        1291.8,
        1339.8
      ],
      [
        1291.9,
        1341.1
      ],
      [
        1292.0,
        1342.4
      ],
      [
        1292.0,
        1432.0
      ]
    ],
    "stops": [
      {
        "stationId": "cx-536",
        "dist": 0.0
      },
      {
        "stationId": "cx-537",
        "dist": 159.0
      },
      {
        "stationId": "cx-164",
        "dist": 244.0
      },
      {
        "stationId": "cx-539",
        "dist": 298.8
      },
      {
        "stationId": "cx-540",
        "dist": 353.5
      },
      {
        "stationId": "cx-541",
        "dist": 414.5
      },
      {
        "stationId": "cx-542",
        "dist": 463.0
      },
      {
        "stationId": "cx-543",
        "dist": 534.0
      },
      {
        "stationId": "cx-544",
        "dist": 590.8
      },
      {
        "stationId": "cx-545",
        "dist": 611.4
      },
      {
        "stationId": "cx-546",
        "dist": 647.8
      },
      {
        "stationId": "cx-547",
        "dist": 686.9
      },
      {
        "stationId": "cx-548",
        "dist": 732.8
      },
      {
        "stationId": "cx-397",
        "dist": 782.1
      },
      {
        "stationId": "cx-549",
        "dist": 834.1
      },
      {
        "stationId": "cx-550",
        "dist": 877.1
      },
      {
        "stationId": "cx-551",
        "dist": 913.6
      },
      {
        "stationId": "cx-259",
        "dist": 1020.7
      },
      {
        "stationId": "cx-553",
        "dist": 1071.6
      },
      {
        "stationId": "cx-554",
        "dist": 1111.7
      },
      {
        "stationId": "cx-555",
        "dist": 1193.2
      },
      {
        "stationId": "cx-556",
        "dist": 1227.1
      },
      {
        "stationId": "cx-557",
        "dist": 1261.2
      },
      {
        "stationId": "cx-558",
        "dist": 1323.0
      }
    ]
  },
  {
    "id": "N",
    "badge": "N",
    "color": "#fcce0a",
    "textColor": "#111111",
    "dirA": "Queens / Astoria-Ditmars",
    "dirB": "Brooklyn / Coney Island",
    "totalLength": 2203.8,
    "polyline": [
      [
        713.0,
        598.0
      ],
      [
        713.0,
        759.6
      ],
      [
        712.9,
        760.9
      ],
      [
        712.8,
        762.2
      ],
      [
        712.4,
        763.4
      ],
      [
        712.0,
        764.6
      ],
      [
        711.5,
        765.7
      ],
      [
        710.8,
        766.8
      ],
      [
        710.0,
        767.9
      ],
      [
        709.2,
        768.8
      ],
      [
        695.8,
        782.2
      ],
      [
        694.9,
        783.0
      ],
      [
        693.8,
        783.8
      ],
      [
        692.7,
        784.5
      ],
      [
        691.6,
        785.0
      ],
      [
        690.4,
        785.4
      ],
      [
        689.2,
        785.8
      ],
      [
        687.9,
        785.9
      ],
      [
        686.6,
        786.0
      ],
      [
        301.0,
        786.0
      ],
      [
        298.5,
        786.2
      ],
      [
        296.0,
        787.0
      ],
      [
        293.8,
        788.2
      ],
      [
        291.8,
        789.8
      ],
      [
        290.2,
        791.8
      ],
      [
        289.0,
        794.0
      ],
      [
        288.2,
        796.5
      ],
      [
        288.0,
        799.0
      ],
      [
        288.0,
        909.6
      ],
      [
        288.1,
        910.9
      ],
      [
        288.2,
        912.2
      ],
      [
        288.6,
        913.4
      ],
      [
        289.0,
        914.6
      ],
      [
        289.5,
        915.7
      ],
      [
        290.2,
        916.8
      ],
      [
        291.0,
        917.9
      ],
      [
        291.8,
        918.8
      ],
      [
        410.2,
        1037.2
      ],
      [
        411.0,
        1038.1
      ],
      [
        411.8,
        1039.2
      ],
      [
        412.5,
        1040.3
      ],
      [
        413.0,
        1041.4
      ],
      [
        413.4,
        1042.6
      ],
      [
        413.8,
        1043.8
      ],
      [
        413.9,
        1045.1
      ],
      [
        414.0,
        1046.4
      ],
      [
        414.0,
        1185.0
      ],
      [
        414.2,
        1187.5
      ],
      [
        415.0,
        1190.0
      ],
      [
        416.2,
        1192.2
      ],
      [
        417.8,
        1194.2
      ],
      [
        419.8,
        1195.8
      ],
      [
        422.0,
        1197.0
      ],
      [
        424.5,
        1197.8
      ],
      [
        427.0,
        1198.0
      ],
      [
        539.6,
        1198.0
      ],
      [
        540.9,
        1198.1
      ],
      [
        542.2,
        1198.2
      ],
      [
        543.4,
        1198.6
      ],
      [
        544.6,
        1199.0
      ],
      [
        545.7,
        1199.5
      ],
      [
        546.8,
        1200.2
      ],
      [
        547.9,
        1201.0
      ],
      [
        548.8,
        1201.8
      ],
      [
        777.0,
        1430.0
      ],
      [
        778.4,
        1431.7
      ],
      [
        779.5,
        1433.7
      ],
      [
        780.1,
        1435.8
      ],
      [
        780.3,
        1438.0
      ],
      [
        780.1,
        1440.2
      ],
      [
        779.5,
        1442.3
      ],
      [
        778.4,
        1444.3
      ],
      [
        777.0,
        1446.0
      ],
      [
        769.8,
        1453.2
      ],
      [
        769.0,
        1454.1
      ],
      [
        768.2,
        1455.2
      ],
      [
        767.5,
        1456.3
      ],
      [
        767.0,
        1457.4
      ],
      [
        766.6,
        1458.6
      ],
      [
        766.2,
        1459.8
      ],
      [
        766.1,
        1461.1
      ],
      [
        766.0,
        1462.4
      ],
      [
        766.0,
        1734.0
      ],
      [
        766.2,
        1736.5
      ],
      [
        767.0,
        1739.0
      ],
      [
        768.2,
        1741.2
      ],
      [
        769.8,
        1743.2
      ],
      [
        771.8,
        1744.8
      ],
      [
        774.0,
        1746.0
      ],
      [
        776.5,
        1746.8
      ],
      [
        779.0,
        1747.0
      ],
      [
        949.6,
        1747.0
      ],
      [
        950.9,
        1747.1
      ],
      [
        952.2,
        1747.2
      ],
      [
        953.4,
        1747.6
      ],
      [
        954.6,
        1748.0
      ],
      [
        955.7,
        1748.5
      ],
      [
        956.8,
        1749.2
      ],
      [
        957.9,
        1750.0
      ],
      [
        958.8,
        1750.8
      ],
      [
        1028.0,
        1820.0
      ],
      [
        1029.4,
        1821.6
      ],
      [
        1030.5,
        1823.5
      ],
      [
        1031.3,
        1825.4
      ],
      [
        1031.7,
        1827.5
      ],
      [
        1031.9,
        1829.6
      ],
      [
        1031.6,
        1831.6
      ],
      [
        1031.1,
        1833.7
      ],
      [
        1030.2,
        1835.6
      ],
      [
        997.0,
        1895.0
      ]
    ],
    "stops": [
      {
        "stationId": "cx-407",
        "dist": 0.0
      },
      {
        "stationId": "cx-408",
        "dist": 39.8
      },
      {
        "stationId": "cx-409",
        "dist": 66.8
      },
      {
        "stationId": "cx-410",
        "dist": 94.5
      },
      {
        "stationId": "cx-411",
        "dist": 122.9
      },
      {
        "stationId": "cx-412",
        "dist": 141.1
      },
      {
        "stationId": "cx-198",
        "dist": 168.1
      },
      {
        "stationId": "cx-427",
        "dist": 330.3
      },
      {
        "stationId": "cx-428",
        "dist": 453.9
      },
      {
        "stationId": "cx-406",
        "dist": 596.8
      },
      {
        "stationId": "cx-50",
        "dist": 702.0
      },
      {
        "stationId": "cx-337",
        "dist": 781.8
      },
      {
        "stationId": "cx-164",
        "dist": 916.0
      },
      {
        "stationId": "cx-437",
        "dist": 1054.2
      },
      {
        "stationId": "cx-71",
        "dist": 1518.9
      },
      {
        "stationId": "cx-469",
        "dist": 1730.7
      },
      {
        "stationId": "cx-472",
        "dist": 1829.9
      },
      {
        "stationId": "cx-477",
        "dist": 1853.6
      },
      {
        "stationId": "cx-478",
        "dist": 1875.9
      },
      {
        "stationId": "cx-479",
        "dist": 1908.6
      },
      {
        "stationId": "cx-480",
        "dist": 1986.7
      },
      {
        "stationId": "cx-481",
        "dist": 2005.0
      },
      {
        "stationId": "cx-482",
        "dist": 2029.0
      },
      {
        "stationId": "cx-483",
        "dist": 2062.2
      },
      {
        "stationId": "cx-484",
        "dist": 2099.6
      },
      {
        "stationId": "cx-485",
        "dist": 2138.0
      },
      {
        "stationId": "cx-365",
        "dist": 2203.8
      }
    ]
  },
  {
    "id": "Q",
    "badge": "Q",
    "color": "#fcce0a",
    "textColor": "#111111",
    "dirA": "Uptown / 96 St-2 Av",
    "dirB": "Brooklyn / Coney Island",
    "totalLength": 1918.8,
    "polyline": [
      [
        517.0,
        645.0
      ],
      [
        517.0,
        727.0
      ],
      [
        516.8,
        729.5
      ],
      [
        516.0,
        732.0
      ],
      [
        514.8,
        734.2
      ],
      [
        513.2,
        736.2
      ],
      [
        511.2,
        737.8
      ],
      [
        509.0,
        739.0
      ],
      [
        506.5,
        739.8
      ],
      [
        504.0,
        740.0
      ],
      [
        320.4,
        740.0
      ],
      [
        319.1,
        740.1
      ],
      [
        317.8,
        740.2
      ],
      [
        316.6,
        740.6
      ],
      [
        315.4,
        741.0
      ],
      [
        314.3,
        741.5
      ],
      [
        313.2,
        742.2
      ],
      [
        312.1,
        743.0
      ],
      [
        311.2,
        743.8
      ],
      [
        291.8,
        763.2
      ],
      [
        291.0,
        764.1
      ],
      [
        290.2,
        765.2
      ],
      [
        289.5,
        766.3
      ],
      [
        289.0,
        767.4
      ],
      [
        288.6,
        768.6
      ],
      [
        288.2,
        769.8
      ],
      [
        288.1,
        771.1
      ],
      [
        288.0,
        772.4
      ],
      [
        288.0,
        786.0
      ],
      [
        288.0,
        909.6
      ],
      [
        288.1,
        910.9
      ],
      [
        288.2,
        912.2
      ],
      [
        288.6,
        913.4
      ],
      [
        289.0,
        914.6
      ],
      [
        289.5,
        915.7
      ],
      [
        290.2,
        916.8
      ],
      [
        291.0,
        917.9
      ],
      [
        291.8,
        918.8
      ],
      [
        410.2,
        1037.2
      ],
      [
        411.0,
        1038.1
      ],
      [
        411.8,
        1039.2
      ],
      [
        412.5,
        1040.3
      ],
      [
        413.0,
        1041.4
      ],
      [
        413.4,
        1042.6
      ],
      [
        413.8,
        1043.8
      ],
      [
        413.9,
        1045.1
      ],
      [
        414.0,
        1046.4
      ],
      [
        414.0,
        1185.0
      ],
      [
        414.2,
        1187.5
      ],
      [
        415.0,
        1190.0
      ],
      [
        416.2,
        1192.2
      ],
      [
        417.8,
        1194.2
      ],
      [
        419.8,
        1195.8
      ],
      [
        422.0,
        1197.0
      ],
      [
        424.5,
        1197.8
      ],
      [
        427.0,
        1198.0
      ],
      [
        539.6,
        1198.0
      ],
      [
        540.9,
        1198.1
      ],
      [
        542.2,
        1198.2
      ],
      [
        543.4,
        1198.6
      ],
      [
        544.6,
        1199.0
      ],
      [
        545.7,
        1199.5
      ],
      [
        546.8,
        1200.2
      ],
      [
        547.9,
        1201.0
      ],
      [
        548.8,
        1201.8
      ],
      [
        785.0,
        1438.0
      ],
      [
        1112.6,
        1765.6
      ],
      [
        1114.3,
        1767.6
      ],
      [
        1115.5,
        1769.9
      ],
      [
        1116.2,
        1772.4
      ],
      [
        1116.4,
        1774.9
      ],
      [
        1116.1,
        1777.5
      ],
      [
        1115.4,
        1780.0
      ],
      [
        1114.1,
        1782.2
      ],
      [
        1112.4,
        1784.2
      ],
      [
        997.0,
        1895.0
      ]
    ],
    "stops": [
      {
        "stationId": "cx-402",
        "dist": 0.0
      },
      {
        "stationId": "cx-403",
        "dist": 39.7
      },
      {
        "stationId": "cx-404",
        "dist": 76.1
      },
      {
        "stationId": "cx-330",
        "dist": 149.3
      },
      {
        "stationId": "cx-406",
        "dist": 347.5
      },
      {
        "stationId": "cx-50",
        "dist": 455.5
      },
      {
        "stationId": "cx-337",
        "dist": 535.3
      },
      {
        "stationId": "cx-164",
        "dist": 669.5
      },
      {
        "stationId": "cx-437",
        "dist": 807.7
      },
      {
        "stationId": "cx-343",
        "dist": 1212.6
      },
      {
        "stationId": "cx-71",
        "dist": 1274.8
      },
      {
        "stationId": "cx-345",
        "dist": 1333.9
      },
      {
        "stationId": "cx-346",
        "dist": 1476.3
      },
      {
        "stationId": "cx-442",
        "dist": 1500.4
      },
      {
        "stationId": "cx-347",
        "dist": 1524.4
      },
      {
        "stationId": "cx-444",
        "dist": 1537.1
      },
      {
        "stationId": "cx-445",
        "dist": 1549.9
      },
      {
        "stationId": "cx-348",
        "dist": 1562.6
      },
      {
        "stationId": "cx-447",
        "dist": 1592.7
      },
      {
        "stationId": "cx-448",
        "dist": 1635.0
      },
      {
        "stationId": "cx-449",
        "dist": 1656.5
      },
      {
        "stationId": "cx-349",
        "dist": 1682.8
      },
      {
        "stationId": "cx-451",
        "dist": 1699.1
      },
      {
        "stationId": "cx-452",
        "dist": 1711.2
      },
      {
        "stationId": "cx-350",
        "dist": 1725.5
      },
      {
        "stationId": "cx-351",
        "dist": 1748.4
      },
      {
        "stationId": "cx-455",
        "dist": 1817.1
      },
      {
        "stationId": "cx-389",
        "dist": 1885.8
      },
      {
        "stationId": "cx-365",
        "dist": 1918.8
      }
    ]
  },
  {
    "id": "R",
    "badge": "R",
    "color": "#fcce0a",
    "textColor": "#111111",
    "dirA": "Queens / Forest Hills-71 Av",
    "dirB": "Brooklyn / Bay Ridge-95 St",
    "totalLength": 2332.2,
    "polyline": [
      [
        1125.0,
        699.0
      ],
      [
        830.4,
        699.0
      ],
      [
        829.1,
        699.1
      ],
      [
        827.8,
        699.2
      ],
      [
        826.6,
        699.6
      ],
      [
        825.4,
        700.0
      ],
      [
        824.3,
        700.5
      ],
      [
        823.2,
        701.2
      ],
      [
        822.1,
        702.0
      ],
      [
        821.2,
        702.8
      ],
      [
        741.8,
        782.2
      ],
      [
        740.9,
        783.0
      ],
      [
        739.8,
        783.8
      ],
      [
        738.7,
        784.5
      ],
      [
        737.6,
        785.0
      ],
      [
        736.4,
        785.4
      ],
      [
        735.2,
        785.8
      ],
      [
        733.9,
        785.9
      ],
      [
        732.6,
        786.0
      ],
      [
        692.0,
        786.0
      ],
      [
        301.0,
        786.0
      ],
      [
        298.5,
        786.2
      ],
      [
        296.0,
        787.0
      ],
      [
        293.8,
        788.2
      ],
      [
        291.8,
        789.8
      ],
      [
        290.2,
        791.8
      ],
      [
        289.0,
        794.0
      ],
      [
        288.2,
        796.5
      ],
      [
        288.0,
        799.0
      ],
      [
        288.0,
        909.6
      ],
      [
        288.1,
        910.9
      ],
      [
        288.2,
        912.2
      ],
      [
        288.6,
        913.4
      ],
      [
        289.0,
        914.6
      ],
      [
        289.5,
        915.7
      ],
      [
        290.2,
        916.8
      ],
      [
        291.0,
        917.9
      ],
      [
        291.8,
        918.8
      ],
      [
        410.2,
        1037.2
      ],
      [
        411.0,
        1038.1
      ],
      [
        411.8,
        1039.2
      ],
      [
        412.5,
        1040.3
      ],
      [
        413.0,
        1041.4
      ],
      [
        413.4,
        1042.6
      ],
      [
        413.8,
        1043.8
      ],
      [
        413.9,
        1045.1
      ],
      [
        414.0,
        1046.4
      ],
      [
        414.0,
        1198.0
      ],
      [
        414.0,
        1400.0
      ],
      [
        414.2,
        1402.5
      ],
      [
        415.0,
        1405.0
      ],
      [
        416.2,
        1407.2
      ],
      [
        417.8,
        1409.2
      ],
      [
        419.8,
        1410.8
      ],
      [
        422.0,
        1412.0
      ],
      [
        424.5,
        1412.8
      ],
      [
        427.0,
        1413.0
      ],
      [
        753.0,
        1413.0
      ],
      [
        755.5,
        1413.2
      ],
      [
        758.0,
        1414.0
      ],
      [
        760.2,
        1415.2
      ],
      [
        762.2,
        1416.8
      ],
      [
        763.8,
        1418.8
      ],
      [
        765.0,
        1421.0
      ],
      [
        765.8,
        1423.5
      ],
      [
        766.0,
        1426.0
      ],
      [
        766.0,
        1457.0
      ],
      [
        766.0,
        1747.0
      ],
      [
        766.0,
        1860.0
      ]
    ],
    "stops": [
      {
        "stationId": "cx-231",
        "dist": 0.0
      },
      {
        "stationId": "cx-317",
        "dist": 30.2
      },
      {
        "stationId": "cx-318",
        "dist": 60.5
      },
      {
        "stationId": "cx-319",
        "dist": 106.0
      },
      {
        "stationId": "cx-320",
        "dist": 127.4
      },
      {
        "stationId": "cx-321",
        "dist": 159.2
      },
      {
        "stationId": "cx-232",
        "dist": 219.7
      },
      {
        "stationId": "cx-323",
        "dist": 232.2
      },
      {
        "stationId": "cx-324",
        "dist": 244.6
      },
      {
        "stationId": "cx-325",
        "dist": 262.0
      },
      {
        "stationId": "cx-326",
        "dist": 276.2
      },
      {
        "stationId": "cx-327",
        "dist": 379.8
      },
      {
        "stationId": "cx-233",
        "dist": 418.3
      },
      {
        "stationId": "cx-427",
        "dist": 602.6
      },
      {
        "stationId": "cx-428",
        "dist": 726.2
      },
      {
        "stationId": "cx-406",
        "dist": 869.1
      },
      {
        "stationId": "cx-429",
        "dist": 932.2
      },
      {
        "stationId": "cx-50",
        "dist": 974.3
      },
      {
        "stationId": "cx-337",
        "dist": 1054.2
      },
      {
        "stationId": "cx-432",
        "dist": 1130.5
      },
      {
        "stationId": "cx-433",
        "dist": 1155.3
      },
      {
        "stationId": "cx-164",
        "dist": 1188.4
      },
      {
        "stationId": "cx-435",
        "dist": 1238.1
      },
      {
        "stationId": "cx-436",
        "dist": 1291.8
      },
      {
        "stationId": "cx-437",
        "dist": 1329.4
      },
      {
        "stationId": "cx-458",
        "dist": 1385.4
      },
      {
        "stationId": "cx-459",
        "dist": 1436.9
      },
      {
        "stationId": "cx-460",
        "dist": 1501.2
      },
      {
        "stationId": "cx-461",
        "dist": 1541.6
      },
      {
        "stationId": "cx-462",
        "dist": 1609.6
      },
      {
        "stationId": "cx-249",
        "dist": 1782.8
      },
      {
        "stationId": "cx-343",
        "dist": 1865.7
      },
      {
        "stationId": "cx-71",
        "dist": 1919.2
      },
      {
        "stationId": "cx-465",
        "dist": 1962.1
      },
      {
        "stationId": "cx-466",
        "dist": 2001.7
      },
      {
        "stationId": "cx-467",
        "dist": 2038.0
      },
      {
        "stationId": "cx-468",
        "dist": 2094.3
      },
      {
        "stationId": "cx-469",
        "dist": 2117.2
      },
      {
        "stationId": "cx-470",
        "dist": 2144.6
      },
      {
        "stationId": "cx-471",
        "dist": 2171.6
      },
      {
        "stationId": "cx-472",
        "dist": 2219.2
      },
      {
        "stationId": "cx-473",
        "dist": 2247.4
      },
      {
        "stationId": "cx-474",
        "dist": 2275.7
      },
      {
        "stationId": "cx-475",
        "dist": 2304.0
      },
      {
        "stationId": "cx-476",
        "dist": 2332.2
      }
    ]
  },
  {
    "id": "W",
    "badge": "W",
    "color": "#fcce0a",
    "textColor": "#111111",
    "dirA": "Queens / Astoria-Ditmars",
    "dirB": "Manhattan / Whitehall St",
    "totalLength": 1272.0,
    "polyline": [
      [
        713.0,
        598.0
      ],
      [
        713.0,
        759.6
      ],
      [
        712.9,
        760.9
      ],
      [
        712.8,
        762.2
      ],
      [
        712.4,
        763.4
      ],
      [
        712.0,
        764.6
      ],
      [
        711.5,
        765.7
      ],
      [
        710.8,
        766.8
      ],
      [
        710.0,
        767.9
      ],
      [
        709.2,
        768.8
      ],
      [
        695.8,
        782.2
      ],
      [
        694.9,
        783.0
      ],
      [
        693.8,
        783.8
      ],
      [
        692.7,
        784.5
      ],
      [
        691.6,
        785.0
      ],
      [
        690.4,
        785.4
      ],
      [
        689.2,
        785.8
      ],
      [
        687.9,
        785.9
      ],
      [
        686.6,
        786.0
      ],
      [
        301.0,
        786.0
      ],
      [
        298.5,
        786.2
      ],
      [
        296.0,
        787.0
      ],
      [
        293.8,
        788.2
      ],
      [
        291.8,
        789.8
      ],
      [
        290.2,
        791.8
      ],
      [
        289.0,
        794.0
      ],
      [
        288.2,
        796.5
      ],
      [
        288.0,
        799.0
      ],
      [
        288.0,
        909.6
      ],
      [
        288.1,
        910.9
      ],
      [
        288.2,
        912.2
      ],
      [
        288.6,
        913.4
      ],
      [
        289.0,
        914.6
      ],
      [
        289.5,
        915.7
      ],
      [
        290.2,
        916.8
      ],
      [
        291.0,
        917.9
      ],
      [
        291.8,
        918.8
      ],
      [
        410.2,
        1037.2
      ],
      [
        411.0,
        1038.1
      ],
      [
        411.8,
        1039.2
      ],
      [
        412.5,
        1040.3
      ],
      [
        413.0,
        1041.4
      ],
      [
        413.4,
        1042.6
      ],
      [
        413.8,
        1043.8
      ],
      [
        413.9,
        1045.1
      ],
      [
        414.0,
        1046.4
      ],
      [
        414.0,
        1198.0
      ],
      [
        414.0,
        1413.0
      ]
    ],
    "stops": [
      {
        "stationId": "cx-407",
        "dist": 0.0
      },
      {
        "stationId": "cx-408",
        "dist": 39.8
      },
      {
        "stationId": "cx-409",
        "dist": 66.8
      },
      {
        "stationId": "cx-410",
        "dist": 94.5
      },
      {
        "stationId": "cx-411",
        "dist": 122.9
      },
      {
        "stationId": "cx-412",
        "dist": 141.1
      },
      {
        "stationId": "cx-198",
        "dist": 168.1
      },
      {
        "stationId": "cx-427",
        "dist": 330.3
      },
      {
        "stationId": "cx-428",
        "dist": 453.9
      },
      {
        "stationId": "cx-406",
        "dist": 596.8
      },
      {
        "stationId": "cx-429",
        "dist": 659.9
      },
      {
        "stationId": "cx-50",
        "dist": 702.0
      },
      {
        "stationId": "cx-337",
        "dist": 781.8
      },
      {
        "stationId": "cx-432",
        "dist": 858.2
      },
      {
        "stationId": "cx-433",
        "dist": 882.9
      },
      {
        "stationId": "cx-164",
        "dist": 916.0
      },
      {
        "stationId": "cx-435",
        "dist": 965.7
      },
      {
        "stationId": "cx-436",
        "dist": 1019.4
      },
      {
        "stationId": "cx-437",
        "dist": 1057.0
      },
      {
        "stationId": "cx-458",
        "dist": 1113.0
      },
      {
        "stationId": "cx-459",
        "dist": 1164.5
      },
      {
        "stationId": "cx-460",
        "dist": 1228.8
      },
      {
        "stationId": "cx-461",
        "dist": 1272.0
      }
    ]
  },
  {
    "id": "S-42",
    "badge": "S",
    "color": "#6c6e72",
    "textColor": "#FFFFFF",
    "dirA": "Westbound / Times Sq-42 St",
    "dirB": "Eastbound / Grand Central-42 St",
    "totalLength": 200.0,
    "polyline": [
      [
        257.0,
        877.0
      ],
      [
        457.0,
        877.0
      ]
    ],
    "stops": [
      {
        "stationId": "cx-50",
        "dist": 0.0
      },
      {
        "stationId": "cx-160",
        "dist": 200.0
      }
    ]
  },
  {
    "id": "S-FK",
    "badge": "S",
    "color": "#6c6e72",
    "textColor": "#FFFFFF",
    "dirA": "Northbound / Franklin Av",
    "dirB": "Southbound / Prospect Park",
    "totalLength": 169.0,
    "polyline": [
      [
        953.0,
        1386.0
      ],
      [
        953.0,
        1555.0
      ]
    ],
    "stops": [
      {
        "stationId": "cx-253",
        "dist": 0.0
      },
      {
        "stationId": "cx-561",
        "dist": 55.7
      },
      {
        "stationId": "cx-562",
        "dist": 149.3
      },
      {
        "stationId": "cx-346",
        "dist": 169.0
      }
    ]
  },
  {
    "id": "S-RK",
    "badge": "S",
    "color": "#6c6e72",
    "textColor": "#FFFFFF",
    "dirA": "Northbound / Broad Channel",
    "dirB": "Southbound / Rockaway Park",
    "totalLength": 237.6,
    "polyline": [
      [
        1473.0,
        1266.0
      ],
      [
        1525.8,
        1318.8
      ],
      [
        1527.4,
        1320.8
      ],
      [
        1528.6,
        1323.0
      ],
      [
        1529.4,
        1325.5
      ],
      [
        1529.6,
        1328.0
      ],
      [
        1529.4,
        1330.5
      ],
      [
        1528.6,
        1333.0
      ],
      [
        1527.4,
        1335.2
      ],
      [
        1525.8,
        1337.2
      ],
      [
        1425.0,
        1438.0
      ]
    ],
    "stops": [
      {
        "stationId": "cx-274",
        "dist": 0.0
      },
      {
        "stationId": "cx-281",
        "dist": 63.4
      },
      {
        "stationId": "cx-282",
        "dist": 110.3
      },
      {
        "stationId": "cx-283",
        "dist": 173.7
      },
      {
        "stationId": "cx-284",
        "dist": 237.6
      }
    ]
  },
  {
    "id": "SIR",
    "badge": "SIR",
    "color": "#195faf",
    "textColor": "#FFFFFF",
    "dirA": "Northbound / St George Ferry",
    "dirB": "Southbound / Tottenville",
    "totalLength": 436.4,
    "polyline": [
      [
        421.0,
        1587.0
      ],
      [
        421.0,
        1646.6
      ],
      [
        420.9,
        1647.9
      ],
      [
        420.8,
        1649.2
      ],
      [
        420.4,
        1650.4
      ],
      [
        420.0,
        1651.6
      ],
      [
        419.5,
        1652.7
      ],
      [
        418.8,
        1653.8
      ],
      [
        418.0,
        1654.9
      ],
      [
        417.2,
        1655.8
      ],
      [
        158.0,
        1915.0
      ]
    ],
    "stops": [
      {
        "stationId": "cx-569",
        "dist": 0.0
      },
      {
        "stationId": "cx-570",
        "dist": 21.2
      },
      {
        "stationId": "cx-571",
        "dist": 42.5
      },
      {
        "stationId": "cx-572",
        "dist": 76.2
      },
      {
        "stationId": "cx-573",
        "dist": 94.4
      },
      {
        "stationId": "cx-574",
        "dist": 116.3
      },
      {
        "stationId": "cx-575",
        "dist": 144.3
      },
      {
        "stationId": "cx-576",
        "dist": 161.9
      },
      {
        "stationId": "cx-577",
        "dist": 179.8
      },
      {
        "stationId": "cx-578",
        "dist": 205.6
      },
      {
        "stationId": "cx-579",
        "dist": 234.7
      },
      {
        "stationId": "cx-580",
        "dist": 248.9
      },
      {
        "stationId": "cx-581",
        "dist": 270.3
      },
      {
        "stationId": "cx-582",
        "dist": 288.2
      },
      {
        "stationId": "cx-583",
        "dist": 311.3
      },
      {
        "stationId": "cx-584",
        "dist": 332.7
      },
      {
        "stationId": "cx-585",
        "dist": 356.3
      },
      {
        "stationId": "cx-586",
        "dist": 382.2
      },
      {
        "stationId": "cx-587",
        "dist": 404.7
      },
      {
        "stationId": "cx-588",
        "dist": 421.0
      },
      {
        "stationId": "cx-589",
        "dist": 436.4
      }
    ]
  }
];

export const GTFS_STOP_TO_STATION: Record<string, string> = {
  "R43": "cx-474",
  "M01": "cx-401",
  "127": "cx-50",
  "S17": "cx-583",
  "S01": "cx-253",
  "254": "cx-89",
  "726": "cx-204",
  "713": "cx-194",
  "615": "cx-145",
  "M11": "cx-394",
  "F16": "cx-368",
  "F33": "cx-383",
  "233": "cx-69",
  "M05": "cx-399",
  "S30": "cx-570",
  "A36": "cx-245",
  "604": "cx-135",
  "D09": "cx-292",
  "629": "cx-158",
  "219": "cx-34",
  "F39": "cx-388",
  "N09": "cx-484",
  "610": "cx-140",
  "F32": "cx-382",
  "R13": "cx-428",
  "B22": "cx-363",
  "622": "cx-151",
  "H14": "cx-283",
  "F05": "cx-228",
  "R19": "cx-433",
  "R18": "cx-432",
  "114": "cx-11",
  "A03": "cx-206",
  "M16": "cx-390",
  "720": "cx-200",
  "A16": "cx-216",
  "A41": "cx-249",
  "R39": "cx-470",
  "A52": "cx-260",
  "G34": "cx-524",
  "D30": "cx-445",
  "G20": "cx-327",
  "418": "cx-65",
  "212": "cx-27",
  "503": "cx-23",
  "B18": "cx-359",
  "G29": "cx-519",
  "G21": "cx-233",
  "406": "cx-96",
  "R23": "cx-437",
  "110": "cx-7",
  "G09": "cx-317",
  "A51": "cx-259",
  "R01": "cx-407",
  "246": "cx-81",
  "L15": "cx-547",
  "725": "cx-50",
  "S25": "cx-575",
  "H01": "cx-271",
  "J22": "cx-497",
  "A20": "cx-220",
  "A57": "cx-264",
  "G15": "cx-323",
  "D34": "cx-449",
  "103": "cx-1",
  "238": "cx-74",
  "637": "cx-166",
  "D29": "cx-444",
  "705": "cx-186",
  "A15": "cx-215",
  "D18": "cx-338",
  "419": "cx-171",
  "N08": "cx-483",
  "115": "cx-12",
  "226": "cx-42",
  "136": "cx-59",
  "410": "cx-100",
  "D14": "cx-237",
  "D08": "cx-291",
  "M20": "cx-512",
  "L10": "cx-542",
  "A30": "cx-240",
  "A46": "cx-254",
  "N03": "cx-478",
  "504": "cx-26",
  "R06": "cx-411",
  "D03": "cx-286",
  "619": "cx-149",
  "M10": "cx-395",
  "242": "cx-77",
  "F22": "cx-373",
  "611": "cx-141",
  "Q05": "cx-402",
  "229": "cx-65",
  "S29": "cx-571",
  "M04": "cx-400",
  "A10": "cx-211",
  "R30": "cx-343",
  "633": "cx-162",
  "119": "cx-16",
  "B04": "cx-328",
  "204": "cx-19",
  "J14": "cx-490",
  "L24": "cx-553",
  "R29": "cx-249",
  "234": "cx-70",
  "L25": "cx-554",
  "D24": "cx-71",
  "606": "cx-136",
  "F27": "cx-378",
  "D42": "cx-389",
  "F34": "cx-384",
  "414": "cx-104",
  "301": "cx-38",
  "132": "cx-55",
  "H08": "cx-277",
  "218": "cx-33",
  "201": "cx-18",
  "F15": "cx-367",
  "J13": "cx-489",
  "F01": "cx-309",
  "614": "cx-144",
  "118": "cx-15",
  "R14": "cx-406",
  "607": "cx-137",
  "B21": "cx-362",
  "623": "cx-152",
  "230": "cx-66",
  "H13": "cx-282",
  "R15": "cx-429",
  "D12": "cx-295",
  "S16": "cx-584",
  "255": "cx-90",
  "714": "cx-195",
  "213": "cx-28",
  "409": "cx-99",
  "Q04": "cx-403",
  "F12": "cx-236",
  "G30": "cx-520",
  "A24": "cx-48",
  "R25": "cx-459",
  "208": "cx-23",
  "128": "cx-51",
  "D38": "cx-452",
  "A61": "cx-267",
  "R42": "cx-473",
  "D43": "cx-365",
  "628": "cx-157",
  "G16": "cx-324",
  "L29": "cx-558",
  "A31": "cx-241",
  "G22": "cx-199",
  "237": "cx-73",
  "J31": "cx-504",
  "D19": "cx-339",
  "M09": "cx-396",
  "618": "cx-148",
  "H02": "cx-272",
  "S21": "cx-579",
  "123": "cx-46",
  "B17": "cx-358",
  "250": "cx-85",
  "709": "cx-190",
  "J23": "cx-498",
  "L11": "cx-543",
  "J17": "cx-493",
  "702": "cx-185",
  "638": "cx-167",
  "B10": "cx-331",
  "227": "cx-43",
  "A19": "cx-219",
  "R36": "cx-469",
  "F04": "cx-312",
  "A55": "cx-263",
  "R22": "cx-436",
  "111": "cx-8",
  "S26": "cx-574",
  "A34": "cx-244",
  "A02": "cx-205",
  "D33": "cx-448",
  "245": "cx-80",
  "708": "cx-189",
  "M14": "cx-391",
  "405": "cx-95",
  "L03": "cx-164",
  "L14": "cx-546",
  "D15": "cx-308",
  "719": "cx-199",
  "135": "cx-58",
  "A63": "cx-268",
  "M21": "cx-513",
  "L05": "cx-539",
  "D04": "cx-287",
  "249": "cx-84",
  "R26": "cx-460",
  "J19": "cx-494",
  "A40": "cx-248",
  "G08": "cx-231",
  "L20": "cx-550",
  "G33": "cx-523",
  "S11": "cx-588",
  "L26": "cx-555",
  "131": "cx-54",
  "L19": "cx-549",
  "724": "cx-202",
  "F21": "cx-372",
  "241": "cx-76",
  "F29": "cx-379",
  "F35": "cx-385",
  "415": "cx-37",
  "S22": "cx-578",
  "H07": "cx-276",
  "222": "cx-37",
  "R31": "cx-71",
  "209": "cx-24",
  "D25": "cx-345",
  "D39": "cx-350",
  "B12": "cx-353",
  "A32": "cx-242",
  "G07": "cx-227",
  "G24": "cx-516",
  "A11": "cx-212",
  "413": "cx-103",
  "101": "cx-0",
  "A25": "cx-224",
  "632": "cx-161",
  "122": "cx-45",
  "A47": "cx-255",
  "207": "cx-22",
  "G12": "cx-320",
  "N04": "cx-479",
  "A12": "cx-213",
  "R05": "cx-410",
  "A43": "cx-251",
  "D37": "cx-451",
  "A60": "cx-266",
  "R35": "cx-468",
  "G18": "cx-325",
  "G36": "cx-526",
  "639": "cx-168",
  "423": "cx-68",
  "117": "cx-14",
  "608": "cx-138",
  "634": "cx-163",
  "H06": "cx-275",
  "408": "cx-98",
  "F11": "cx-235",
  "D26": "cx-346",
  "129": "cx-52",
  "R24": "cx-458",
  "F07": "cx-230",
  "N05": "cx-480",
  "R16": "cx-50",
  "112": "cx-9",
  "302": "cx-39",
  "A06": "cx-208",
  "107": "cx-4",
  "J30": "cx-503",
  "715": "cx-196",
  "F20": "cx-371",
  "A48": "cx-256",
  "Q03": "cx-404",
  "231": "cx-67",
  "A22": "cx-222",
  "A54": "cx-262",
  "R41": "cx-472",
  "A38": "cx-65",
  "602": "cx-133",
  "D11": "cx-104",
  "627": "cx-156",
  "D32": "cx-447",
  "139": "cx-62",
  "R08": "cx-412",
  "D21": "cx-341",
  "S20": "cx-580",
  "J12": "cx-488",
  "134": "cx-57",
  "F02": "cx-310",
  "F30": "cx-380",
  "501": "cx-107",
  "G31": "cx-521",
  "B16": "cx-357",
  "251": "cx-86",
  "214": "cx-29",
  "624": "cx-153",
  "H10": "cx-279",
  "M22": "cx-65",
  "R21": "cx-435",
  "L12": "cx-544",
  "902": "cx-50",
  "S15": "cx-585",
  "256": "cx-91",
  "701": "cx-184",
  "S04": "cx-562",
  "D05": "cx-288",
  "236": "cx-72",
  "M08": "cx-397",
  "124": "cx-47",
  "F24": "cx-375",
  "617": "cx-147",
  "A18": "cx-218",
  "H03": "cx-273",
  "244": "cx-79",
  "710": "cx-191",
  "J24": "cx-499",
  "L21": "cx-551",
  "R32": "cx-465",
  "631": "cx-160",
  "J16": "cx-492",
  "B08": "cx-330",
  "R27": "cx-461",
  "217": "cx-32",
  "L27": "cx-556",
  "210": "cx-25",
  "D16": "cx-336",
  "F36": "cx-386",
  "416": "cx-106",
  "B20": "cx-361",
  "B13": "cx-354",
  "F25": "cx-376",
  "138": "cx-61",
  "D20": "cx-242",
  "G26": "cx-517",
  "M18": "cx-367",
  "L06": "cx-540",
  "D40": "cx-351",
  "A27": "cx-238",
  "R04": "cx-409",
  "402": "cx-94",
  "H11": "cx-280",
  "L02": "cx-537",
  "601": "cx-132",
  "723": "cx-160",
  "613": "cx-143",
  "S27": "cx-573",
  "J20": "cx-495",
  "A64": "cx-269",
  "A07": "cx-209",
  "106": "cx-3",
  "121": "cx-44",
  "206": "cx-21",
  "G13": "cx-321",
  "635": "cx-164",
  "D13": "cx-213",
  "D27": "cx-442",
  "248": "cx-83",
  "707": "cx-188",
  "R44": "cx-475",
  "412": "cx-102",
  "221": "cx-36",
  "108": "cx-5",
  "125": "cx-48",
  "H04": "cx-274",
  "A44": "cx-252",
  "A49": "cx-257",
  "711": "cx-192",
  "B23": "cx-364",
  "G11": "cx-319",
  "S09": "cx-589",
  "J27": "cx-259",
  "L17": "cx-397",
  "R09": "cx-198",
  "M13": "cx-392",
  "S23": "cx-577",
  "G06": "cx-226",
  "716": "cx-197",
  "A17": "cx-217",
  "F06": "cx-229",
  "130": "cx-53",
  "A42": "cx-250",
  "R20": "cx-164",
  "224": "cx-40",
  "N06": "cx-481",
  "A05": "cx-207",
  "G35": "cx-525",
  "616": "cx-146",
  "J29": "cx-502",
  "D22": "cx-342",
  "N10": "cx-485",
  "252": "cx-87",
  "S19": "cx-581",
  "232": "cx-68",
  "M06": "cx-398",
  "H15": "cx-284",
  "L13": "cx-545",
  "D10": "cx-293",
  "257": "cx-92",
  "S14": "cx-586",
  "502": "cx-108",
  "G32": "cx-522",
  "215": "cx-30",
  "F09": "cx-234",
  "407": "cx-97",
  "A21": "cx-221",
  "S31": "cx-569",
  "Q01": "cx-437",
  "A53": "cx-261",
  "113": "cx-10",
  "603": "cx-134",
  "R34": "cx-467",
  "E01": "cx-246",
  "S03": "cx-561",
  "D31": "cx-348",
  "G19": "cx-326",
  "F03": "cx-311",
  "133": "cx-56",
  "420": "cx-172",
  "609": "cx-139",
  "116": "cx-13",
  "R11": "cx-427",
  "F18": "cx-369",
  "F31": "cx-381",
  "B15": "cx-356",
  "H09": "cx-278",
  "M23": "cx-514",
  "625": "cx-154",
  "R17": "cx-337",
  "901": "cx-160",
  "142": "cx-63",
  "D06": "cx-289",
  "640": "cx-169",
  "A14": "cx-214",
  "211": "cx-26",
  "N07": "cx-482",
  "225": "cx-41",
  "B14": "cx-355",
  "R45": "cx-476",
  "G28": "cx-518",
  "A33": "cx-243",
  "411": "cx-101",
  "A09": "cx-9",
  "G05": "cx-225",
  "109": "cx-6",
  "R40": "cx-471",
  "A59": "cx-265",
  "A50": "cx-258",
  "G14": "cx-232",
  "D35": "cx-349",
  "626": "cx-155",
  "R03": "cx-408",
  "216": "cx-31",
  "D01": "cx-285",
  "706": "cx-187",
  "243": "cx-78",
  "F23": "cx-374",
  "F26": "cx-377",
  "F38": "cx-387",
  "205": "cx-20",
  "L16": "cx-548",
  "L28": "cx-557",
  "721": "cx-201",
  "621": "cx-150",
  "S24": "cx-576",
  "137": "cx-60",
  "A65": "cx-270",
  "B19": "cx-360",
  "M19": "cx-511",
  "R33": "cx-466",
  "239": "cx-75",
  "636": "cx-165",
  "D28": "cx-347",
  "R28": "cx-462",
  "J28": "cx-501",
  "712": "cx-193",
  "D41": "cx-455",
  "J21": "cx-496",
  "L22": "cx-259",
  "104": "cx-2",
  "G10": "cx-318",
  "A28": "cx-239",
  "H12": "cx-281",
  "126": "cx-49",
  "120": "cx-17",
  "A45": "cx-253",
  "630": "cx-159",
  "N02": "cx-477",
  "S13": "cx-587",
  "235": "cx-71",
  "247": "cx-82",
  "401": "cx-93",
  "D17": "cx-337",
  "505": "cx-111",
  "L01": "cx-536",
  "718": "cx-198",
  "612": "cx-142",
  "M12": "cx-393",
  "S28": "cx-572",
  "228": "cx-64",
  "220": "cx-35",
  "D07": "cx-290",
  "L08": "cx-541",
  "B06": "cx-329",
  "J15": "cx-491",
  "S18": "cx-582",
  "F14": "cx-366",
  "253": "cx-88"
};

export const GTFS_DIR_LABELS: Record<string, { N: string; S: string }> = {
  "R43": {
    "N": "Manhattan",
    "S": "Bay Ridge"
  },
  "M01": {
    "N": "Inbound",
    "S": "Last Stop"
  },
  "127": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "S17": {
    "N": "Ferry",
    "S": "South Shore"
  },
  "S01": {
    "N": "Last Stop",
    "S": "Prospect Park"
  },
  "254": {
    "N": "Manhattan",
    "S": "New Lots"
  },
  "726": {
    "N": "Last Stop",
    "S": "Queens"
  },
  "713": {
    "N": "Outbound",
    "S": "Manhattan"
  },
  "615": {
    "N": "Northbound",
    "S": "Manhattan"
  },
  "M11": {
    "N": "Outbound",
    "S": "Manhattan"
  },
  "F16": {
    "N": "Uptown",
    "S": "Brooklyn"
  },
  "F33": {
    "N": "Manhattan",
    "S": "Southbound"
  },
  "233": {
    "N": "Manhattan",
    "S": "Outbound"
  },
  "M05": {
    "N": "Inbound",
    "S": "Middle Village"
  },
  "S30": {
    "N": "Ferry",
    "S": "South Shore"
  },
  "A36": {
    "N": "Uptown",
    "S": "Brooklyn"
  },
  "604": {
    "N": "Pelham Bay",
    "S": "Manhattan"
  },
  "D09": {
    "N": "Northbound",
    "S": "Manhattan"
  },
  "629": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "219": {
    "N": "Northbound",
    "S": "Manhattan"
  },
  "F39": {
    "N": "Manhattan",
    "S": "Coney Island"
  },
  "N09": {
    "N": "Manhattan",
    "S": "Coney Island"
  },
  "610": {
    "N": "Northbound",
    "S": "Manhattan"
  },
  "F32": {
    "N": "Manhattan",
    "S": "Southbound"
  },
  "R13": {
    "N": "Queens",
    "S": "Downtown"
  },
  "B22": {
    "N": "Manhattan",
    "S": "Coney Island"
  },
  "622": {
    "N": "The Bronx",
    "S": "Downtown"
  },
  "H14": {
    "N": "Inbound",
    "S": "Rockaway Park"
  },
  "F05": {
    "N": "Jamaica",
    "S": "Manhattan"
  },
  "R19": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "R18": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "114": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "A03": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "M16": {
    "N": "Outbound",
    "S": "Manhattan"
  },
  "720": {
    "N": "Outbound",
    "S": "Manhattan"
  },
  "A16": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "A41": {
    "N": "Manhattan",
    "S": "Outbound"
  },
  "R39": {
    "N": "Manhattan",
    "S": "Southbound"
  },
  "A52": {
    "N": "Manhattan",
    "S": "Outbound"
  },
  "G34": {
    "N": "Queens",
    "S": "Southbound"
  },
  "D30": {
    "N": "Manhattan",
    "S": "Southbound"
  },
  "G20": {
    "N": "Outbound",
    "S": "Manhattan"
  },
  "418": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "212": {
    "N": "Northbound",
    "S": "Manhattan"
  },
  "503": {
    "N": "Eastchester",
    "S": "Manhattan"
  },
  "B18": {
    "N": "Manhattan",
    "S": "Southbound"
  },
  "G29": {
    "N": "Queens",
    "S": "Southbound"
  },
  "G21": {
    "N": "Outbound",
    "S": "Manhattan"
  },
  "406": {
    "N": "Northbound",
    "S": "Manhattan"
  },
  "R23": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "110": {
    "N": "The Bronx",
    "S": "Downtown"
  },
  "G09": {
    "N": "Outbound",
    "S": "Manhattan"
  },
  "A51": {
    "N": "Manhattan",
    "S": "Outbound"
  },
  "R01": {
    "N": "Last Stop",
    "S": "Manhattan"
  },
  "246": {
    "N": "Manhattan",
    "S": "Flatbush"
  },
  "L15": {
    "N": "Manhattan",
    "S": "Outbound"
  },
  "725": {
    "N": "Queens",
    "S": "Hudson Yards"
  },
  "S25": {
    "N": "Ferry",
    "S": "South Shore"
  },
  "H01": {
    "N": "Manhattan",
    "S": "Rockaways"
  },
  "J22": {
    "N": "Outbound",
    "S": "Manhattan"
  },
  "A20": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "A57": {
    "N": "Manhattan",
    "S": "Queens"
  },
  "G15": {
    "N": "Outbound",
    "S": "Manhattan"
  },
  "D34": {
    "N": "Manhattan",
    "S": "Southbound"
  },
  "103": {
    "N": "Van Cortlandt",
    "S": "Manhattan"
  },
  "238": {
    "N": "Manhattan",
    "S": "Outbound"
  },
  "637": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "D29": {
    "N": "Manhattan",
    "S": "Southbound"
  },
  "705": {
    "N": "Outbound",
    "S": "Manhattan"
  },
  "A15": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "D18": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "419": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "N08": {
    "N": "Manhattan",
    "S": "Coney Island"
  },
  "115": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "226": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "136": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "410": {
    "N": "Northbound",
    "S": "Manhattan"
  },
  "D14": {
    "N": "Outbound",
    "S": "Downtown"
  },
  "D08": {
    "N": "Northbound",
    "S": "Manhattan"
  },
  "M20": {
    "N": "Brooklyn",
    "S": "Downtown"
  },
  "L10": {
    "N": "Manhattan",
    "S": "Outbound"
  },
  "A30": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "A46": {
    "N": "Manhattan",
    "S": "Outbound"
  },
  "N03": {
    "N": "Manhattan",
    "S": "Coney Island"
  },
  "504": {
    "N": "Eastchester",
    "S": "Manhattan"
  },
  "R06": {
    "N": "Astoria",
    "S": "Manhattan"
  },
  "D03": {
    "N": "Northbound",
    "S": "Manhattan"
  },
  "619": {
    "N": "Northbound",
    "S": "Manhattan"
  },
  "M10": {
    "N": "Inbound",
    "S": "Middle Village"
  },
  "242": {
    "N": "Manhattan",
    "S": "Flatbush"
  },
  "F22": {
    "N": "Northbound",
    "S": "Southbound"
  },
  "611": {
    "N": "Northbound",
    "S": "Manhattan"
  },
  "Q05": {
    "N": "Last Stop",
    "S": "Downtown"
  },
  "229": {
    "N": "Uptown",
    "S": "Brooklyn"
  },
  "S29": {
    "N": "Ferry",
    "S": "South Shore"
  },
  "M04": {
    "N": "Inbound",
    "S": "Middle Village"
  },
  "A10": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "R30": {
    "N": "Manhattan",
    "S": "Southbound"
  },
  "633": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "119": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "B04": {
    "N": "Outbound",
    "S": "Manhattan"
  },
  "204": {
    "N": "Northbound",
    "S": "Manhattan"
  },
  "J14": {
    "N": "Jamaica",
    "S": "Manhattan"
  },
  "L24": {
    "N": "Manhattan",
    "S": "Canarsie"
  },
  "R29": {
    "N": "Manhattan",
    "S": "Southbound"
  },
  "234": {
    "N": "Manhattan",
    "S": "Outbound"
  },
  "L25": {
    "N": "Manhattan",
    "S": "Canarsie"
  },
  "D24": {
    "N": "Manhattan",
    "S": "Southbound"
  },
  "606": {
    "N": "Pelham Bay",
    "S": "Manhattan"
  },
  "F27": {
    "N": "Northbound",
    "S": "Southbound"
  },
  "D42": {
    "N": "Manhattan",
    "S": "Coney Island"
  },
  "F34": {
    "N": "Manhattan",
    "S": "Southbound"
  },
  "414": {
    "N": "Northbound",
    "S": "Manhattan"
  },
  "301": {
    "N": "Last Stop",
    "S": "Downtown"
  },
  "132": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "H08": {
    "N": "Manhattan",
    "S": "Far Rockaway"
  },
  "218": {
    "N": "Northbound",
    "S": "Manhattan"
  },
  "201": {
    "N": "Last Stop",
    "S": "Manhattan"
  },
  "F15": {
    "N": "Uptown",
    "S": "Brooklyn"
  },
  "J13": {
    "N": "Jamaica",
    "S": "Manhattan"
  },
  "F01": {
    "N": "Last Stop",
    "S": "Manhattan"
  },
  "614": {
    "N": "Northbound",
    "S": "Manhattan"
  },
  "118": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "R14": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "607": {
    "N": "Pelham Bay",
    "S": "Manhattan"
  },
  "B21": {
    "N": "Manhattan",
    "S": "Southbound"
  },
  "623": {
    "N": "The Bronx",
    "S": "Downtown"
  },
  "230": {
    "N": "Uptown",
    "S": "Brooklyn"
  },
  "H13": {
    "N": "Inbound",
    "S": "Rockaway Park"
  },
  "R15": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "D12": {
    "N": "The Bronx",
    "S": "Downtown"
  },
  "S16": {
    "N": "Ferry",
    "S": "South Shore"
  },
  "255": {
    "N": "Manhattan",
    "S": "New Lots"
  },
  "714": {
    "N": "Outbound",
    "S": "Manhattan"
  },
  "213": {
    "N": "Northbound",
    "S": "Manhattan"
  },
  "409": {
    "N": "Northbound",
    "S": "Manhattan"
  },
  "Q04": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "F12": {
    "N": "Queens",
    "S": "Downtown"
  },
  "G30": {
    "N": "Queens",
    "S": "Southbound"
  },
  "A24": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "R25": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "208": {
    "N": "Northbound",
    "S": "Manhattan"
  },
  "128": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "D38": {
    "N": "Manhattan",
    "S": "Southbound"
  },
  "A61": {
    "N": "Manhattan",
    "S": "Outbound"
  },
  "R42": {
    "N": "Manhattan",
    "S": "Bay Ridge"
  },
  "D43": {
    "N": "Manhattan",
    "S": "Last Stop"
  },
  "628": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "G16": {
    "N": "Outbound",
    "S": "Manhattan"
  },
  "L29": {
    "N": "Manhattan",
    "S": "Last Stop"
  },
  "A31": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "G22": {
    "N": "Last Stop",
    "S": "Brooklyn"
  },
  "237": {
    "N": "Manhattan",
    "S": "Outbound"
  },
  "J31": {
    "N": "Outbound",
    "S": "Manhattan"
  },
  "D19": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "M09": {
    "N": "Inbound",
    "S": "Middle Village"
  },
  "618": {
    "N": "Northbound",
    "S": "Manhattan"
  },
  "H02": {
    "N": "Manhattan",
    "S": "Rockaways"
  },
  "S21": {
    "N": "Ferry",
    "S": "South Shore"
  },
  "123": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "B17": {
    "N": "Manhattan",
    "S": "Southbound"
  },
  "250": {
    "N": "Manhattan",
    "S": "Outbound"
  },
  "709": {
    "N": "Outbound",
    "S": "Manhattan"
  },
  "J23": {
    "N": "Outbound",
    "S": "Manhattan"
  },
  "L11": {
    "N": "Manhattan",
    "S": "Outbound"
  },
  "J17": {
    "N": "Jamaica",
    "S": "Manhattan"
  },
  "702": {
    "N": "Outbound",
    "S": "Manhattan"
  },
  "638": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "B10": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "227": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "A19": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "R36": {
    "N": "Manhattan",
    "S": "Southbound"
  },
  "F04": {
    "N": "Jamaica",
    "S": "Manhattan"
  },
  "A55": {
    "N": "Manhattan",
    "S": "Queens"
  },
  "R22": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "111": {
    "N": "The Bronx",
    "S": "Downtown"
  },
  "S26": {
    "N": "Ferry",
    "S": "South Shore"
  },
  "A34": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "A02": {
    "N": "Last Stop",
    "S": "Downtown"
  },
  "D33": {
    "N": "Manhattan",
    "S": "Southbound"
  },
  "245": {
    "N": "Manhattan",
    "S": "Flatbush"
  },
  "708": {
    "N": "Outbound",
    "S": "Manhattan"
  },
  "M14": {
    "N": "Outbound",
    "S": "Manhattan"
  },
  "405": {
    "N": "Northbound",
    "S": "Manhattan"
  },
  "L03": {
    "N": "West Side",
    "S": "Brooklyn"
  },
  "L14": {
    "N": "Manhattan",
    "S": "Outbound"
  },
  "D15": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "719": {
    "N": "Outbound",
    "S": "Manhattan"
  },
  "135": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "A63": {
    "N": "Manhattan",
    "S": "Ozone Park"
  },
  "M21": {
    "N": "Brooklyn",
    "S": "Downtown"
  },
  "L05": {
    "N": "West Side",
    "S": "Brooklyn"
  },
  "D04": {
    "N": "Northbound",
    "S": "Manhattan"
  },
  "249": {
    "N": "Manhattan",
    "S": "Outbound"
  },
  "R26": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "J19": {
    "N": "Queens",
    "S": "Manhattan"
  },
  "A40": {
    "N": "Manhattan",
    "S": "Outbound"
  },
  "G08": {
    "N": "Outbound",
    "S": "Manhattan"
  },
  "L20": {
    "N": "Manhattan",
    "S": "Outbound"
  },
  "G33": {
    "N": "Queens",
    "S": "Southbound"
  },
  "S11": {
    "N": "Ferry",
    "S": "Tottenville"
  },
  "L26": {
    "N": "Manhattan",
    "S": "Canarsie"
  },
  "131": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "L19": {
    "N": "Manhattan",
    "S": "Outbound"
  },
  "724": {
    "N": "Queens",
    "S": "Hudson Yards"
  },
  "F21": {
    "N": "Northbound",
    "S": "Southbound"
  },
  "241": {
    "N": "Manhattan",
    "S": "Flatbush"
  },
  "F29": {
    "N": "Manhattan",
    "S": "Southbound"
  },
  "F35": {
    "N": "Manhattan",
    "S": "Southbound"
  },
  "415": {
    "N": "Northbound",
    "S": "Manhattan"
  },
  "S22": {
    "N": "Ferry",
    "S": "South Shore"
  },
  "H07": {
    "N": "Manhattan",
    "S": "Far Rockaway"
  },
  "222": {
    "N": "Northbound",
    "S": "Manhattan"
  },
  "R31": {
    "N": "Manhattan",
    "S": "Southbound"
  },
  "209": {
    "N": "Northbound",
    "S": "Manhattan"
  },
  "D25": {
    "N": "Manhattan",
    "S": "Southbound"
  },
  "D39": {
    "N": "Manhattan",
    "S": "Southbound"
  },
  "B12": {
    "N": "Manhattan",
    "S": "Southbound"
  },
  "A32": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "G07": {
    "N": "Jamaica",
    "S": "Manhattan"
  },
  "G24": {
    "N": "Court Square",
    "S": "Brooklyn"
  },
  "A11": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "413": {
    "N": "Northbound",
    "S": "Manhattan"
  },
  "101": {
    "N": "Last Stop",
    "S": "Manhattan"
  },
  "A25": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "632": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "122": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "A47": {
    "N": "Manhattan",
    "S": "Outbound"
  },
  "207": {
    "N": "Northbound",
    "S": "Manhattan"
  },
  "G12": {
    "N": "Outbound",
    "S": "Manhattan"
  },
  "N04": {
    "N": "Manhattan",
    "S": "Coney Island"
  },
  "A12": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "R05": {
    "N": "Astoria",
    "S": "Manhattan"
  },
  "A43": {
    "N": "Manhattan",
    "S": "Outbound"
  },
  "D37": {
    "N": "Manhattan",
    "S": "Southbound"
  },
  "A60": {
    "N": "Manhattan",
    "S": "Outbound"
  },
  "R35": {
    "N": "Manhattan",
    "S": "Southbound"
  },
  "G18": {
    "N": "Outbound",
    "S": "Manhattan"
  },
  "G36": {
    "N": "Queens",
    "S": "Southbound"
  },
  "639": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "423": {
    "N": "Manhattan",
    "S": "Outbound"
  },
  "117": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "608": {
    "N": "Northbound",
    "S": "Manhattan"
  },
  "634": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "H06": {
    "N": "Manhattan",
    "S": "Far Rockaway"
  },
  "408": {
    "N": "Northbound",
    "S": "Manhattan"
  },
  "F11": {
    "N": "Queens",
    "S": "Downtown"
  },
  "D26": {
    "N": "Northbound",
    "S": "Southbound"
  },
  "129": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "R24": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "F07": {
    "N": "Jamaica",
    "S": "Manhattan"
  },
  "N05": {
    "N": "Manhattan",
    "S": "Coney Island"
  },
  "R16": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "112": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "302": {
    "N": "Harlem",
    "S": "Downtown"
  },
  "A06": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "107": {
    "N": "The Bronx",
    "S": "Downtown"
  },
  "J30": {
    "N": "Outbound",
    "S": "Manhattan"
  },
  "715": {
    "N": "Outbound",
    "S": "Manhattan"
  },
  "F20": {
    "N": "Northbound",
    "S": "Southbound"
  },
  "A48": {
    "N": "Manhattan",
    "S": "Outbound"
  },
  "Q03": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "231": {
    "N": "Manhattan",
    "S": "Outbound"
  },
  "A22": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "A54": {
    "N": "Manhattan",
    "S": "Outbound"
  },
  "R41": {
    "N": "Manhattan",
    "S": "Southbound"
  },
  "A38": {
    "N": "Uptown",
    "S": "Brooklyn"
  },
  "602": {
    "N": "Pelham Bay",
    "S": "Manhattan"
  },
  "D11": {
    "N": "Northbound",
    "S": "Manhattan"
  },
  "627": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "D32": {
    "N": "Manhattan",
    "S": "Southbound"
  },
  "139": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "R08": {
    "N": "Astoria",
    "S": "Manhattan"
  },
  "D21": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "S20": {
    "N": "Ferry",
    "S": "South Shore"
  },
  "J12": {
    "N": "Jamaica",
    "S": "Manhattan"
  },
  "134": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "F02": {
    "N": "Jamaica",
    "S": "Manhattan"
  },
  "F30": {
    "N": "Manhattan",
    "S": "Southbound"
  },
  "501": {
    "N": "Last Stop",
    "S": "Manhattan"
  },
  "G31": {
    "N": "Queens",
    "S": "Southbound"
  },
  "B16": {
    "N": "Manhattan",
    "S": "Southbound"
  },
  "251": {
    "N": "Manhattan",
    "S": "New Lots"
  },
  "214": {
    "N": "Northbound",
    "S": "Manhattan"
  },
  "624": {
    "N": "The Bronx",
    "S": "Downtown"
  },
  "H10": {
    "N": "Manhattan",
    "S": "Far Rockaway"
  },
  "M22": {
    "N": "Brooklyn",
    "S": "Downtown"
  },
  "R21": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "L12": {
    "N": "Manhattan",
    "S": "Outbound"
  },
  "902": {
    "N": "Last Stop",
    "S": "Grand Central"
  },
  "S15": {
    "N": "Ferry",
    "S": "South Shore"
  },
  "256": {
    "N": "Manhattan",
    "S": "New Lots"
  },
  "701": {
    "N": "Last Stop",
    "S": "Manhattan"
  },
  "S04": {
    "N": "Franklin Av",
    "S": "Prospect Park"
  },
  "D05": {
    "N": "Northbound",
    "S": "Manhattan"
  },
  "236": {
    "N": "Manhattan",
    "S": "Outbound"
  },
  "M08": {
    "N": "Inbound",
    "S": "Middle Village"
  },
  "124": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "F24": {
    "N": "Northbound",
    "S": "Southbound"
  },
  "617": {
    "N": "Northbound",
    "S": "Manhattan"
  },
  "A18": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "H03": {
    "N": "Manhattan",
    "S": "Rockaways"
  },
  "244": {
    "N": "Manhattan",
    "S": "Flatbush"
  },
  "710": {
    "N": "Outbound",
    "S": "Manhattan"
  },
  "J24": {
    "N": "Outbound",
    "S": "Manhattan"
  },
  "L21": {
    "N": "Manhattan",
    "S": "Outbound"
  },
  "R32": {
    "N": "Manhattan",
    "S": "Southbound"
  },
  "631": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "J16": {
    "N": "Jamaica",
    "S": "Manhattan"
  },
  "B08": {
    "N": "Uptown & Queens",
    "S": "Downtown"
  },
  "R27": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "217": {
    "N": "Northbound",
    "S": "Manhattan"
  },
  "L27": {
    "N": "Manhattan",
    "S": "Canarsie"
  },
  "210": {
    "N": "Northbound",
    "S": "Manhattan"
  },
  "D16": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "F36": {
    "N": "Manhattan",
    "S": "Coney Island"
  },
  "416": {
    "N": "Northbound",
    "S": "Manhattan"
  },
  "B20": {
    "N": "Manhattan",
    "S": "Southbound"
  },
  "B13": {
    "N": "Manhattan",
    "S": "Southbound"
  },
  "F25": {
    "N": "Northbound",
    "S": "Southbound"
  },
  "138": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "D20": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "G26": {
    "N": "Queens",
    "S": "Southbound"
  },
  "M18": {
    "N": "Brooklyn",
    "S": "Inbound"
  },
  "L06": {
    "N": "West Side",
    "S": "Brooklyn"
  },
  "D40": {
    "N": "Manhattan",
    "S": "Southbound"
  },
  "A27": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "R04": {
    "N": "Astoria",
    "S": "Manhattan"
  },
  "402": {
    "N": "Woodlawn",
    "S": "Manhattan"
  },
  "H11": {
    "N": "Manhattan",
    "S": "Last Stop"
  },
  "L02": {
    "N": "West Side",
    "S": "Brooklyn"
  },
  "601": {
    "N": "Last Stop",
    "S": "Manhattan"
  },
  "723": {
    "N": "Queens",
    "S": "Hudson Yards"
  },
  "613": {
    "N": "Northbound",
    "S": "Manhattan"
  },
  "S27": {
    "N": "Ferry",
    "S": "South Shore"
  },
  "J20": {
    "N": "Outbound",
    "S": "Manhattan"
  },
  "A64": {
    "N": "Manhattan",
    "S": "Ozone Park"
  },
  "A07": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "106": {
    "N": "The Bronx",
    "S": "Downtown"
  },
  "121": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "206": {
    "N": "Northbound",
    "S": "Manhattan"
  },
  "G13": {
    "N": "Outbound",
    "S": "Manhattan"
  },
  "635": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "D13": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "D27": {
    "N": "Manhattan",
    "S": "Southbound"
  },
  "248": {
    "N": "Manhattan",
    "S": "Outbound"
  },
  "707": {
    "N": "Outbound",
    "S": "Manhattan"
  },
  "R44": {
    "N": "Manhattan",
    "S": "Bay Ridge"
  },
  "412": {
    "N": "Northbound",
    "S": "Manhattan"
  },
  "221": {
    "N": "Northbound",
    "S": "Manhattan"
  },
  "108": {
    "N": "The Bronx",
    "S": "Downtown"
  },
  "125": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "H04": {
    "N": "Inbound",
    "S": "Rockaways"
  },
  "A44": {
    "N": "Manhattan",
    "S": "Outbound"
  },
  "A49": {
    "N": "Manhattan",
    "S": "Outbound"
  },
  "711": {
    "N": "Outbound",
    "S": "Manhattan"
  },
  "B23": {
    "N": "Manhattan",
    "S": "Coney Island"
  },
  "G11": {
    "N": "Outbound",
    "S": "Manhattan"
  },
  "S09": {
    "N": "Ferry",
    "S": "Last Stop"
  },
  "J27": {
    "N": "Outbound",
    "S": "Manhattan"
  },
  "L17": {
    "N": "Manhattan",
    "S": "Outbound"
  },
  "R09": {
    "N": "Astoria",
    "S": "Manhattan"
  },
  "M13": {
    "N": "Outbound",
    "S": "Manhattan"
  },
  "S23": {
    "N": "Ferry",
    "S": "South Shore"
  },
  "G06": {
    "N": "Jamaica",
    "S": "Manhattan"
  },
  "716": {
    "N": "Outbound",
    "S": "Manhattan"
  },
  "A17": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "F06": {
    "N": "Jamaica",
    "S": "Manhattan"
  },
  "130": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "A42": {
    "N": "Westbound",
    "S": "Queens"
  },
  "R20": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "224": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "N06": {
    "N": "Manhattan",
    "S": "Coney Island"
  },
  "A05": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "G35": {
    "N": "Queens",
    "S": "Southbound"
  },
  "616": {
    "N": "Northbound",
    "S": "Manhattan"
  },
  "J29": {
    "N": "Outbound",
    "S": "Manhattan"
  },
  "D22": {
    "N": "Uptown",
    "S": "Brooklyn"
  },
  "N10": {
    "N": "Manhattan",
    "S": "Coney Island"
  },
  "252": {
    "N": "Manhattan",
    "S": "New Lots"
  },
  "S19": {
    "N": "Ferry",
    "S": "South Shore"
  },
  "232": {
    "N": "Manhattan",
    "S": "Outbound"
  },
  "M06": {
    "N": "Inbound",
    "S": "Middle Village"
  },
  "H15": {
    "N": "Inbound",
    "S": "Last Stop"
  },
  "L13": {
    "N": "Manhattan",
    "S": "Outbound"
  },
  "D10": {
    "N": "Northbound",
    "S": "Manhattan"
  },
  "257": {
    "N": "Manhattan",
    "S": "Last Stop"
  },
  "S14": {
    "N": "Ferry",
    "S": "South Shore"
  },
  "502": {
    "N": "Eastchester",
    "S": "Manhattan"
  },
  "G32": {
    "N": "Queens",
    "S": "Southbound"
  },
  "215": {
    "N": "Northbound",
    "S": "Manhattan"
  },
  "F09": {
    "N": "Outbound",
    "S": "Manhattan"
  },
  "407": {
    "N": "Northbound",
    "S": "Manhattan"
  },
  "A21": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "S31": {
    "N": "Last Stop",
    "S": "South Shore"
  },
  "Q01": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "A53": {
    "N": "Manhattan",
    "S": "Outbound"
  },
  "113": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "603": {
    "N": "Pelham Bay",
    "S": "Manhattan"
  },
  "R34": {
    "N": "Manhattan",
    "S": "Southbound"
  },
  "E01": {
    "N": "Uptown",
    "S": "Last Stop"
  },
  "S03": {
    "N": "Franklin Av",
    "S": "Prospect Park"
  },
  "D31": {
    "N": "Manhattan",
    "S": "Southbound"
  },
  "G19": {
    "N": "Outbound",
    "S": "Manhattan"
  },
  "F03": {
    "N": "Jamaica",
    "S": "Manhattan"
  },
  "133": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "420": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "609": {
    "N": "Northbound",
    "S": "Manhattan"
  },
  "116": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "R11": {
    "N": "Queens",
    "S": "Downtown"
  },
  "F18": {
    "N": "Manhattan",
    "S": "Southbound"
  },
  "F31": {
    "N": "Manhattan",
    "S": "Southbound"
  },
  "B15": {
    "N": "Manhattan",
    "S": "Southbound"
  },
  "H09": {
    "N": "Manhattan",
    "S": "Far Rockaway"
  },
  "M23": {
    "N": "Brooklyn",
    "S": "Last Stop"
  },
  "625": {
    "N": "The Bronx",
    "S": "Downtown"
  },
  "R17": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "901": {
    "N": "Times Square",
    "S": "Last Stop"
  },
  "142": {
    "N": "Uptown",
    "S": "Last Stop"
  },
  "D06": {
    "N": "Northbound",
    "S": "Manhattan"
  },
  "640": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "A14": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "211": {
    "N": "Northbound",
    "S": "Manhattan"
  },
  "N07": {
    "N": "Manhattan",
    "S": "Coney Island"
  },
  "225": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "B14": {
    "N": "Manhattan",
    "S": "Southbound"
  },
  "R45": {
    "N": "Manhattan",
    "S": "Last Stop"
  },
  "G28": {
    "N": "Queens",
    "S": "Southbound"
  },
  "A33": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "411": {
    "N": "Northbound",
    "S": "Manhattan"
  },
  "A09": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "G05": {
    "N": "Last Stop",
    "S": "Manhattan"
  },
  "109": {
    "N": "The Bronx",
    "S": "Downtown"
  },
  "R40": {
    "N": "Manhattan",
    "S": "Southbound"
  },
  "A59": {
    "N": "Manhattan",
    "S": "Outbound"
  },
  "A50": {
    "N": "Manhattan",
    "S": "Outbound"
  },
  "G14": {
    "N": "Outbound",
    "S": "Manhattan"
  },
  "D35": {
    "N": "Manhattan",
    "S": "Southbound"
  },
  "626": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "R03": {
    "N": "Astoria",
    "S": "Manhattan"
  },
  "216": {
    "N": "Northbound",
    "S": "Manhattan"
  },
  "D01": {
    "N": "Last Stop",
    "S": "Manhattan"
  },
  "706": {
    "N": "Outbound",
    "S": "Manhattan"
  },
  "243": {
    "N": "Manhattan",
    "S": "Flatbush"
  },
  "F23": {
    "N": "Northbound",
    "S": "Southbound"
  },
  "F26": {
    "N": "Northbound",
    "S": "Southbound"
  },
  "F38": {
    "N": "Manhattan",
    "S": "Coney Island"
  },
  "205": {
    "N": "Northbound",
    "S": "Manhattan"
  },
  "L16": {
    "N": "Manhattan",
    "S": "Outbound"
  },
  "L28": {
    "N": "Manhattan",
    "S": "Canarsie"
  },
  "721": {
    "N": "Outbound",
    "S": "Manhattan"
  },
  "621": {
    "N": "The Bronx",
    "S": "Downtown"
  },
  "S24": {
    "N": "Ferry",
    "S": "South Shore"
  },
  "137": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "A65": {
    "N": "Manhattan",
    "S": "Last Stop"
  },
  "B19": {
    "N": "Manhattan",
    "S": "Southbound"
  },
  "M19": {
    "N": "Brooklyn",
    "S": "Downtown"
  },
  "R33": {
    "N": "Manhattan",
    "S": "Southbound"
  },
  "239": {
    "N": "Manhattan",
    "S": "Outbound"
  },
  "636": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "D28": {
    "N": "Manhattan",
    "S": "Southbound"
  },
  "R28": {
    "N": "Manhattan",
    "S": "Southbound"
  },
  "J28": {
    "N": "Outbound",
    "S": "Manhattan"
  },
  "712": {
    "N": "Outbound",
    "S": "Manhattan"
  },
  "D41": {
    "N": "Manhattan",
    "S": "Coney Island"
  },
  "J21": {
    "N": "Outbound",
    "S": "Manhattan"
  },
  "L22": {
    "N": "Manhattan",
    "S": "Outbound"
  },
  "104": {
    "N": "Van Cortlandt",
    "S": "Manhattan"
  },
  "G10": {
    "N": "Outbound",
    "S": "Manhattan"
  },
  "A28": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "H12": {
    "N": "Inbound",
    "S": "Rockaway Park"
  },
  "126": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "120": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "A45": {
    "N": "Manhattan",
    "S": "Outbound"
  },
  "630": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "N02": {
    "N": "Manhattan",
    "S": "Coney Island"
  },
  "S13": {
    "N": "Ferry",
    "S": "Tottenville"
  },
  "235": {
    "N": "Manhattan",
    "S": "Outbound"
  },
  "247": {
    "N": "Manhattan",
    "S": "Last Stop"
  },
  "401": {
    "N": "Last Stop",
    "S": "Manhattan"
  },
  "D17": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "505": {
    "N": "Eastchester",
    "S": "Manhattan"
  },
  "L01": {
    "N": "Last Stop",
    "S": "Brooklyn"
  },
  "718": {
    "N": "Outbound",
    "S": "Manhattan"
  },
  "612": {
    "N": "Northbound",
    "S": "Manhattan"
  },
  "M12": {
    "N": "Outbound",
    "S": "Manhattan"
  },
  "S28": {
    "N": "Ferry",
    "S": "South Shore"
  },
  "228": {
    "N": "Uptown",
    "S": "Brooklyn"
  },
  "220": {
    "N": "Northbound",
    "S": "Manhattan"
  },
  "D07": {
    "N": "Northbound",
    "S": "Manhattan"
  },
  "L08": {
    "N": "Manhattan",
    "S": "Outbound"
  },
  "B06": {
    "N": "Queens",
    "S": "Downtown"
  },
  "J15": {
    "N": "Jamaica",
    "S": "Manhattan"
  },
  "S18": {
    "N": "Ferry",
    "S": "South Shore"
  },
  "F14": {
    "N": "Uptown",
    "S": "Downtown"
  },
  "253": {
    "N": "Manhattan",
    "S": "New Lots"
  }
};
