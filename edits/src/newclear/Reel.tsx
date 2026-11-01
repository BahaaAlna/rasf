/*
  The NewClear79 reel: the identity Rasf made for NewClear79, a digital
  marketing agency, put in motion for Instagram. Upright, about 17.5 s,
  sound effects only. Scenes are in ./scenes.tsx; their lengths here.
*/

import { Series } from 'remotion';
import type { Locale } from '../brand';
import { sec } from '../timeline';
import { Arabic, Assemble, Credit, Evolution, Grid, Lockup, Palette, Variations } from './scenes';

const lengths = {
  assemble: sec(2.4),
  grid: sec(2.2),
  evolution: sec(2.6),
  lockup: sec(2.2),
  palette: sec(2.0),
  arabic: sec(1.8),
  variations: sec(1.8),
  credit: sec(2.5),
};

export const reelLength = Object.values(lengths).reduce((a, b) => a + b, 0);

export const NewClearReel = ({ locale }: { locale: Locale }) => (
  <Series>
    <Series.Sequence durationInFrames={lengths.assemble}>
      <Assemble length={lengths.assemble} />
    </Series.Sequence>
    <Series.Sequence durationInFrames={lengths.grid}>
      <Grid length={lengths.grid} />
    </Series.Sequence>
    <Series.Sequence durationInFrames={lengths.evolution}>
      <Evolution length={lengths.evolution} />
    </Series.Sequence>
    <Series.Sequence durationInFrames={lengths.lockup}>
      <Lockup length={lengths.lockup} />
    </Series.Sequence>
    <Series.Sequence durationInFrames={lengths.palette}>
      <Palette length={lengths.palette} />
    </Series.Sequence>
    <Series.Sequence durationInFrames={lengths.arabic}>
      <Arabic length={lengths.arabic} />
    </Series.Sequence>
    <Series.Sequence durationInFrames={lengths.variations}>
      <Variations length={lengths.variations} />
    </Series.Sequence>
    <Series.Sequence durationInFrames={lengths.credit}>
      <Credit locale={locale} />
    </Series.Sequence>
  </Series>
);
