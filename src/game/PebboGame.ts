import { Application, Container, Graphics } from "pixi.js";
import { Pebble } from "./entities/Pebble";
import { Helper } from "./entities/Helper";
import { FloatingTextSystem } from "./systems/floatingText";
import { preloadPebboAssets } from "./assets";
import { applyBumpPush, clampToArena } from "./systems/physics";
import { HELPER_RADIUS } from "./config/balance";
import {
  ARENA_RADIUS_SCALE,
  ARENA_SIDES,
  ARENA_COLOR,
  ARENA_BORDER_COLOR,
  ARENA_BG_COLOR,
  HIT_TEXT_COLOR,
  MISS_TEXT_COLOR,
  MISS_SPARKLE_SHARD,
  PEBBLE_VALUE_PER_LEVEL,
} from "./config/balance";

export interface StoreReader {
  upgrades: {
    helperSpeed: number;
    punchAccuracy: number;
    pebbleValue: number;
    punchRhythm: number;
  };
}

const BUMP_RADIUS = 34;
const BUMP_STRENGTH = 0.25;

export class PebboGame {
  private app: Application | null = null;
  private arenaBg: Graphics | null = null;
  private arenaFg: Graphics | null = null;
  private entityLayer: Container | null = null;
  private pebbleContainer: Container | null = null;
  private helperContainer: Container | null = null;
  private textLayer: Container | null = null;
  private floatingTexts: FloatingTextSystem | null = null;
  private pebGfx: Graphics | null = null;

  pebbles: Pebble[] = [];
  helpers: Helper[] = [];

  private canvas: HTMLCanvasElement;
  private running = false;
  private resizeObserver: ResizeObserver | null = null;

  private onShardGain: (amount: number) => void;
  private readStore: () => StoreReader;

  private arenaCX = 0;
  private arenaCY = 0;
  private arenaRadius = 0;

  constructor(
    canvas: HTMLCanvasElement,
    onShardGain: (amount: number) => void,
    readStore: () => StoreReader,
  ) {
    this.canvas = canvas;
    this.onShardGain = onShardGain;
    this.readStore = readStore;
  }

  async init(): Promise<void> {
    const parent = this.canvas.parentElement;
    const w = parent?.clientWidth ?? window.innerWidth;
    const h = parent?.clientHeight ?? window.innerHeight;

    this.app = new Application();
    await this.app.init({
      canvas: this.canvas,
      width: w,
      height: h,
      background: ARENA_BG_COLOR,
      antialias: true,
      resolution: window.devicePixelRatio || 1,
      autoDensity: true,
    });

    await preloadPebboAssets();

    this.recalcArena(w, h);

    this.arenaBg = new Graphics();
    this.drawBackground(this.arenaBg, w, h);

    this.arenaFg = new Graphics();
    this.drawArena(this.arenaFg, w, h);

    this.entityLayer = new Container();
    this.textLayer = new Container();

    this.pebbleContainer = new Container();
    this.helperContainer = new Container();
    this.pebGfx = new Graphics();

    this.pebbleContainer.addChild(this.pebGfx);
    this.entityLayer.addChild(this.pebbleContainer);
    this.entityLayer.addChild(this.helperContainer);

    this.app.stage.addChild(this.arenaBg);
    this.app.stage.addChild(this.arenaFg);
    this.app.stage.addChild(this.entityLayer);
    this.app.stage.addChild(this.textLayer);

    this.floatingTexts = new FloatingTextSystem(this.textLayer);

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    if (parent) {
      this.resizeObserver.observe(parent);
    }

    this.running = true;
    this.app.ticker.add(() => this.gameLoop());
  }

  private recalcArena(w: number, h: number): void {
    this.arenaCX = w / 2;
    this.arenaCY = h / 2;
    const minDimension = Math.min(w, h);
    this.arenaRadius = minDimension * ARENA_RADIUS_SCALE;
  }

  private randomArenaPos(margin = 30): { x: number; y: number } {
    const angle = Math.random() * Math.PI * 2;
    const r = Math.random() * (this.arenaRadius - margin);
    return {
      x: this.arenaCX + Math.cos(angle) * r,
      y: this.arenaCY + Math.sin(angle) * r,
    };
  }

  spawnPebble(): void {
    const pos = this.randomArenaPos(40);
    this.pebbles.push(new Pebble(pos.x, pos.y));
  }

  spawnHelper(cosmeticId: string): void {
    const pos = this.randomArenaPos(40);
    const helper = new Helper(pos.x, pos.y, cosmeticId);
    if (this.helperContainer) {
      helper.initSprite(this.helperContainer);
    }
    this.helpers.push(helper);
  }

  setHelperCosmetic(cosmeticId: string): void {
    for (const h of this.helpers) {
      h.setCosmetic(cosmeticId);
    }
  }

  private gameLoop(): void {
    if (!this.running) return;

    const state = this.readStore();

    const speedLevel = state.upgrades.helperSpeed;
    const accuracyLevel = state.upgrades.punchAccuracy;
    const rhythmLevel = state.upgrades.punchRhythm;
    const valueLevel = state.upgrades.pebbleValue;

    const arenaCX = this.arenaCX;
    const arenaCY = this.arenaCY;
    const arenaRadius = this.arenaRadius;

    for (const pebble of this.pebbles) {
      pebble.value = 10 + PEBBLE_VALUE_PER_LEVEL * valueLevel;
      pebble.update(arenaCX, arenaCY, arenaRadius);
    }

    for (const helper of this.helpers) {
      helper.update(
        this.pebbles,
        speedLevel,
        accuracyLevel,
        rhythmLevel,
        arenaCX,
        arenaCY,
        arenaRadius,
        (pebble: Pebble) => {
          const shards = pebble.value;
          this.onShardGain(shards);
          if (this.floatingTexts) {
            this.floatingTexts.spawn(
              pebble.x,
              pebble.y - pebble.radius - 10,
              `+${shards}`,
              HIT_TEXT_COLOR,
            );
          }
        },
        () => {
          this.onShardGain(MISS_SPARKLE_SHARD);
          if (this.floatingTexts) {
            this.floatingTexts.spawn(helper.x, helper.y - 40, "miss!", MISS_TEXT_COLOR);
          }
        },
      );
    }

    for (const pebble of this.pebbles) {
      for (const helper of this.helpers) {
        const [bx, by] = applyBumpPush(
          helper.x,
          helper.y,
          pebble.x,
          pebble.y,
          BUMP_RADIUS,
          BUMP_STRENGTH,
        );
        if (bx !== 0 || by !== 0) {
          helper.x += bx;
          helper.y += by;
          [helper.x, helper.y] = clampToArena(
            helper.x,
            helper.y,
            HELPER_RADIUS,
            arenaCX,
            arenaCY,
            arenaRadius,
            ARENA_SIDES,
          );
        }
      }
    }

    for (let i = 0; i < this.pebbles.length; i++) {
      for (let j = i + 1; j < this.pebbles.length; j++) {
        const a = this.pebbles[i];
        const b = this.pebbles[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const minDist = a.radius + b.radius;
        if (dist < minDist && dist > 0.01) {
          const overlap = minDist - dist;
          const nx = dx / dist;
          const ny = dy / dist;
          const push = overlap * 0.55;
          a.x -= nx * push;
          a.y -= ny * push;
          b.x += nx * push;
          b.y += ny * push;
        }
      }
    }

    for (const pebble of this.pebbles) {
      [pebble.x, pebble.y] = clampToArena(
        pebble.x,
        pebble.y,
        pebble.radius,
        arenaCX,
        arenaCY,
        arenaRadius,
        ARENA_SIDES,
      );
    }

    this.drawPebbles();

    if (this.floatingTexts) {
      this.floatingTexts.update();
      this.floatingTexts.syncDisplay();
    }
  }

  private drawPebbles(): void {
    if (!this.pebGfx) return;
    this.pebGfx.clear();
    for (const pebble of this.pebbles) {
      pebble.draw(this.pebGfx);
    }
  }

  private drawBackground(gfx: Graphics, w: number, h: number): void {
    gfx.rect(0, 0, w, h);
    gfx.fill({ color: ARENA_BG_COLOR });

    for (let i = 0; i < 40; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const r = 2 + Math.random() * 6;
      gfx.circle(x, y, r);
      gfx.fill({ color: 0x6b8a5e, alpha: 0.3 });
    }
  }

  private drawArena(gfx: Graphics, _w: number, _h: number): void {
    const vertices: number[] = [];
    for (let i = 0; i < ARENA_SIDES; i++) {
      const angle = (i / ARENA_SIDES) * Math.PI * 2;
      vertices.push(this.arenaCX + Math.cos(angle) * this.arenaRadius);
      vertices.push(this.arenaCY + Math.sin(angle) * this.arenaRadius);
    }

    gfx.poly(vertices);
    gfx.fill({ color: ARENA_COLOR });

    const dotCount = 140;
    for (let i = 0; i < dotCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const r = Math.random() * (this.arenaRadius - 15);
      const x = this.arenaCX + Math.cos(angle) * r;
      const y = this.arenaCY + Math.sin(angle) * r;
      gfx.circle(x, y, 1 + Math.random() * 2);
      gfx.fill({ color: ARENA_BORDER_COLOR, alpha: 0.2 + Math.random() * 0.15 });
    }

    gfx.poly(vertices);
    gfx.stroke({ color: ARENA_BORDER_COLOR, width: 3, alpha: 0.4 });

    const outerVertices: number[] = [];
    for (let i = 0; i < ARENA_SIDES; i++) {
      const angle = (i / ARENA_SIDES) * Math.PI * 2;
      outerVertices.push(this.arenaCX + Math.cos(angle) * (this.arenaRadius * 1.02));
      outerVertices.push(this.arenaCY + Math.sin(angle) * (this.arenaRadius * 1.02));
    }
    gfx.poly(outerVertices);
    gfx.stroke({ color: 0xede0d0, width: 2, alpha: 0.5 });

    for (let i = 0; i < ARENA_SIDES; i++) {
      const angle = (i / ARENA_SIDES) * Math.PI * 2;
      const x = this.arenaCX + Math.cos(angle) * (this.arenaRadius - 8);
      const y = this.arenaCY + Math.sin(angle) * (this.arenaRadius - 8);
      gfx.circle(x, y, 4);
      gfx.fill({ color: ARENA_BORDER_COLOR, alpha: 0.3 });
    }
  }

  private handleResize(): void {
    if (!this.app) return;
    const parent = this.canvas.parentElement;
    const w = parent?.clientWidth ?? window.innerWidth;
    const h = parent?.clientHeight ?? window.innerHeight;
    this.app.renderer.resize(w, h);
    this.recalcArena(w, h);

    if (this.arenaBg) {
      this.arenaBg.clear();
      this.drawBackground(this.arenaBg, w, h);
    }
    if (this.arenaFg) {
      this.arenaFg.clear();
      this.drawArena(this.arenaFg, w, h);
    }
  }

  destroy(): void {
    this.running = false;
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
    if (this.floatingTexts) {
      this.floatingTexts.clear();
      this.floatingTexts = null;
    }

    for (const helper of this.helpers) {
      helper.removeSprite();
    }
    this.pebbles.length = 0;
    this.helpers.length = 0;

    if (this.app) {
      this.app.destroy(true);
      this.app = null;
    }
  }
}
