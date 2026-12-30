# Shipping Savior Ocean-to-Sky Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox syntax.

**Goal:** Build the reference-inspired scrolling ocean-to-air journey into the homepage and make it equally usable on an iPhone.

**Architecture:** Render one sticky decorative picture stack driven by native scroll normalized against its section, with four normal-flow semantic chapters. A pure sampler maps progress into scene/camera/cloud/route properties; CSS handles responsive art and static fallback.

**Tech Stack:** Next 14, React 18, TypeScript, CSS Modules, original local WebP assets, Vitest, Playwright.

**Spec:** docs/superpowers/specs/2026-12-30-ocean-to-sky.md

## Global constraints
- Original artwork; six local responsive assets; no autoplay or scroll capture.
- Existing homepage tools and CTAs remain; no backend changes.
- Reduced-motion and no-JS chapters remain readable and usable.
- No hosted CI, production deploy, provider calls or new Vercel project.

## Review focus
- At start, finish, negative/nonfinite and reverse progress no discontinuities.
- On a narrow portrait viewport, artwork selected by media is genuinely portrait and no overflow.
- At landscape/large text, copy and buttons are reachable even when a chapter grows.
- Sticky stage actually sticks and scene transformations reverse; mobile Safari not just Chromium.
- Zero-JS/reduced-motion content, existing search/demo route and skip-to-tools preserved.

### Task 1: Continuous camera timeline
Files: src/components/marketing/journey-motion.ts, journey-motion.test.ts.
- [ ] Write failing Vitest boundary, interpolation and reversibility tests for `sampleJourney(progress: number): JourneyFrame` with progress normalized into [0,1] and three scene opacities/scales, cloud opacity, cloud movement, route progress.
- [ ] Run `npx vitest run src/components/marketing/journey-motion.test.ts`; tests fail because sampler absent.
- [ ] Implement pure finite/clamped timeline. Sea at p=0, port at 1/3, sky at 2/3; clouds peak during port-to-sky transition; arrival at 1. All image scales >=1.
- [ ] Run focused tests and full unit suite.

### Task 2: Homepage integration and browser journey
Files: src/components/marketing/ShippingJourney.tsx, ShippingJourney.module.css, public/images/journey/{ocean,port,sky}{,-mobile}.webp, src/app/page.tsx, e2e/shipping-journey.spec.ts.
- [ ] Write browser regression tests: four section headings, live demo and original search form; actual sticky viewport on forward and reverse; portrait assets at <=768 and landscape wide; reduced motion and no JS static access; zero overflow.
- [ ] Run focused tests against baseline and observe expected missing journey.
- [ ] Implement picture stack, scroll driver, semantic chapters, cloud foreground, route motif and CSS mobile/desktop. Integrate before existing hero; convert existing h1 to h2 and add skip target.
- [ ] Compress original art with WebP and document provenance; <= 1.2 MB all six.
- [ ] Run typecheck, unit suite, browser suite, and local production build if environment allows.
- [ ] Inspect captured desktop and 390px scenes with real browser rendering; record actual out-of-scope failures separately.
- [ ] Commit only scoped files to an isolated review branch, no merge or production changes. Push review branch only after local proof; no Actions PR trigger.
