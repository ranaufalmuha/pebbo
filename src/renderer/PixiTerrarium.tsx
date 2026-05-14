import { useEffect, useRef, useCallback } from "react";
import type { Application } from "pixi.js";
import { useGameStore } from "../store/useGameStore";
import {
  createPixiApp,
  createTerrariumScene,
  drawWater,
  drawGrass,
  updateGlassOverlay,
  WORLD_W,
  WORLD_H,
} from "./pixiScene";
import type { TerrariumScene } from "./pixiScene";
import { createAnimalSprite, preloadAnimalFrames, AnimalPool } from "./sprites";
import { initWorldDecor } from "./worldDecor";

interface Camera {
  x: number;
  y: number;
  zoom: number;
}

function clamp(v: number, lo: number, hi: number) {
  return v < lo ? lo : v > hi ? hi : v;
}

const MIN_ZOOM = 0.25;
const MAX_ZOOM = 3.0;
const KEY_SPEED = 8;

export function PixiTerrarium() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const appRef = useRef<Application | null>(null);
  const sceneRef = useRef<TerrariumScene | null>(null);
  const poolRef = useRef<AnimalPool | null>(null);
  const prevWaterRef = useRef(0);
  const prevGrassRef = useRef(0);
  const sizeRef = useRef({ w: window.innerWidth, h: window.innerHeight });
  const camRef = useRef<Camera>({ x: WORLD_W / 2, y: WORLD_H / 2, zoom: 1 });
  const keysRef = useRef<Set<string>>(new Set());
  const dragRef = useRef<{ active: boolean; sx: number; sy: number; cx: number; cy: number }>({
    active: false,
    sx: 0,
    sy: 0,
    cx: 0,
    cy: 0,
  });

  const handleKey = useCallback((e: KeyboardEvent, down: boolean) => {
    if (e.key === " " || e.target instanceof HTMLButtonElement) return;
    if (down) {
      keysRef.current.add(e.key.toLowerCase());
    } else {
      keysRef.current.delete(e.key.toLowerCase());
    }
  }, []);

  const handleWheel = useCallback((e: WheelEvent) => {
    e.preventDefault();
    const cam = camRef.current;
    const oldZoom = cam.zoom;
    const delta = -e.deltaY * 0.001;
    cam.zoom = clamp(cam.zoom + delta * cam.zoom, MIN_ZOOM, MAX_ZOOM);
    // zoom toward cursor
    const rect = canvasRef.current?.getBoundingClientRect();
    if (rect) {
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const { w, h } = sizeRef.current;
      const wx = (mx - w / 2) / oldZoom + cam.x;
      const wy = (my - h / 2) / oldZoom + cam.y;
      cam.x = wx - (mx - w / 2) / cam.zoom;
      cam.y = wy - (my - h / 2) / cam.zoom;
    }
  }, []);

  const handleMouseDown = useCallback((e: MouseEvent) => {
    dragRef.current.active = true;
    dragRef.current.sx = e.clientX;
    dragRef.current.sy = e.clientY;
    dragRef.current.cx = camRef.current.x;
    dragRef.current.cy = camRef.current.y;
  }, []);

  const handleMouseUp = useCallback(() => {
    dragRef.current.active = false;
  }, []);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    const d = dragRef.current;
    if (!d.active) return;
    const dx = e.clientX - d.sx;
    const dy = e.clientY - d.sy;
    const zoom = camRef.current.zoom;
    camRef.current.x = d.cx - dx / zoom;
    camRef.current.y = d.cy - dy / zoom;
  }, []);

  const handleResize = useCallback(() => {
    sizeRef.current = { w: window.innerWidth, h: window.innerHeight };
    appRef.current?.renderer.resize(window.innerWidth, window.innerHeight);
  }, []);

  const onKeyDown = useCallback((e: KeyboardEvent) => handleKey(e, true), [handleKey]);
  const onKeyUp = useCallback((e: KeyboardEvent) => handleKey(e, false), [handleKey]);

  useEffect(() => {
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("resize", handleResize);
    window.addEventListener("mouseup", handleMouseUp);
    const c = canvasRef.current;
    if (c) {
      c.addEventListener("wheel", handleWheel as EventListener, { passive: false });
      c.addEventListener("mousedown", handleMouseDown as EventListener);
      window.addEventListener("mousemove", handleMouseMove as EventListener);
    }
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mouseup", handleMouseUp);
      window.removeEventListener("mousemove", handleMouseMove as EventListener);
      if (c) {
        c.removeEventListener("wheel", handleWheel as EventListener);
        c.removeEventListener("mousedown", handleMouseDown as EventListener);
      }
    };
  }, [
    onKeyDown,
    onKeyUp,
    handleResize,
    handleMouseUp,
    handleWheel,
    handleMouseDown,
    handleMouseMove,
  ]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const { w, h } = sizeRef.current;

    let alive = true;
    let app: Application | null = null;
    let scene: TerrariumScene | null = null;
    let pool: AnimalPool | null = null;

    void (async () => {
      try {
        app = await createPixiApp(canvas, w, h);
        if (!alive || !canvas.isConnected) {
          app.destroy(false);
          return;
        }

        scene = createTerrariumScene(app, w, h);

        await preloadAnimalFrames();

        // load world decorations into the decor layer (between grass and animals)
        await initWorldDecor(scene.decor);

        const testAnt = await createAnimalSprite("ant");
        testAnt.x = WORLD_W * 0.25;
        testAnt.y = WORLD_H * 0.5;
        scene.animals.addChild(testAnt);

        const testBedbug = await createAnimalSprite("bedbug");
        testBedbug.x = WORLD_W * 0.3;
        testBedbug.y = WORLD_H * 0.5;
        scene.animals.addChild(testBedbug);

        console.log("[PixiTerrarium] Test sprites placed in world");

        pool = new AnimalPool();
        pool.init();
        for (const a of pool.ants) scene.animals.addChild(a.sprite);
        for (const b of pool.bedbugs) scene.animals.addChild(b.sprite);

        if (!alive) {
          pool.destroy();
          app.destroy(false);
          return;
        }

        appRef.current = app;
        sceneRef.current = scene;
        poolRef.current = pool;

        const state = useGameStore.getState();
        drawWater(scene.waterGfx, WORLD_W, WORLD_H, state.water);
        drawGrass(scene.grassGfx, WORLD_W, WORLD_H, state.grass);
        prevWaterRef.current = state.water;
        prevGrassRef.current = state.grass;

        app.ticker.add(() => {
          if (!alive || !scene || !pool) return;

          const cam = camRef.current;
          const { w: sw, h: sh } = sizeRef.current;

          // keyboard camera movement
          const k = keysRef.current;
          let moveX = 0,
            moveY = 0;
          if (k.has("w") || k.has("arrowup")) moveY = -1;
          if (k.has("s") || k.has("arrowdown")) moveY = 1;
          if (k.has("a") || k.has("arrowleft")) moveX = -1;
          if (k.has("d") || k.has("arrowright")) moveX = 1;
          if (moveX !== 0 || moveY !== 0) {
            const len = Math.sqrt(moveX * moveX + moveY * moveY);
            const speed = KEY_SPEED / cam.zoom;
            cam.x += (moveX / len) * speed;
            cam.y += (moveY / len) * speed;
          }

          // clamp camera to world bounds
          const halfW = sw / (2 * cam.zoom);
          const halfH = sh / (2 * cam.zoom);
          if (halfW * 2 < WORLD_W) {
            cam.x = clamp(cam.x, halfW, WORLD_W - halfW);
          } else {
            cam.x = WORLD_W / 2;
          }
          if (halfH * 2 < WORLD_H) {
            cam.y = clamp(cam.y, halfH, WORLD_H - halfH);
          } else {
            cam.y = WORLD_H / 2;
          }

          // apply camera to world container
          const c = scene.worldContainer;
          c.scale.set(cam.zoom);
          c.position.set(sw / 2 - cam.x * cam.zoom, sh / 2 - cam.y * cam.zoom);

          // screen-space glass border
          updateGlassOverlay(scene.glassOverlay, sw, sh);

          // state-dependent rendering
          const s = useGameStore.getState();
          if (s.water !== prevWaterRef.current) {
            drawWater(scene.waterGfx, WORLD_W, WORLD_H, s.water);
            prevWaterRef.current = s.water;
          }
          if (s.grass !== prevGrassRef.current) {
            drawGrass(scene.grassGfx, WORLD_W, WORLD_H, s.grass);
            prevGrassRef.current = s.grass;
          }

          pool.update(Math.floor(s.animals.ant), Math.floor(s.animals.bedbug), s.lowPowerMode);
        });
      } catch (err) {
        console.error("PixiTerrarium init failed:", err);
      }
    })();

    return () => {
      alive = false;
      if (poolRef.current) {
        poolRef.current.destroy();
        poolRef.current = null;
      }
      if (appRef.current) {
        appRef.current.destroy(false);
        appRef.current = null;
      }
      sceneRef.current = null;
    };
  }, []);

  const { w, h } = sizeRef.current;

  return (
    <canvas
      ref={canvasRef}
      width={w}
      height={h}
      style={{
        display: "block",
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        cursor: dragRef.current.active ? "grabbing" : "grab",
      }}
    />
  );
}
