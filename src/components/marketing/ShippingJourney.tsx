"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, Container, FileCheck, Route, Ship, ShieldCheck } from "lucide-react";
import { sampleJourney } from "./journey-motion";
import styles from "./ShippingJourney.module.css";

const sceneArt = "/images/journey";

function Scene({ name, eager = false }: { name: "ocean" | "port" | "sky"; eager?: boolean }) {
  return (
    <picture className={`${styles.scene} ${styles[name]}`}>
      <source media="(max-width: 767px) and (orientation: portrait)" srcSet={`${sceneArt}/${name}-mobile.webp`} />
      {/* Decorative art; all information is independently available as text. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        data-testid={`journey-${name}-image`}
        src={`${sceneArt}/${name}.webp`}
        width={1440}
        height={960}
        alt=""
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        fetchPriority={eager ? "high" : "auto"}
      />
    </picture>
  );
}

/**
 * Scrollytelling with an inert sticky camera and ordinary document-flow copy.
 * The browser, not an input handler, controls scrolling. Every chapter can be
 * read without JS, at increased text size, or with reduced motion.
 */
export function ShippingJourney() {
  const journey = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReady(!query.matches && CSS.supports("position", "sticky") && typeof ResizeObserver === "function");
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!ready || !journey.current || !stage.current) return;
    const section = journey.current;
    const camera = stage.current;
    let pending = 0;

    const render = () => {
      pending = 0;
      const rect = section.getBoundingClientRect();
      const distance = Math.max(1, rect.height - camera.clientHeight);
      const f = sampleJourney(-rect.top / distance);
      const vars = {
        "--journey-progress": f.progress,
        "--ocean-scale": f.oceanScale,
        "--ocean-y": `${f.oceanY}%`,
        "--port-opacity": f.portOpacity,
        "--port-scale": f.portScale,
        "--port-y": `${f.portY}%`,
        "--sky-opacity": f.skyOpacity,
        "--sky-scale": f.skyScale,
        "--sky-y": `${f.skyY}%`,
        "--cloud-opacity": f.cloudOpacity,
        "--cloud-y": `${f.cloudY}%`,
        "--route-remainder": 1 - f.routeProgress,
        "--arrival-opacity": f.arrivalOpacity,
      };
      for (const [key, value] of Object.entries(vars)) camera.style.setProperty(key, String(value));
      // Foreground clouds pass behind the editorial copy, never wash it out.
      section.style.setProperty("--copy-cloud-shade", String(f.cloudOpacity));
    };
    const schedule = () => { if (!pending) pending = window.requestAnimationFrame(render); };
    const observer = new ResizeObserver(schedule);
    observer.observe(section);
    observer.observe(camera);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    // On iOS the Safari address bar changes the visual viewport independently.
    window.visualViewport?.addEventListener("scroll", schedule, { passive: true });
    window.visualViewport?.addEventListener("resize", schedule, { passive: true });
    render();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.visualViewport?.removeEventListener("scroll", schedule);
      window.visualViewport?.removeEventListener("resize", schedule);
      section.style.removeProperty("--copy-cloud-shade");
      if (pending) window.cancelAnimationFrame(pending);
    };
  }, [ready]);

  return (
    <section
      className={styles.journey}
      id="shipping-journey"
      ref={journey}
      data-testid="shipping-journey"
      data-motion={ready ? "ready" : "static"}
      aria-label="Shipping Savior: your journey from sea to sky"
    >
      <div ref={stage} className={styles.stage} data-testid="journey-stage" aria-hidden="true" hidden={!ready}>
        <Scene name="ocean" eager />
        <Scene name="port" />
        <Scene name="sky" />
        <div className={styles.route}>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" fill="none">
            <path d="M48 102 C82 83 79 70 51 59 S25 33 50 18 S65 6 53 -4" pathLength="1" vectorEffect="non-scaling-stroke" stroke="rgba(210,243,255,.25)" strokeWidth="1.5" strokeDasharray="4 8" />
            <path className={styles.routeLine} d="M48 102 C82 83 79 70 51 59 S25 33 50 18 S65 6 53 -4" pathLength="1" vectorEffect="non-scaling-stroke" stroke="#7cecff" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
        <div className={styles.clouds} />
        <div className={styles.cloudsNear} />
        <div className={styles.scrim} />
        <div className={styles.arrivalWash} />
        <div className={styles.progress} aria-hidden="true"><span>SEA</span><i /><span>SKY</span></div>
      </div>

      <div className={styles.chapters}>
        <article id="journey-ocean" className={`${styles.chapter} ${styles.oceanChapter}`}>
          <div className={styles.copy}>
            <span className={styles.kicker}><span /> <Ship size={15} aria-hidden="true" /> 01 / Ocean intelligence</span>
            <h1>Ship smarter.<br /><em>From sea to sky.</em></h1>
            <p>Every shipment starts with a decision. Compare carrier schedules, lane coverage and reliability in one place, before you book.</p>
            <div className={styles.actions}>
              <Link href="/demo" className={styles.primary}>Explore the demo <ArrowUpRight size={19} aria-hidden="true" /></Link>
              <a href="#shipping-tools" className={styles.secondary}>Skip to shipment tools</a>
            </div>
            <div className={styles.scrollHint} aria-hidden="true"><ArrowDown size={16} /> <span>Scroll to follow the shipment</span></div>
          </div>
          <aside className={styles.detail} aria-label="Carrier intelligence">
            <div className={styles.detailTop}><Ship size={21} aria-hidden="true" /><span>01 — PLAN THE VOYAGE</span></div>
            <strong>Carrier intelligence</strong>
            <p>Bring carrier schedules, lane overlap and reliability into the same comparison.</p>
          </aside>
        </article>

        <article id="journey-port" className={`${styles.chapter} ${styles.portChapter}`}>
          <div className={styles.copy}>
            <span className={styles.kicker}><span /> <Container size={15} aria-hidden="true" /> 02 / Port &amp; landed cost</span>
            <h2>Know your cost<br />before the cargo <em>lands.</em></h2>
            <p>From rate sheets to duties, see the decisions that shape your margins before the container moves.</p>
          </div>
          <aside className={styles.detail} aria-label="Contract and FTZ intelligence">
            <div className={styles.detailTop}><FileCheck size={21} aria-hidden="true" /><span>02 — CHECK THE DETAILS</span></div>
            <strong>Contract intelligence</strong>
            <p>Extract lane rates and compare shipments against your contracted coverage.</p>
            <div className={styles.detailDivider} />
            <div className={styles.detailTop}><ShieldCheck size={21} aria-hidden="true" /><span>03 — MODEL YOUR COSTS</span></div>
            <strong>FTZ strategy &amp; savings</strong>
            <p>Model duty exposure and compare foreign-trade zone scenarios.</p>
          </aside>
        </article>

        <article id="journey-sky" className={`${styles.chapter} ${styles.skyChapter}`}>
          <div className={styles.copy}>
            <span className={styles.kicker}><span /> <Route size={15} aria-hidden="true" /> 03 / Multimodal routing</span>
            <h2>Find the smarter<br /><em>way there.</em></h2>
            <p>Rise above the individual lanes. Compare ocean, air and other routing options side by side to find what fits your shipment.</p>
          </div>
          <aside className={styles.detail} aria-label="Route optimization">
            <div className={styles.detailTop}><Route size={21} aria-hidden="true" /><span>04 — FIND YOUR ROUTE</span></div>
            <strong>Route optimization</strong>
            <p>Compare cost, transit time and transshipment paths before choosing a route.</p>
          </aside>
        </article>

        <article id="journey-arrival" className={`${styles.chapter} ${styles.arrivalChapter}`}>
          <div className={styles.arrivalCopy}>
            <span className={styles.kicker}><span /> 04 / Your logistics workspace</span>
            <h2>One operating surface<br />for <em>every shipment.</em></h2>
            <p>Go from scattered information to informed decisions. Carrier comparisons, contract intelligence, landed-cost planning and routes live in one workspace.</p>
            <div className={styles.actions}>
              <Link href="/demo" className={styles.primary}>Explore the demo <ArrowUpRight size={19} aria-hidden="true" /></Link>
              <a href="#shipping-tools" className={styles.secondary}>Try the shipment tools <ArrowDown size={16} aria-hidden="true" /></a>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
