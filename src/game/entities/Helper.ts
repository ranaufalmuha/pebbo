import { AnimatedSprite, Container } from "pixi.js";
import type { HelperData, HelperState, Cosmetic } from "../types";
import type { Pebble } from "./Pebble";
import {
  HELPER_BASE_SPEED,
  HELPER_SPEED_PER_LEVEL,
  HELPER_BASE_ACCURACY,
  HELPER_ACCURACY_PER_LEVEL,
  HELPER_MAX_ACCURACY,
  HELPER_BASE_RHYTHM_FRAMES,
  HELPER_RHYTHM_REDUCTION_PER_LEVEL,
  HELPER_MIN_RHYTHM_FRAMES,
  HELPER_RECOVERY_FRAMES,
  HELPER_PUNCH_RANGE,
  IMPULSE_STRENGTH,
  MISS_STATE_FRAMES,
  PUNCH_STATE_FRAMES,
  AIM_STATE_FRAMES,
  COSMETICS,
} from "../config/balance";
import { distance, applyPunchImpulse, reflectImpulseFromWalls } from "../systems/physics";
import { createPebboSprite, getDirection, getTextures } from "../assets";
import type { SpriteDir } from "../assets";

let nextId = 1;

const COSMETIC_TINTS: Record<string, number> = {
  default: 0xffffff,
  boxer: 0xffe0c0,
  beanie: 0xe0f0ff,
};

export class Helper {
  id: number;
  x: number;
  y: number;
  state: HelperState;
  stateTimer: number;
  targetPebbleId: number | null;
  punchCooldown: number;
  cosmeticId: string;
  squish: number;
  private facingDir: SpriteDir;
  private sprite: AnimatedSprite | null = null;
  private currentAnim: "Idle" | "Run" = "Idle";
  private currentDir: SpriteDir = "Right";

  constructor(x: number, y: number, cosmeticId: string = "default") {
    this.id = nextId++;
    this.x = x;
    this.y = y;
    this.state = "idle";
    this.stateTimer = 0;
    this.targetPebbleId = null;
    this.punchCooldown = 0;
    this.cosmeticId = cosmeticId;
    this.squish = 0;
    this.facingDir = "Right";
  }

  get data(): HelperData {
    return {
      id: this.id,
      x: this.x,
      y: this.y,
      state: this.state,
      stateTimer: this.stateTimer,
      targetPebbleId: this.targetPebbleId,
      punchCooldown: this.punchCooldown,
      cosmeticId: this.cosmeticId,
      squish: this.squish,
    };
  }

  get cosmetic(): Cosmetic {
    return COSMETICS.find((c) => c.id === this.cosmeticId) ?? COSMETICS[0];
  }

  setCosmetic(id: string): void {
    if (COSMETICS.some((c) => c.id === id)) {
      this.cosmeticId = id;
    }
  }

  initSprite(container: Container): void {
    if (this.sprite) return;
    this.sprite = createPebboSprite("Right", "Idle");
    this.sprite.anchor.set(0.5);
    this.sprite.scale.set(2);
    this.sprite.x = this.x;
    this.sprite.y = this.y;
    this.sprite.visible = true;
    this.sprite.alpha = 1;
    const tint = COSMETIC_TINTS[this.cosmeticId] ?? 0xffffff;
    this.sprite.tint = tint;
    container.addChild(this.sprite);
  }

  removeSprite(): void {
    if (this.sprite) {
      this.sprite.removeFromParent();
      this.sprite.destroy();
      this.sprite = null;
    }
  }

  getSpeed(speedLevel: number): number {
    return HELPER_BASE_SPEED + HELPER_SPEED_PER_LEVEL * speedLevel;
  }

  getAccuracy(accuracyLevel: number): number {
    return Math.min(
      HELPER_BASE_ACCURACY + HELPER_ACCURACY_PER_LEVEL * accuracyLevel,
      HELPER_MAX_ACCURACY,
    );
  }

  getRhythmFrames(rhythmLevel: number): number {
    return Math.max(
      HELPER_BASE_RHYTHM_FRAMES - HELPER_RHYTHM_REDUCTION_PER_LEVEL * rhythmLevel,
      HELPER_MIN_RHYTHM_FRAMES,
    );
  }

  findNearestPebble(pebbles: Pebble[]): Pebble | null {
    let best: Pebble | null = null;
    let bestDist = Infinity;

    for (const p of pebbles) {
      if (!p.alive) continue;
      const d = distance(this, p);
      if (d < bestDist) {
        bestDist = d;
        best = p;
      }
    }

    return best;
  }

  update(
    pebbles: Pebble[],
    speedLevel: number,
    accuracyLevel: number,
    rhythmLevel: number,
    arenaCX: number,
    arenaCY: number,
    arenaRadius: number,
    onHit: (pebble: Pebble) => void,
    onMiss: () => void,
  ): void {
    this.squish *= 0.9;
    if (this.punchCooldown > 0) this.punchCooldown--;
    if (this.stateTimer > 0) this.stateTimer--;

    if (this.state === "missed") {
      this.setAnim("Idle");
      if (this.stateTimer <= 0) {
        this.state = "idle";
      }
      this.updateSpritePosition();
      return;
    }

    if (this.state === "punching") {
      this.setAnim("Idle");
      if (this.stateTimer <= 0) {
        this.resolvePunch(
          pebbles,
          accuracyLevel,
          rhythmLevel,
          arenaCX,
          arenaCY,
          arenaRadius,
          onHit,
          onMiss,
        );
      }
      this.updateSpritePosition();
      return;
    }

    if (this.state === "recovering") {
      this.setAnim("Idle");
      if (this.stateTimer <= 0) {
        this.state = "idle";
      }
      this.updateSpritePosition();
      return;
    }

    if (this.state === "aiming") {
      this.setAnim("Idle");
      if (this.stateTimer <= 0) {
        this.state = "punching";
        this.stateTimer = PUNCH_STATE_FRAMES;
      }
      this.updateSpritePosition();
      return;
    }

    const target = this.findNearestPebble(pebbles);

    if (!target) {
      this.state = "idle";
      this.setAnim("Idle");
      this.updateSpritePosition();
      return;
    }

    this.targetPebbleId = target.id;
    const dist = distance(this, target);
    const speed = this.getSpeed(speedLevel);

    const dx = target.x - this.x;
    const dy = target.y - this.y;
    this.facingDir = getDirection(dx, dy);

    if (dist <= HELPER_PUNCH_RANGE) {
      if (this.punchCooldown <= 0) {
        this.state = "aiming";
        this.stateTimer = AIM_STATE_FRAMES;
      } else {
        this.state = "idle";
      }
      this.setAnim("Idle");
    } else {
      this.state = "moving";
      this.setAnim("Run");
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d > 0.01) {
        this.x += (dx / d) * speed;
        this.y += (dy / d) * speed;
      }
    }

    this.updateSpritePosition();
  }

  private resolvePunch(
    pebbles: Pebble[],
    accuracyLevel: number,
    rhythmLevel: number,
    arenaCX: number,
    arenaCY: number,
    arenaRadius: number,
    onHit: (pebble: Pebble) => void,
    onMiss: () => void,
  ): void {
    const target = pebbles.find((p) => p.id === this.targetPebbleId && p.alive);
    if (!target) {
      this.state = "idle";
      return;
    }

    const accuracy = this.getAccuracy(accuracyLevel);
    const roll = Math.random();

    if (roll < accuracy) {
      let [ix, iy] = applyPunchImpulse(target.x, target.y, this.x, this.y, IMPULSE_STRENGTH);
      [ix, iy] = reflectImpulseFromWalls(
        target.x,
        target.y,
        target.radius,
        ix,
        iy,
        arenaCX,
        arenaCY,
        arenaRadius,
      );
      target.punch(ix, iy, arenaCX, arenaCY, arenaRadius);
      onHit(target);
      this.squish = 0.2;
      this.state = "recovering";
      this.stateTimer = HELPER_RECOVERY_FRAMES;
    } else {
      onMiss();
      this.state = "missed";
      this.stateTimer = MISS_STATE_FRAMES;
    }

    this.punchCooldown = this.getRhythmFrames(rhythmLevel);
    this.targetPebbleId = null;
  }

  private setAnim(anim: "Idle" | "Run"): void {
    if (!this.sprite) return;
    if (this.currentAnim === anim && this.currentDir === this.facingDir) return;

    this.currentAnim = anim;
    this.currentDir = this.facingDir;

    const textures = getTextures(this.facingDir, anim);
    if (textures.length > 0) {
      this.sprite.textures = textures;
      this.sprite.animationSpeed = 0.12;
      this.sprite.gotoAndPlay(0);
    }

    const tint = COSMETIC_TINTS[this.cosmeticId] ?? 0xffffff;
    this.sprite.tint = tint;
  }

  private updateSpritePosition(): void {
    if (!this.sprite) return;
    this.sprite.x = this.x;
    this.sprite.y = this.y;

    const BASE_SCALE = 2;
    const squishX = 1 + this.squish * 0.3;
    const squishY = 1 - this.squish * 0.3;
    this.sprite.scale.set(BASE_SCALE * squishX, BASE_SCALE * squishY);

    if (this.state === "punching") {
      this.sprite.scale.set(BASE_SCALE * 0.85, BASE_SCALE * 1.15);
    }
  }
}
