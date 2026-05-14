export function applyFriction(vx: number, vy: number, friction: number): [number, number] {
  return [vx * friction, vy * friction];
}

export function applyWallBounce(
  x: number,
  y: number,
  vx: number,
  vy: number,
  radius: number,
  arenaCX: number,
  arenaCY: number,
  arenaRadius: number,
  sides: number,
  restitution: number,
): [number, number, number, number] {
  let nx = x;
  let ny = y;
  let nvx = vx;
  let nvy = vy;

  const angleStep = (Math.PI * 2) / sides;

  for (let i = 0; i < sides; i++) {
    const angle1 = i * angleStep;
    const angle2 = ((i + 1) % sides) * angleStep;

    const x1 = arenaCX + Math.cos(angle1) * arenaRadius;
    const y1 = arenaCY + Math.sin(angle1) * arenaRadius;
    const x2 = arenaCX + Math.cos(angle2) * arenaRadius;
    const y2 = arenaCY + Math.sin(angle2) * arenaRadius;

    const wallDx = x2 - x1;
    const wallDy = y2 - y1;
    const wallLen = Math.sqrt(wallDx * wallDx + wallDy * wallDy);

    const normalX = -wallDy / wallLen;
    const normalY = wallDx / wallLen;

    const toCenterX = arenaCX - x1;
    const toCenterY = arenaCY - y1;
    if (normalX * toCenterX + normalY * toCenterY < 0) {
      continue;
    }

    const toPointX = nx - x1;
    const toPointY = ny - y1;
    const distToWall = toPointX * normalX + toPointY * normalY;

    if (distToWall < radius) {
      const overlap = radius - distToWall;
      nx += normalX * overlap;
      ny += normalY * overlap;

      const dot = nvx * normalX + nvy * normalY;
      if (dot < 0) {
        nvx -= (1 + restitution) * dot * normalX;
        nvy -= (1 + restitution) * dot * normalY;
      }
    }
  }

  return [nx, ny, nvx, nvy];
}

export function applyPunchImpulse(
  pebX: number,
  pebY: number,
  helperX: number,
  helperY: number,
  strength: number,
): [number, number] {
  const dx = pebX - helperX;
  const dy = pebY - helperY;
  const dist = Math.sqrt(dx * dx + dy * dy);

  if (dist < 0.001) return [strength, 0];

  const nx = dx / dist;
  const ny = dy / dist;
  return [nx * strength, ny * strength];
}

export function applyBumpPush(
  objX: number,
  objY: number,
  pusherX: number,
  pusherY: number,
  pushRadius: number,
  bumpStrength: number,
): [number, number] {
  const dx = objX - pusherX;
  const dy = objY - pusherY;
  const dist = Math.sqrt(dx * dx + dy * dy);

  if (dist < pushRadius && dist > 0.01) {
    const overlap = pushRadius - dist;
    const nx = dx / dist;
    const ny = dy / dist;
    return [nx * overlap * bumpStrength, ny * overlap * bumpStrength];
  }

  return [0, 0];
}

export function distance(a: { x: number; y: number }, b: { x: number; y: number }): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
}

export function clampToArena(
  x: number,
  y: number,
  radius: number,
  arenaCX: number,
  arenaCY: number,
  arenaRadius: number,
  sides: number,
): [number, number] {
  let nx = x;
  let ny = y;

  const angleStep = (Math.PI * 2) / sides;

  for (let i = 0; i < sides; i++) {
    const angle1 = i * angleStep;
    const angle2 = ((i + 1) % sides) * angleStep;

    const x1 = arenaCX + Math.cos(angle1) * arenaRadius;
    const y1 = arenaCY + Math.sin(angle1) * arenaRadius;
    const x2 = arenaCX + Math.cos(angle2) * arenaRadius;
    const y2 = arenaCY + Math.sin(angle2) * arenaRadius;

    const wallDx = x2 - x1;
    const wallDy = y2 - y1;
    const wallLen = Math.sqrt(wallDx * wallDx + wallDy * wallDy);

    const normalX = -wallDy / wallLen;
    const normalY = wallDx / wallLen;

    const toCenterX = arenaCX - x1;
    const toCenterY = arenaCY - y1;
    if (normalX * toCenterX + normalY * toCenterY < 0) {
      continue;
    }

    const toPointX = nx - x1;
    const toPointY = ny - y1;
    const distToWall = toPointX * normalX + toPointY * normalY;

    if (distToWall < radius) {
      const overlap = radius - distToWall;
      nx += normalX * overlap;
      ny += normalY * overlap;
    }
  }

  return [nx, ny];
}

export function reflectImpulseFromWalls(
  px: number,
  py: number,
  radius: number,
  ix: number,
  iy: number,
  arenaCX: number,
  arenaCY: number,
  arenaRadius: number,
): [number, number] {
  const wallMargin = radius + 8;
  const distFromCenter = Math.sqrt((px - arenaCX) ** 2 + (py - arenaCY) ** 2);
  const atWall = distFromCenter >= arenaRadius - wallMargin;

  if (atWall) {
    const dx = arenaCX - px;
    const dy = arenaCY - py;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist > 0.01) {
      const strength = Math.sqrt(ix * ix + iy * iy);
      const boosted = Math.max(strength, 12);
      return [(dx / dist) * boosted, (dy / dist) * boosted];
    }
  }

  let rx = ix;
  let ry = iy;

  const minImpulse = 8;
  const mag = Math.sqrt(rx * rx + ry * ry);
  if (mag < minImpulse && mag > 0.01) {
    const scale = minImpulse / mag;
    rx *= scale;
    ry *= scale;
  }

  return [rx, ry];
}
