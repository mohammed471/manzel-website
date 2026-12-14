"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import "pannellum/build/pannellum.css";
import type { TourScene } from "@/lib/tours";
import { cn } from "@/lib/utils";

// 360° viewer (Pannellum 2.5.6, loaded only on this page). The scene buttons keep the
// visitor's current direction and zoom when they switch rooms.

interface PannellumViewer {
  loadScene: (id: string, pitch?: number, yaw?: number, hfov?: number) => void;
  getPitch: () => number;
  getYaw: () => number;
  getHfov: () => number;
  on: (event: string, cb: (arg?: unknown) => void) => void;
  destroy: () => void;
}

declare global {
  interface Window {
    pannellum?: { viewer: (el: HTMLElement, config: object) => PannellumViewer };
  }
}

// Narrower on tall phone screens: a wide field of view stretches the edges (owner's note).
function startHfov() {
  const ratio = window.innerWidth / Math.max(1, window.innerHeight);
  return Math.min(85, (75 * Math.max(0.6, ratio)) / 1.6);
}

export default function PanoViewer({ scenes }: { scenes: TourScene[] }) {
  const t = useTranslations("tour");
  const box = useRef<HTMLDivElement>(null);
  const viewer = useRef<PannellumViewer | null>(null);
  const [active, setActive] = useState(scenes[0].id);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    let alive = true;
    (async () => {
      await import("pannellum/build/pannellum.js");
      if (!alive || !box.current || !window.pannellum) return;
      const hfov = startHfov();
      viewer.current = window.pannellum.viewer(box.current, {
        default: {
          firstScene: scenes[0].id,
          autoLoad: true,
          autoRotate: -2,
          autoRotateInactivityDelay: 4000,
          showControls: true,
          compass: false,
          sceneFadeDuration: 600,
        },
        scenes: Object.fromEntries(
          scenes.map((scene) => [
            scene.id,
            { type: "equirectangular", panorama: scene.image, yaw: scene.yaw, pitch: 0, hfov, minHfov: 35, maxHfov: 90 },
          ]),
        ),
      });
      viewer.current.on("load", () => setState("ready"));
      viewer.current.on("error", () => setState("error"));
    })().catch(() => alive && setState("error"));
    return () => {
      alive = false;
      viewer.current?.destroy();
      viewer.current = null;
    };
  }, [scenes]);

  const show = (id: string) => {
    const v = viewer.current;
    if (!v || id === active) return;
    setActive(id);
    setState("loading");
    v.loadScene(id, v.getPitch(), v.getYaw(), v.getHfov());
  };

  return (
    <div className="relative overflow-hidden rounded-3xl bg-primary-dark">
      {/* pannellum.css sizes its container to 100% of its parent, so the height lives on this wrapper */}
      <div className="relative h-[70svh] min-h-[360px] w-full md:h-[78svh]">
        <div ref={box} className="absolute inset-0" aria-label={t("viewer_label")} />
      </div>
      {state !== "ready" && (
        <p className="pointer-events-none absolute inset-0 grid place-items-center text-sm text-white/80">
          {state === "error" ? t("error") : t("loading")}
        </p>
      )}
      <p className="pointer-events-none absolute inset-x-0 top-3 text-center text-xs text-white/85 drop-shadow">
        {t("hint")}
      </p>
      {scenes.length > 1 && (
        <div className="absolute inset-x-0 bottom-4 flex flex-wrap justify-center gap-2 px-3">
          {scenes.map((scene) => (
            <button
              key={scene.id}
              type="button"
              onClick={() => show(scene.id)}
              aria-pressed={scene.id === active}
              className={cn(
                "h-11 rounded-full border border-white/50 px-5 text-sm font-bold transition-colors",
                scene.id === active ? "bg-white text-primary" : "bg-primary-dark/70 text-white hover:bg-primary-dark",
              )}
            >
              {scene.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
