import { Container, Text, TextStyle } from "pixi.js";
import type { FloatingTextData } from "../types";
import { FLOATING_TEXT_SPEED, FLOATING_TEXT_LIFE } from "../config/balance";

const baseStyle = new TextStyle({
  fontFamily: "system-ui, sans-serif",
  fontSize: 16,
  fontWeight: "bold",
  dropShadow: {
    alpha: 0.4,
    angle: Math.PI / 2,
    distance: 1,
  },
});

export class FloatingTextSystem {
  private texts: FloatingTextData[] = [];
  private nextId = 0;
  private textObjects: Map<number, Text> = new Map();
  private container: Container;

  constructor(container: Container) {
    this.container = container;
  }

  spawn(x: number, y: number, text: string, color: number): void {
    const id = this.nextId++;
    this.texts.push({
      id,
      x,
      y,
      text,
      color,
      alpha: 1,
      vy: FLOATING_TEXT_SPEED,
      life: FLOATING_TEXT_LIFE,
      maxLife: FLOATING_TEXT_LIFE,
    });
  }

  update(): void {
    for (let i = this.texts.length - 1; i >= 0; i--) {
      const ft = this.texts[i];
      ft.y += ft.vy;
      ft.life--;
      ft.alpha = Math.max(0, ft.life / ft.maxLife);

      if (ft.life <= 0) {
        const obj = this.textObjects.get(ft.id);
        if (obj) {
          this.container.removeChild(obj);
          obj.destroy();
          this.textObjects.delete(ft.id);
        }
        this.texts.splice(i, 1);
      }
    }
  }

  syncDisplay(): void {
    const activeIds = new Set(this.texts.map((t) => t.id));

    for (const [id, obj] of this.textObjects) {
      if (!activeIds.has(id)) {
        this.container.removeChild(obj);
        obj.destroy();
        this.textObjects.delete(id);
      }
    }

    for (const ft of this.texts) {
      let obj = this.textObjects.get(ft.id);
      if (!obj) {
        const style = baseStyle.clone();
        style.fill = ft.color;
        obj = new Text({ text: ft.text, style });
        obj.anchor.set(0.5);
        this.container.addChild(obj);
        this.textObjects.set(ft.id, obj);
      }
      obj.x = ft.x;
      obj.y = ft.y;
      obj.alpha = ft.alpha;
    }
  }

  clear(): void {
    for (const obj of this.textObjects.values()) {
      this.container.removeChild(obj);
      obj.destroy();
    }
    this.textObjects.clear();
    this.texts.length = 0;
  }
}
