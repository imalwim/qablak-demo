// قبلك — «المكالمة اللي ما صارت». 60 s, 1920×1080, 30 fps. Eight scenes in a row, captions and grain on top.
import React from 'react';
import { AbsoluteFill, Series } from 'remotion';
import { SCENES } from './theme';
import { loadFonts } from './fonts';
import { Captions, Voice } from './Captions';
import { Grain } from './ui';
import { S1Clock } from './scenes/S1Clock';
import { S2Silence } from './scenes/S2Silence';
import { S3Data } from './scenes/S3Data';
import { S4WithQablak } from './scenes/S4WithQablak';
import { S5Message } from './scenes/S5Message';
import { S6Room } from './scenes/S6Room';
import { S7Result } from './scenes/S7Result';
import { S8Logo } from './scenes/S8Logo';

loadFonts();
export const SCENE_LIST = [
  ['S1-Clock', S1Clock], ['S2-Silence', S2Silence], ['S3-Data', S3Data], ['S4-WithQablak', S4WithQablak],
  ['S5-Message', S5Message], ['S6-Room', S6Room], ['S7-Result', S7Result], ['S8-Logo', S8Logo],
] as const;

export const Qablak: React.FC = () => (
  <AbsoluteFill style={{ background: '#f3eee4' }}>
    <Series>
      {SCENE_LIST.map(([name, Comp], i) => (
        <Series.Sequence key={name} name={name} durationInFrames={SCENES[i]}><Comp /></Series.Sequence>
      ))}
    </Series>
    <Voice />
    <Captions />
    <Grain />
  </AbsoluteFill>
);
