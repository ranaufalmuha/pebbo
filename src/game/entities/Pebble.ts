import { Graphics } from "pixi.js";
import type { PebbleData } from "../types";
import {
  PEBBLE_RADIUS,
  PEBBLE_COLOR,
  PEBBLE_HIGHLIGHT,
  PEBBLE_SHADOW,
  PEBBLE_BASE_VALUE,
  PEBBLE_FRICTION,
  PEBBLE_SPEED_CAP,
} from "../config/balance";
import { applyFriction, applyWallBounce } from "../systems/physics";
import { ARENA_SIDES, WALL_RESTITUTION } from "../config/balance";

let nextId = 1;

export class Pebble {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  value: number;
  alive: boolean;
  private squish: number;

  constructor(x: number, y: number) {
    this.id = nextId++;
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.radius = PEBBLE_RADIUS;
    this.value = PEBBLE_BASE_VALUE;
    this.alive = true;
    this.squish = 0;
  }

  get data(): PebbleData {
    return {
      id: this.id,
      x: this.x,
      y: this.y,
      vx: this.vx,
      vy: this.vy,
      radius: this.radius,
      value: this.value,
      alive: this.alive,
    };
  }

  update(arenaCX: number, arenaCY: number, arenaRadius: number): void {
    if (!this.alive) return;

    [this.vx, this.vy] = applyFriction(this.vx, this.vy, PEBBLE_FRICTION);

    const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
    if (speed < 0.05) {
      this.vx = 0;
      this.vy = 0;
    }

    if (speed > PEBBLE_SPEED_CAP) {
      const scale = PEBBLE_SPEED_CAP / speed;
      this.vx *= scale;
      this.vy *= scale;
    }

    this.x += this.vx;
    this.y += this.vy;

    [this.x, this.y, this.vx, this.vy] = applyWallBounce(
      this.x,
      this.y,
      this.vx,
      this.vy,
      this.radius,
      arenaCX,
      arenaCY,
      arenaRadius,
      ARENA_SIDES,
      WALL_RESTITUTION,
    );

    this.squish *= 0.92;
  }

  punch(ix: number, iy: number, arenaCX: number, arenaCY: number, arenaRadius: number): void {
    this.vx += ix;
    this.vy += iy;
    this.squish = 0.3;

    this.x += ix * 0.35;
    this.y += iy * 0.35;
    [this.x, this.y, this.vx, this.vy] = applyWallBounce(
      this.x,
      this.y,
      this.vx,
      this.vy,
      this.radius,
      arenaCX,
      arenaCY,
      arenaRadius,
      ARENA_SIDES,
      WALL_RESTITUTION,
    );
  }

  draw(gfx: Graphics): void {
    if (!this.alive) return;

    const sx = this.radius * (1 + this.squish);
    const sy = this.radius * (1 - this.squish * 0.6);

    gfx.ellipse(this.x, this.y, sx, sy);
    gfx.fill({ color: PEBBLE_SHADOW });

    gfx.ellipse(this.x, this.y - 2, sx * 0.9, sy * 0.9);
    gfx.fill({ color: PEBBLE_COLOR });

    gfx.ellipse(this.x - sx * 0.25, this.y - sy * 0.35, sx * 0.3, sy * 0.25);
    gfx.fill({ color: PEBBLE_HIGHLIGHT, alpha: 0.5 });
  }
}
