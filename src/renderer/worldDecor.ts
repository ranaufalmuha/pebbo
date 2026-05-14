import { Container, Sprite, Texture } from "pixi.js";
import { WORLD_W, WORLD_H } from "./pixiScene";

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Cannot load: ${url}`));
    img.src = url;
  });
}

async function loadSprite(path: string, scale = 1): Promise<Sprite> {
  const img = await loadImage(path);
  const tex = Texture.from(img);
  tex.source.scaleMode = "nearest";
  const sprite = new Sprite(tex);
  sprite.anchor.set(0.5);
  sprite.scale.set(scale);
  return sprite;
}

function rand(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function avoidLake(x: number, y: number): boolean {
  const lakeX = 2600,
    lakeY = 500,
    lakeR = 220;
  const dx = x - lakeX;
  const dy = (y - lakeY) / 0.7;
  return Math.sqrt(dx * dx + dy * dy) < lakeR + 100;
}

function avoidRiver(x: number, y: number): boolean {
  return y > 650 && y < 790 && x < 2500;
}

function randomWorldPos(extraMargin = 0): { x: number; y: number } {
  for (let attempt = 0; attempt < 50; attempt++) {
    const x = rand(80 + extraMargin, WORLD_W - 80 - extraMargin);
    const y = rand(80 + extraMargin, WORLD_H - 80 - extraMargin);
    if (!avoidLake(x, y) && !avoidRiver(x, y)) return { x, y };
  }
  return { x: rand(80, WORLD_W - 80), y: rand(80, WORLD_H - 80) };
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

const BOULDERS = [
  "/assets/rocks/spr_boulder1.png",
  "/assets/rocks/spr_boulder2.png",
  "/assets/rocks/spr_boulder3.png",
  "/assets/rocks/spr_boulder4.png",
];
const SMALL_ROCKS = ["/assets/rocks/spr_smallrock1.png", "/assets/rocks/spr_smallrock2.png"];
const BARRELS = [
  "/assets/objects-and-building/barrels-and-crates/spr_barrel1.png",
  "/assets/objects-and-building/barrels-and-crates/spr_barrel2.png",
];
const CRATES = [
  "/assets/objects-and-building/barrels-and-crates/spr_crate1.png",
  "/assets/objects-and-building/barrels-and-crates/spr_crate2.png",
  "/assets/objects-and-building/barrels-and-crates/spr_crate3.png",
  "/assets/objects-and-building/barrels-and-crates/spr_crate4.png",
];
const TREES = [
  "/assets/trees/spr_tree1.png",
  "/assets/trees/spr_tree2.png",
  "/assets/trees/spr_tree3.png",
];

const FENCE = "/assets/objects-and-building/fences/spr_front_fence.png";
const FENCE_CORNER = "/assets/objects-and-building/fences/spr_front_fence_left_corner.png";
const FENCE_CORNER2 = "/assets/objects-and-building/fences/spr_front_fence_right_corner.png";

// Realistic scales: animals are 16px, trees should be ~300px, boulders ~96px
const TREE_SCALE = 6;
const BOULDER_SCALE = 3;
const SMALL_ROCK_SCALE = 2;
const BARREL_SCALE = 3;
const CRATE_SCALE = 3;
const CHEST_SCALE = 3;
const FENCE_SCALE = 3;
const BRIDGE_SCALE = 3;
const FENCE_SPACING = 16 * FENCE_SCALE;

export async function initWorldDecor(container: Container): Promise<void> {
  // Layer order (bottom to top): small rocks → boulders → barrels/crates → fences → bridge → trees

  // --- small rocks ---
  for (let i = 0; i < 35; i++) {
    const sprite = await loadSprite(pick(SMALL_ROCKS), SMALL_ROCK_SCALE);
    const pos = randomWorldPos();
    sprite.x = pos.x;
    sprite.y = pos.y;
    container.addChild(sprite);
  }

  // --- boulders ---
  for (let i = 0; i < 20; i++) {
    const sprite = await loadSprite(pick(BOULDERS), BOULDER_SCALE);
    const pos = randomWorldPos(40);
    sprite.x = pos.x;
    sprite.y = pos.y;
    container.addChild(sprite);
  }

  // --- barrels ---
  for (let i = 0; i < 10; i++) {
    const sprite = await loadSprite(pick(BARRELS), BARREL_SCALE);
    const pos = randomWorldPos(30);
    sprite.x = pos.x;
    sprite.y = pos.y;
    container.addChild(sprite);
  }

  // --- crates ---
  for (let i = 0; i < 8; i++) {
    const sprite = await loadSprite(pick(CRATES), CRATE_SCALE);
    const pos = randomWorldPos(30);
    sprite.x = pos.x;
    sprite.y = pos.y;
    container.addChild(sprite);
  }

  // --- chests ---
  const chest = await loadSprite("/assets/objects-and-building/chest/spr_chest.png", CHEST_SCALE);
  chest.x = 2150;
  chest.y = 650;
  container.addChild(chest);

  const smallChest = await loadSprite(
    "/assets/objects-and-building/chest/spr_small_chest.png",
    CHEST_SCALE,
  );
  smallChest.x = 1950;
  smallChest.y = 740;
  container.addChild(smallChest);

  // --- fenced area ---
  const fenceW = 3,
    fenceH = 2;
  const fenceX = 1800,
    fenceY = 680;
  for (let fx = 0; fx <= fenceW; fx++) {
    for (let fy = 0; fy <= fenceH; fy++) {
      if (fx > 0 && fx < fenceW && fy > 0 && fy < fenceH) continue;
      const path =
        fx === 0 && fy === 0
          ? FENCE_CORNER
          : fx === fenceW && fy === 0
            ? FENCE_CORNER2
            : fx === 0 && fy === fenceH
              ? pick([FENCE_CORNER, FENCE_CORNER2])
              : fx === fenceW && fy === fenceH
                ? pick([FENCE_CORNER, FENCE_CORNER2])
                : FENCE;
      const fence = await loadSprite(path, FENCE_SCALE);
      fence.x = fenceX + fx * FENCE_SPACING;
      fence.y = fenceY + fy * FENCE_SPACING;
      container.addChild(fence);
    }
  }

  // --- bridge ---
  const bridgeH = await loadSprite(
    "/assets/objects-and-building/bridge/spr_wooden_bridge_horizontal.png",
    BRIDGE_SCALE,
  );
  bridgeH.x = 1400;
  bridgeH.y = 712;
  container.addChild(bridgeH);

  // --- trees (top layer — tallest) ---
  for (let i = 0; i < 15; i++) {
    const sprite = await loadSprite(pick(TREES), TREE_SCALE);
    const pos = randomWorldPos(120);
    sprite.x = pos.x;
    sprite.y = pos.y;
    container.addChild(sprite);
  }

  console.log("[worldDecor] All decorations placed (layered)");
}
