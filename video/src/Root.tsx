import React from 'react';
import { Composition, Folder } from 'remotion';
import { Qablak, SCENE_LIST } from './Qablak';
import { FPS, SCENES, TOTAL } from './theme';
import { loadFonts } from './fonts';

loadFonts();
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Qablak60" component={Qablak} durationInFrames={TOTAL} fps={FPS} width={1920} height={1080} />
    <Folder name="Scenes">
      {SCENE_LIST.map(([name, Comp], i) => (
        <Composition key={name} id={name} component={Comp} durationInFrames={SCENES[i]} fps={FPS} width={1920} height={1080} />
      ))}
    </Folder>
  </>
);
