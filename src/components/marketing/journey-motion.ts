/** Pure scroll-to-camera mapping. No timer or scroll direction state. */
export interface JourneyFrame {
  progress: number;
  oceanScale: number;
  oceanY: number;
  portOpacity: number;
  portScale: number;
  portY: number;
  skyOpacity: number;
  skyScale: number;
  skyY: number;
  cloudOpacity: number;
  cloudY: number;
  routeProgress: number;
  arrivalOpacity: number;
}

const clamp = (n: number) => Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0;
function smooth(start: number, end: number, value: number) {
  const t = clamp((value - start) / (end - start));
  return t * t * (3 - 2 * t);
}

export function sampleJourney(progress: number): JourneyFrame {
  const p = clamp(progress);
  const pullback = smooth(0, .24, p);
  const port = smooth(.20, .33, p);
  const approach = smooth(.23, .50, p);
  const sky = smooth(.50, .66, p);
  const rise = smooth(.54, .85, p);
  const cloud = smooth(.46, .57, p) * (1 - smooth(.57, .65, p));

  return {
    progress: p,
    oceanScale: 1.28 - .25 * pullback,
    oceanY: 4 * (1 - pullback),
    portOpacity: port,
    portScale: 1.04 + .15 * approach,
    portY: -1 + 4 * approach,
    skyOpacity: sky,
    skyScale: 1.13 - .10 * rise,
    skyY: 2 * (1 - rise),
    cloudOpacity: cloud,
    cloudY: 48 - 96 * smooth(.46, .66, p),
    routeProgress: p,
    arrivalOpacity: smooth(.78, 1, p),
  };
}
