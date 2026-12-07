// قبلك video: one file for every constant (colours, curves, durations, spring, scene lengths).
import { Easing } from 'remotion';

export const C = {
  paper: '#f3eee4',
  paper2: '#efe9dd',
  surface: '#fbf8f2',
  ink: '#1f1b16',
  ink2: '#554e44',
  ink3: '#6f685d',
  line: 'rgba(60, 46, 26, .11)',
  line2: 'rgba(60, 46, 26, .2)',
  amber: '#ffb23f',
  amberText: '#b86a00',
  amberLine: '#e8961c',
  amberInk: '#1d1404',
  red: '#c8352a',
  tower: '#8f877a',
  towerLight: '#aaa294',
  towerHeavy: '#5a5348',
  bezel: '#050506',
  screenTop: '#1a1d22',
  screenBottom: '#0b0c0e',
  phoneInk: '#f2f2f0',
  phoneInk2: '#a9aaa6',
  note: 'rgba(242, 242, 240, .96)',
  shadow: 'rgba(60, 46, 26, .35)',
};

export const FONT = 'Alexandria, system-ui, sans-serif';

// Two curves only: entering, and moving on screen (camera, clock to phone).
export const EASE_IN = Easing.bezier(0.23, 1, 0.32, 1);
export const EASE_MOVE = Easing.bezier(0.77, 0, 0.175, 1);
// The one spring (0.5 s, light bounce): the dot landing, the notification, the dot settling in the logo.
export const SPRING = Easing.spring({ damping: 11, mass: 0.6, stiffness: 170 });

// Durations in frames.
export const D = { fast: 8, normal: 14, slow: 24, camera: 33 };
export const exit = (d: number) => Math.round(d * 0.7);
export const RISE = 14; // px an element rises as it enters

export const FPS = 30;
// Scene lengths (VIDEO-SPEC.md). Total 1800 frames = 60 s.
export const SCENES = [150, 240, 150, 390, 240, 330, 150, 150] as const;
export const START = SCENES.map((_, i) => SCENES.slice(0, i).reduce((a, b) => a + b, 0));
export const TOTAL = SCENES.reduce((a, b) => a + b, 0);

// Eastern Arabic digits, like the site's ar().
export const ar = (n: number | string) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d]);
