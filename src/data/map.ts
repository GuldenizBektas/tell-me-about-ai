// metro-map.json'un tipli hali. Geometri değişirse JSON'u design-handoff/data/map-generator.py ile üret.
import raw from './metro-map.json';

export interface MapStation {
  id: string;
  code: string;
  name: string;
  x: number;
  y: number;
  interchange: string | null;
  gate: boolean;
  labelSide: 'ra' | 'rb' | 'r' | 'l' | string;
  alwaysLabel: string | null;
  alwaysLabelSide?: string;
}
export interface MapLine {
  line: string;
  code: string;
  color: string;
  status: string;
  polyline: number[][];
  stations: MapStation[];
  badge: number[] | null;
}
export interface MetroMapData {
  viewBox: [number, number, number, number];
  note: string;
  corridors: { from: string; to: string }[];
  hazirlikLeadIn: { from: number[]; to: number[] };
  zoomBoxes: Record<string, number[]>;
  lines: Record<string, MapLine>;
}

export const mapData = raw as unknown as MetroMapData;
