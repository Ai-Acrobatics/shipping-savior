import { describe, expect, it } from "vitest";
import { sampleJourney } from "./journey-motion";

describe("ocean-to-sky camera", () => {
  it("clamps scroll overshoot and non-finite values", () => {
    expect(sampleJourney(-1)).toEqual(sampleJourney(0));
    expect(sampleJourney(2)).toEqual(sampleJourney(1));
    expect(sampleJourney(NaN)).toEqual(sampleJourney(0));
  });

  it("holds the intended scene at each chapter milestone", () => {
    expect(sampleJourney(0)).toMatchObject({ portOpacity: 0, skyOpacity: 0, routeProgress: 0 });
    expect(sampleJourney(1/3)).toMatchObject({ portOpacity: 1, skyOpacity: 0 });
    expect(sampleJourney(2/3)).toMatchObject({ skyOpacity: 1 });
    expect(sampleJourney(1)).toMatchObject({ skyOpacity: 1, routeProgress: 1 });
  });

  it("pulls the ocean camera back and advances into the sky, rather than snapping", () => {
    expect(sampleJourney(0).oceanScale).toBeGreaterThan(sampleJourney(.2).oceanScale);
    expect(sampleJourney(.27).portOpacity).toBeGreaterThan(0);
    expect(sampleJourney(.27).portOpacity).toBeLessThan(1);
    expect(sampleJourney(.57).skyOpacity).toBeGreaterThan(0);
    expect(sampleJourney(.57).skyOpacity).toBeLessThan(1);
    expect(sampleJourney(.57).cloudOpacity).toBeGreaterThan(.5);
    expect(sampleJourney(2/3).cloudOpacity).toBeLessThan(.1);
  });

  it("keeps every frame finite and free of background gaps", () => {
    for (let i=0; i<=1000; i++) {
      const f=sampleJourney(i/1000);
      expect(Object.values(f).every(Number.isFinite)).toBe(true);
      for (const opacity of [f.portOpacity, f.skyOpacity, f.cloudOpacity, f.routeProgress]) {
        expect(opacity).toBeGreaterThanOrEqual(0);
        expect(opacity).toBeLessThanOrEqual(1);
      }
      expect(Math.min(f.oceanScale, f.portScale, f.skyScale)).toBeGreaterThanOrEqual(1);
    }
  });
  it("is deterministic when a shopper scrolls back up", () => {
    const before=sampleJourney(.27);
    sampleJourney(.93);
    expect(sampleJourney(.27)).toEqual(before);
  });
});
