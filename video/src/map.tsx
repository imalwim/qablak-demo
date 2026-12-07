// Riyadh on paper: real OSM roads (site/riyadh.js) and the simulated towers (site/sim.js), via data/map.json.
import React from 'react';
import { C } from './theme';
import M from './data/map.json';

export const KH = M.cells[M.khaled] as [number, number, number];
export const CELLS = M.cells as [number, number, number][];
export const PEERS = M.peers as [number, number][];
export const LABELS = M.labels as [string, number, number][];
const dist = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const MAXD = Math.max(...CELLS.map((c) => dist(c, KH)));
export const PEER_D = PEERS.map((p) => dist(p, KH));
export const PEER_MAXD = Math.max(...PEER_D);

const mix = (a: string, b: string, t: number) => {
  t = Math.max(0, Math.min(1, t));
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return '#' + pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, '0')).join('');
};

// Camera: centre (km) and visible width (km). The frame is 16:9.
export type Cam = { cx: number; cy: number; w: number };
export const toScreen = (cam: Cam, p: [number, number]): [number, number] => {
  const h = cam.w * 1080 / 1920;
  return [((p[0] - (cam.cx - cam.w / 2)) / cam.w) * 1920, ((p[1] - (cam.cy - h / 2)) / h) * 1080];
};

export const RiyadhMap: React.FC<{
  cam: Cam;
  roads: number;      // 0..1 radial reveal of the street map from Khaled
  towers: number;     // 0..1 towers appear outward from Khaled
  khaledRed: number;  // 0..1 his tower red
  peers: number;      // 0..1 the amber wave of 173 subscribers
  peersShow?: number; // opacity of the 173 dots before they turn
  labels?: number;
  opacity?: number;
  children?: React.ReactNode;
}> = ({ cam, roads, towers, khaledRed, peers, peersShow = 0, labels = 1, opacity = 1, children }) => {
  const h = cam.w * 1080 / 1920;
  const vb = `${cam.cx - cam.w / 2} ${cam.cy - h / 2} ${cam.w} ${h}`;
  const R = M.roads as Record<string, string>;
  const rr = roads * (MAXD + 8);
  return (
    <svg width={1920} height={1080} viewBox={vb} style={{ position: 'absolute', inset: 0, opacity }}>
      <defs>
        <radialGradient id="fadeEdge"><stop offset="70%" stopColor="#fff" /><stop offset="100%" stopColor="#000" /></radialGradient>
        <mask id="reveal" maskUnits="userSpaceOnUse" x={-10} y={-10} width={60} height={60}>
          <circle cx={KH[0]} cy={KH[1]} r={Math.max(0.01, rr)} fill="url(#fadeEdge)" />
        </mask>
      </defs>
      <g mask="url(#reveal)" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d={R.wadi} stroke="#cdd6c6" strokeWidth={0.12} />
        <path d={R.hanifa} stroke="#bccbb5" strokeWidth={0.45} />
        <path d={R.secondary} stroke="#ddd3c2" strokeWidth={0.09} />
        <path d={R.link} stroke="#d8cdb9" strokeWidth={0.08} />
        <path d={R.primary} stroke="#d6cab4" strokeWidth={0.3} />
        <path d={R.motor} stroke="#cdbd9f" strokeWidth={0.5} />
        <path d={R.primary} stroke="#fbf7ef" strokeWidth={0.17} />
        <path d={R.motor} stroke="#fffdf8" strokeWidth={0.3} />
      </g>
      {CELLS.map((c, i) => {
        if (i === M.khaled) return null;
        const t = Math.max(0, Math.min(1, (towers * (MAXD + 4) - dist(c, KH)) / 4));
        return <circle key={i} cx={c[0]} cy={c[1]} r={0.42} fill={mix(C.towerLight, C.towerHeavy, c[2] * 1.15)} stroke={C.paper} strokeWidth={0.1} opacity={t} />;
      })}
      {PEERS.map((p, i) => {
        const on = Math.max(0, Math.min(1, (peers * (PEER_MAXD + 3) - PEER_D[i]) / 2.2));
        const vis = Math.max(peersShow, on);
        if (vis <= 0) return null;
        return <circle key={'p' + i} cx={p[0]} cy={p[1]} r={0.2 + on * 0.08} fill={mix(C.ink2, C.amber, on)} stroke={C.paper} strokeWidth={0.05} opacity={vis} />;
      })}
      {LABELS.filter(([n]) => n !== 'المركز المالي').map(([n, x, y]) => (
        <text key={n} x={x} y={y + 0.35} textAnchor="middle" fontSize={0.72} fontWeight={600} fill={C.ink3} stroke={C.paper} strokeWidth={0.18} paintOrder="stroke" opacity={labels * Math.max(0, Math.min(1, towers * 1.4 - 0.4))} fontFamily="Alexandria">{n}</text>
      ))}
      {/* Khaled: his tower, ring and pin, red while he is hurting */}
      <g transform={`translate(${KH[0]} ${KH[1]})`} opacity={Math.min(1, towers * 3)}>
        <circle r={1.05} fill="none" stroke={mix(C.ink, C.red, khaledRed)} strokeWidth={0.13 + khaledRed * 0.08} />
        <circle r={0.48} fill={mix(C.ink, C.red, khaledRed)} />
      </g>
      {children}
    </svg>
  );
};
