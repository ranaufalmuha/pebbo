import { AnimatedSprite, Texture, Rectangle } from "pixi.js";
import { MAX_VISIBLE_ANTS, MAX_VISIBLE_BEDBUGS } from "../game/constants";
import { WORLD_W, WORLD_H } from "./pixiScene";

export type AnimalType = "ant" | "bedbug";

const PATHS: Record<AnimalType, string> = {
  ant: "/assets/animals/Ant.png",
  bedbug: "/assets/animals/Bedbug.png",
};

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Cannot load: ${url}`));
    img.src = url;
  });
}

function sliceFrames(img: HTMLImageElement): Texture[] {
  const base = Texture.from(img);
  base.source.scaleMode = "nearest";
  const frames: Texture[] = [];
  for (let i = 0; i < 4; i++) {
    frames.push(
      new Texture({
        source: base.source,
        frame: new Rectangle(i * 16, 0, 16, 16),
      }),
    );
  }
  return frames;
}

async function loadFrames(type: AnimalType): Promise<Texture[]> {
  const path = PATHS[type];
  const img = await loadImage(path);
  console.log(`[sprites] Loaded ${type}: ${img.width}x${img.height} from ${path}`);
  return sliceFrames(img);
}

export async function createAnimalSprite(type: AnimalType): Promise<AnimatedSprite> {
  const frames = await loadFrames(type);
  const sprite = new AnimatedSprite({
    textures: frames,
    animationSpeed: 0.08,
    autoPlay: true,
  });
  sprite.anchor.set(0.5);
  sprite.scale.set(1);
  return sprite;
}

let antFramesCache: Texture[] | null = null;
let bedbugFramesCache: Texture[] | null = null;

export async function preloadAnimalFrames(): Promise<void> {
  antFramesCache = await loadFrames("ant");
  bedbugFramesCache = await loadFrames("bedbug");
}

export function createPooledSprite(frames: Texture[]): AnimatedSprite {
  const sprite = new AnimatedSprite({
    textures: frames,
    animationSpeed: 0.08,
    autoPlay: true,
  });
  sprite.anchor.set(0.5);
  sprite.scale.set(1);
  sprite.visible = false;
  return sprite;
}

function rand(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

export interface PooledAnimal {
  sprite: AnimatedSprite;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export class AnimalPool {
  ants: PooledAnimal[] = [];
  bedbugs: PooledAnimal[] = [];

  init(): void {
    const antFrames = antFramesCache ?? [];
    const bugFrames = bedbugFramesCache ?? [];

    for (let i = 0; i < MAX_VISIBLE_ANTS; i++) {
      const sprite = createPooledSprite(antFrames);
      this.ants.push({
        sprite,
        x: rand(WORLD_W * 0.1, WORLD_W * 0.9),
        y: rand(WORLD_H * 0.2, WORLD_H * 0.8),
        vx: 0,
        vy: 0,
      });
    }
    for (let i = 0; i < MAX_VISIBLE_BEDBUGS; i++) {
      const sprite = createPooledSprite(bugFrames);
      this.bedbugs.push({
        sprite,
        x: rand(WORLD_W * 0.1, WORLD_W * 0.9),
        y: rand(WORLD_H * 0.2, WORLD_H * 0.8),
        vx: 0,
        vy: 0,
      });
    }
  }

  update(antCount: number, bedbugCount: number, lowPowerMode: boolean): void {
    this.updateGroup(
      this.ants,
      Math.min(antCount, MAX_VISIBLE_ANTS),
      lowPowerMode,
      0.08,
      0.3,
      0.98,
    );
    this.updateGroup(
      this.bedbugs,
      Math.min(bedbugCount, MAX_VISIBLE_BEDBUGS),
      lowPowerMode,
      0.15,
      0.6,
      0.97,
    );
  }

  private updateGroup(
    list: PooledAnimal[],
    cap: number,
    lowPower: boolean,
    wander: number,
    maxSpeed: number,
    damp: number,
  ): void {
    const m = 40;
    const ml = m;
    const mr = WORLD_W - m;
    const mt = m;
    const mb = WORLD_H - m;

    for (let i = 0; i < list.length; i++) {
      const a = list[i];
      a.sprite.visible = i < cap;
      if (!a.sprite.visible) continue;

      if (!lowPower) {
        a.vx += rand(-wander, wander) * 0.4;
        a.vy += rand(-wander, wander) * 0.4;
        a.vx *= damp;
        a.vy *= damp;
        const spd = Math.sqrt(a.vx * a.vx + a.vy * a.vy);
        if (spd > maxSpeed) {
          a.vx = (a.vx / spd) * maxSpeed;
          a.vy = (a.vy / spd) * maxSpeed;
        }
        a.x += a.vx;
        a.y += a.vy;
      }

      if (a.x < ml) {
        a.x = ml;
        a.vx *= -1;
      }
      if (a.x > mr) {
        a.x = mr;
        a.vx *= -1;
      }
      if (a.y < mt) {
        a.y = mt;
        a.vy *= -1;
      }
      if (a.y > mb) {
        a.y = mb;
        a.vy *= -1;
      }

      a.sprite.x = a.x;
      a.sprite.y = a.y;
    }
  }

  destroy(): void {
    for (const a of this.ants) a.sprite.destroy();
    for (const b of this.bedbugs) b.sprite.destroy();
    this.ants = [];
    this.bedbugs = [];
  }
}
