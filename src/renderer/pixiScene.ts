import { Application, Container, Graphics } from "pixi.js";

export const WORLD_W = 3200;
export const WORLD_H = 2000;

export async function createPixiApp(
  canvas: HTMLCanvasElement,
  w: number,
  h: number,
): Promise<Application> {
  const app = new Application();
  await app.init({
    canvas,
    width: w,
    height: h,
    backgroundColor: 0x000000,
    antialias: false,
    resolution: 1,
  });
  return app;
}

export interface TerrariumScene {
  worldContainer: Container;
  waterGfx: Graphics;
  grassGfx: Graphics;
  decor: Container;
  animals: Container;
  glassOverlay: Graphics;
  bg: Graphics;
  soilGfx: Graphics;
}

export function createTerrariumScene(
  app: Application,
  _screenW: number,
  _screenH: number,
): TerrariumScene {
  const worldContainer = new Container();
  const glassOverlay = new Graphics();

  const bg = new Graphics();
  const soilGfx = new Graphics();
  const waterGfx = new Graphics();
  const grassGfx = new Graphics();
  const decor = new Container();
  const animals = new Container();

  worldContainer.addChild(bg);
  worldContainer.addChild(soilGfx);
  worldContainer.addChild(waterGfx);
  worldContainer.addChild(grassGfx);
  worldContainer.addChild(decor);
  worldContainer.addChild(animals);

  app.stage.addChild(worldContainer);
  app.stage.addChild(glassOverlay);

  const scene: TerrariumScene = {
    worldContainer,
    waterGfx,
    grassGfx,
    decor,
    animals,
    glassOverlay,
    bg,
    soilGfx,
  };

  drawBackground(bg);
  drawSoil(soilGfx);

  return scene;
}

function drawBackground(gfx: Graphics): void {
  gfx.rect(0, 0, WORLD_W, WORLD_H);
  gfx.fill({ color: 0x5a9e4b });

  for (let i = 0; i < 60; i++) {
    const x = (i * 491 + 37) % WORLD_W;
    const y = (i * 317 + 53) % WORLD_H;
    const r = 18 + (i % 5) * 10;
    gfx.circle(x, y, r);
    gfx.fill({ color: 0x4d8a40, alpha: 0.3 });
  }
}

function drawSoil(gfx: Graphics): void {
  for (let i = 0; i < 30; i++) {
    const x = (i * 437 + 101) % WORLD_W;
    const y = (i * 293 + 67) % WORLD_H;
    gfx.ellipse(x, y, 20 + (i % 4) * 12, 14 + (i % 3) * 8);
    gfx.fill({ color: 0x6b4423, alpha: 0.45 });
  }
}

export function updateGlassOverlay(gfx: Graphics, screenW: number, screenH: number): void {
  gfx.clear();
  const m = 8;
  gfx.roundRect(m, m, screenW - m * 2, screenH - m * 2, 12);
  gfx.stroke({ color: 0x7ab890, alpha: 0.35, width: 2 });
}

export function drawWater(gfx: Graphics, _w: number, _h: number, level: number): void {
  gfx.clear();
  if (level <= 0) return;

  const pct = level / 100;
  const lakeX = 2600;
  const lakeY = 500;
  const lakeW = 120 + pct * 200;
  const lakeH = lakeW * 0.7;

  gfx.ellipse(lakeX, lakeY, lakeW, lakeH);
  gfx.fill({ color: 0x2b6cb4, alpha: 0.7 });
  gfx.ellipse(lakeX, lakeY, lakeW * 0.55, lakeH * 0.55);
  gfx.fill({ color: 0x4090d0, alpha: 0.45 });

  const rw = 10 + pct * 40;
  gfx.moveTo(0, 700);
  gfx.bezierCurveTo(800, 680, 2000, 660, lakeX - lakeW * 0.5, lakeY + 10);
  gfx.lineTo(lakeX - lakeW * 0.5, lakeY + 10 + rw);
  gfx.bezierCurveTo(2000, 660 + rw, 800, 680 + rw, 0, 700 + rw);
  gfx.closePath();
  gfx.fill({ color: 0x2b6cb4, alpha: 0.6 });
}

export function drawGrass(gfx: Graphics, _w: number, _h: number, grassLevel: number): void {
  gfx.clear();
  if (grassLevel <= 0) return;

  const pct = grassLevel / 1000;
  const count = 8 + Math.floor(pct * 60);

  for (let i = 0; i < count; i++) {
    const x = (i * 487 + 43) % WORLD_W;
    const y = (i * 359 + 67) % WORLD_H;
    const size = 12 + pct * 36;

    gfx.ellipse(x, y, size, size * 0.6);
    gfx.fill({ color: 0x1a5520, alpha: 0.55 });
    gfx.ellipse(x + 3, y - 2, size * 0.45, size * 0.3);
    gfx.fill({ color: 0x2d7a30, alpha: 0.45 });
  }
}
