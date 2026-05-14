import { Assets, Texture, Rectangle, AnimatedSprite, SCALE_MODES } from "pixi.js";

export type SpriteDir = "Front" | "Back" | "Left" | "Right";
export type SpriteAnim = "Idle" | "Run";

const FRAME_W = 32;
const FRAME_H = 32;
const FRAME_COUNT = 8;

const ANIM_CACHE = new Map<string, Texture[]>();

function getAssetPath(dir: SpriteDir, anim: SpriteAnim): string {
  if (dir === "Back" && anim === "Idle") {
    return `/assets/pebbo/${anim}/BackIdle.png`;
  }
  return `/assets/pebbo/${anim}/${dir}-${anim}.png`;
}

async function loadSheet(path: string): Promise<Texture[]> {
  const cached = ANIM_CACHE.get(path);
  if (cached) return cached;

  const texture = await Assets.load(path);
  texture.source.scaleMode = SCALE_MODES.NEAREST;
  const frames: Texture[] = [];
  for (let i = 0; i < FRAME_COUNT; i++) {
    const rect = new Rectangle(i * FRAME_W, 0, FRAME_W, FRAME_H);
    const frame = new Texture({ source: texture.source, frame: rect });
    frame.source.scaleMode = SCALE_MODES.NEAREST;
    frames.push(frame);
  }
  ANIM_CACHE.set(path, frames);
  return frames;
}

export async function preloadPebboAssets(): Promise<void> {
  const dirs: SpriteDir[] = ["Front", "Back", "Left", "Right"];
  const anims: SpriteAnim[] = ["Idle", "Run"];
  const promises: Promise<Texture[]>[] = [];

  for (const anim of anims) {
    for (const dir of dirs) {
      promises.push(loadSheet(getAssetPath(dir, anim)));
    }
  }

  await Promise.all(promises);
}

export function getTextures(dir: SpriteDir, anim: SpriteAnim): Texture[] {
  return ANIM_CACHE.get(getAssetPath(dir, anim)) ?? [];
}

export function createPebboSprite(dir: SpriteDir, anim: SpriteAnim): AnimatedSprite {
  const frames = getTextures(dir, anim);
  if (!frames || frames.length === 0) {
    throw new Error(`Animation not loaded: ${anim}/${dir}`);
  }

  const sprite = new AnimatedSprite(frames);
  sprite.anchor.set(0.5);
  sprite.animationSpeed = 0.12;
  sprite.play();
  return sprite;
}

export function getDirection(dx: number, dy: number): SpriteDir {
  const absDx = Math.abs(dx);
  const absDy = Math.abs(dy);

  if (absDx > absDy) {
    return dx >= 0 ? "Right" : "Left";
  }
  return dy >= 0 ? "Front" : "Back";
}
