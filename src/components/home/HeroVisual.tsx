"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useReducedMotion } from "framer-motion";
import { HyperspeedFallback } from "./HyperspeedFallback";

const Hyperspeed = dynamic(() => import("./Hyperspeed/Hyperspeed"), {
  ssr: false,
  loading: () => <HyperspeedFallback />,
});

// Konstanta modul: referensi stabil agar scene WebGL tidak dibangun ulang tiap render.
const EFFECT = {
  distortion: "turbulentDistortion",
  length: 400,
  roadWidth: 10,
  islandWidth: 2,
  lanesPerRoad: 3,
  fov: 90,
  fovSpeedUp: 150,
  speedUp: 2,
  carLightsFade: 0.4,
  totalSideLightSticks: 20,
  lightPairsPerRoadWay: 30,
  shoulderLinesWidthPercentage: 0.05,
  brokenLinesWidthPercentage: 0.1,
  brokenLinesLengthPercentage: 0.5,
  lightStickWidth: [0.12, 0.5],
  lightStickHeight: [1.3, 1.7],
  movingAwaySpeed: [60, 80],
  movingCloserSpeed: [-120, -160],
  carLightsLength: [400 * 0.03, 400 * 0.2],
  carLightsRadius: [0.05, 0.14],
  carWidthPercentage: [0.3, 0.5],
  carShiftX: [-0.8, 0.8],
  carFloorSeparation: [0, 5],
  colors: {
    roadColor: 0x080808,
    islandColor: 0x0a0a0a,
    background: 0x000000,
    shoulderLines: 0x2a2a28,
    brokenLines: 0x2a2a28,
    leftCars: [0xc6f432, 0x9fc21f, 0xe4ff7a],
    rightCars: [0xededea, 0x8a8a84, 0x4a4a46],
    sticks: 0x9fc21f,
  },
};

let webglSupport: boolean | undefined;
function hasWebGL() {
  if (webglSupport === undefined) {
    try {
      const c = document.createElement("canvas");
      webglSupport = Boolean(c.getContext("webgl2") || c.getContext("webgl"));
    } catch {
      webglSupport = false;
    }
  }
  return webglSupport;
}
const noopSubscribe = () => () => {};

export function HeroVisual() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  // null di server → fallback statis; dideteksi sekali di client.
  const webgl = useSyncExternalStore(noopSubscribe, hasWebGL, () => null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0 });
    io.observe(el);
    const onVis = () => setTabVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  const animate = webgl && !reduce;

  return (
    <div ref={ref} className="absolute inset-0">
      {animate ? <Hyperspeed effectOptions={EFFECT} paused={!inView || !tabVisible} /> : <HyperspeedFallback />}
    </div>
  );
}
