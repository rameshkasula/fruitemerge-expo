import Matter from 'matter-js';
import {
  clampFruitTier,
  COMBO_WINDOW_MS,
  Difficulty,
  DifficultyConfig,
  getComboMultiplier,
  getDifficultyConfig,
  getFruitConfig,
  isValidFruitTier,
  OVERFLOW_GRACE_MS,
  WATERMELON_CLEAR_BONUS,
  WATERMELON_TIER,
} from '../config/fruits';

export interface FruitBody extends Matter.Body {
  fruitTier?: number;
  createdAt?: number;
  mergedAt?: number;
}

export interface RenderFruit {
  id: number;
  tier: number;
  x: number;
  y: number;
  angle: number;
  radius: number;
  scale: number;
}

export interface MergeBurst {
  id: number;
  x: number;
  y: number;
  color: string;
  radius: number;
  createdAt: number;
  isWatermelonClear: boolean;
}

export interface FloatingPopup {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
  createdAt: number;
  isLarge: boolean;
}

export interface FrameSnapshot {
  fruits: RenderFruit[];
  bursts: MergeBurst[];
  popups: FloatingPopup[];
  overflowProgress: number;
  activeCombo: number;
  simTimeMs: number;
}

export const EMPTY_FRAME_SNAPSHOT: FrameSnapshot = {
  fruits: [],
  bursts: [],
  popups: [],
  overflowProgress: 0,
  activeCombo: 0,
  simTimeMs: 0,
};

export interface MergeCallbacks {
  onMerge: (info: {
    tier: number;
    pointsEarned: number;
    comboCount: number;
    x: number;
    y: number;
    isWatermelonClear: boolean;
  }) => void;
  onGameOver: () => void;
}

export const WALL_THICKNESS = 24;
const FIXED_STEP_MS = 1000 / 60;
const MAX_FRAME_DELTA_MS = 50;
const MAX_SUBSTEPS = 4;

interface PendingMerge {
  bodyA: FruitBody;
  bodyB: FruitBody;
}

export class FruitPhysicsWorld {
  engine: Matter.Engine;
  world: Matter.World;
  width: number;
  height: number;
  dangerLineY: number;
  difficultyConfig: DifficultyConfig;

  private callbacks: MergeCallbacks;
  private mergingBodyIds = new Set<number>();
  private pendingMerges: PendingMerge[] = [];
  private simTimeMs = 0;
  private accumulatorMs = 0;
  private lastMergeTime = -COMBO_WINDOW_MS - 1;
  private comboCount = 0;
  private overflowStartTime: number | null = null;
  private gameOverTriggered = false;
  private destroyed = false;
  private nextEffectId = 1;

  bursts: MergeBurst[] = [];
  popups: FloatingPopup[] = [];

  private readonly handleCollisionEvent = (
    event: Matter.IEventCollision<Matter.Engine>
  ) => {
    if (this.gameOverTriggered || this.destroyed) return;

    const pairs = event?.pairs;
    if (!pairs || pairs.length === 0) return;

    for (const pair of pairs) {
      const bodyA = pair.bodyA as FruitBody | undefined;
      const bodyB = pair.bodyB as FruitBody | undefined;
      if (!bodyA || !bodyB || bodyA.id === bodyB.id) continue;

      if (
        !isValidFruitTier(bodyA.fruitTier) ||
        !isValidFruitTier(bodyB.fruitTier)
      ) {
        continue;
      }
      if (bodyA.fruitTier !== bodyB.fruitTier) {
        continue;
      }
      if (
        this.mergingBodyIds.has(bodyA.id) ||
        this.mergingBodyIds.has(bodyB.id)
      ) {
        continue;
      }

      this.mergingBodyIds.add(bodyA.id);
      this.mergingBodyIds.add(bodyB.id);
      this.pendingMerges.push({ bodyA, bodyB });
    }
  };

  constructor(
    width: number,
    height: number,
    dangerLineY: number,
    callbacks: MergeCallbacks,
    difficulty: Difficulty = 'medium'
  ) {
    this.width = Number.isFinite(width) && width > 0 ? width : 360;
    this.height = Number.isFinite(height) && height > 0 ? height : 500;
    this.dangerLineY = Number.isFinite(dangerLineY) ? dangerLineY : 96;
    this.callbacks = callbacks;
    this.difficultyConfig = getDifficultyConfig(difficulty);

    this.engine = Matter.Engine.create({
      gravity: { x: 0, y: this.difficultyConfig.gravityY, scale: 0.001 },
      positionIterations: 8,
      velocityIterations: 6,
    });
    this.world = this.engine.world;

    this.createWalls();
    this.bindCollisions();
  }

  private createWalls() {
    const wallOptions: Matter.IChamferableBodyDefinition = {
      isStatic: true,
      friction: 0.45,
      restitution: 0.1,
      label: 'wall',
    };

    const floor = Matter.Bodies.rectangle(
      this.width / 2,
      this.height + WALL_THICKNESS / 2 - 4,
      this.width + WALL_THICKNESS * 2,
      WALL_THICKNESS,
      wallOptions
    );

    const leftWall = Matter.Bodies.rectangle(
      -WALL_THICKNESS / 2 + 4,
      this.height / 2,
      WALL_THICKNESS,
      this.height * 2,
      wallOptions
    );

    const rightWall = Matter.Bodies.rectangle(
      this.width + WALL_THICKNESS / 2 - 4,
      this.height / 2,
      WALL_THICKNESS,
      this.height * 2,
      wallOptions
    );

    Matter.Composite.add(this.world, [floor, leftWall, rightWall]);
  }

  private bindCollisions() {
    Matter.Events.on(this.engine, 'collisionStart', this.handleCollisionEvent);
    Matter.Events.on(this.engine, 'collisionActive', this.handleCollisionEvent);
  }

  private clampPosition(x: number, y: number, radius: number) {
    const padX = radius + 6;
    const safeX =
      padX * 2 >= this.width
        ? this.width / 2
        : Math.max(
            padX,
            Math.min(this.width - padX, Number.isFinite(x) ? x : this.width / 2)
          );

    const minY = radius + 4;
    const maxY = Math.max(minY, this.height - radius - 6);
    const safeY = Math.max(
      minY,
      Math.min(maxY, Number.isFinite(y) ? y : minY)
    );

    return { x: safeX, y: safeY };
  }

  private processPendingMerges() {
    if (this.pendingMerges.length === 0) return;

    const batch = this.pendingMerges;
    this.pendingMerges = [];

    for (const { bodyA, bodyB } of batch) {
      if (this.gameOverTriggered || this.destroyed) {
        this.mergingBodyIds.delete(bodyA.id);
        this.mergingBodyIds.delete(bodyB.id);
        continue;
      }

      const tier = bodyA.fruitTier;
      if (!isValidFruitTier(tier)) {
        this.mergingBodyIds.delete(bodyA.id);
        this.mergingBodyIds.delete(bodyB.id);
        continue;
      }

      const midX = (bodyA.position.x + bodyB.position.x) / 2;
      const midY = (bodyA.position.y + bodyB.position.y) / 2;
      const avgVx = ((bodyA.velocity?.x ?? 0) + (bodyB.velocity?.x ?? 0)) * 0.25;
      const avgVy =
        Math.min(0, ((bodyA.velocity?.y ?? 0) + (bodyB.velocity?.y ?? 0)) * 0.25) -
        0.6;

      Matter.Composite.remove(this.world, bodyA);
      Matter.Composite.remove(this.world, bodyB);
      this.mergingBodyIds.delete(bodyA.id);
      this.mergingBodyIds.delete(bodyB.id);

      const now = this.simTimeMs;
      if (now - this.lastMergeTime <= COMBO_WINDOW_MS) {
        this.comboCount += 1;
      } else {
        this.comboCount = 1;
      }
      this.lastMergeTime = now;

      const multiplier =
        getComboMultiplier(this.comboCount) *
        this.difficultyConfig.scoreMultiplier;

      if (tier >= WATERMELON_TIER) {
        // Two watermelons touch -> disappear + massive score bonus!
        const safePos = this.clampPosition(midX, midY, 24);
        const pointsEarned = Math.round(WATERMELON_CLEAR_BONUS * multiplier);
        this.addBurst(safePos.x, safePos.y, '#FFD43B', 110, true);
        this.addPopup(
          safePos.x,
          safePos.y,
          `+${pointsEarned} CLEAR!`,
          '#D9480F',
          true
        );
        this.callbacks.onMerge({
          tier: WATERMELON_TIER,
          pointsEarned,
          comboCount: this.comboCount,
          x: safePos.x,
          y: safePos.y,
          isWatermelonClear: true,
        });
      } else {
        const nextTier = tier + 1;
        const nextFruit = getFruitConfig(nextTier);
        const safePos = this.clampPosition(midX, midY, nextFruit.radius);

        const mergedBody = this.spawnFruit(nextTier, safePos.x, safePos.y);
        if (mergedBody) {
          mergedBody.mergedAt = this.simTimeMs;
          if (Number.isFinite(avgVx) && Number.isFinite(avgVy)) {
            Matter.Body.setVelocity(mergedBody, { x: avgVx, y: avgVy });
          }
        }

        const pointsEarned = Math.round(nextFruit.points * multiplier);
        this.addBurst(
          safePos.x,
          safePos.y,
          nextFruit.color,
          nextFruit.radius,
          false
        );

        const label =
          this.comboCount > 1
            ? `+${pointsEarned} (${this.comboCount}x)`
            : `+${pointsEarned}`;
        this.addPopup(
          safePos.x,
          safePos.y,
          label,
          nextFruit.strokeColor,
          this.comboCount > 1
        );

        this.callbacks.onMerge({
          tier: nextTier,
          pointsEarned,
          comboCount: this.comboCount,
          x: safePos.x,
          y: safePos.y,
          isWatermelonClear: false,
        });
      }
    }
  }

  spawnFruit(tier: number, x: number, y: number): FruitBody | null {
    if (this.destroyed || this.gameOverTriggered) return null;

    const safeTier = clampFruitTier(tier);
    const config = getFruitConfig(safeTier);
    const safePos = this.clampPosition(x, y, config.radius);

    const restitution = Math.min(
      0.5,
      config.restitution * this.difficultyConfig.restitutionScale
    );
    const body = Matter.Bodies.circle(safePos.x, safePos.y, config.radius, {
      restitution,
      friction: 0.35,
      frictionAir: 0.008,
      density: config.density,
      label: `fruit_${safeTier}`,
    }) as FruitBody;

    body.fruitTier = safeTier;
    body.createdAt = this.simTimeMs;
    Matter.Composite.add(this.world, body);
    return body;
  }

  private addBurst(
    x: number,
    y: number,
    color: string,
    radius: number,
    isWatermelonClear: boolean
  ) {
    this.bursts.push({
      id: this.nextEffectId++,
      x,
      y,
      color,
      radius,
      createdAt: this.simTimeMs,
      isWatermelonClear,
    });
  }

  private addPopup(
    x: number,
    y: number,
    text: string,
    color: string,
    isLarge: boolean
  ) {
    this.popups.push({
      id: this.nextEffectId++,
      x,
      y,
      text,
      color,
      createdAt: this.simTimeMs,
      isLarge,
    });
  }

  step(deltaMs: number): FrameSnapshot {
    if (this.destroyed) {
      return EMPTY_FRAME_SNAPSHOT;
    }

    const safeDelta =
      Number.isFinite(deltaMs) && deltaMs > 0
        ? Math.min(deltaMs, MAX_FRAME_DELTA_MS)
        : 0;

    if (!this.gameOverTriggered) {
      this.accumulatorMs += safeDelta;
      let substeps = 0;

      while (this.accumulatorMs >= FIXED_STEP_MS && substeps < MAX_SUBSTEPS) {
        this.simTimeMs += FIXED_STEP_MS;
        Matter.Engine.update(this.engine, FIXED_STEP_MS);
        this.processPendingMerges();
        this.accumulatorMs -= FIXED_STEP_MS;
        substeps += 1;
      }

      if (this.accumulatorMs >= FIXED_STEP_MS * MAX_SUBSTEPS) {
        this.accumulatorMs = 0;
      }
    } else {
      // Allow remaining visual bursts/popups to finish animating after game over
      this.simTimeMs += safeDelta;
    }

    const now = this.simTimeMs;
    this.bursts = this.bursts.filter(
      (b) => now - b.createdAt < (b.isWatermelonClear ? 550 : 340)
    );
    this.popups = this.popups.filter((p) => now - p.createdAt < 750);

    const fruits: RenderFruit[] = [];
    let isOverflowing = false;

    const bodies = Matter.Composite.allBodies(this.world) as FruitBody[];
    for (const body of bodies) {
      if (!isValidFruitTier(body.fruitTier)) continue;
      if (
        !Number.isFinite(body.position?.x) ||
        !Number.isFinite(body.position?.y)
      ) {
        continue;
      }

      const config = getFruitConfig(body.fruitTier);

      // Elastic pop-in scale (0.62 -> 1.14 -> 1.0 over 180ms) for newly merged fruits
      let scale = 1;
      if (typeof body.mergedAt === 'number' && Number.isFinite(body.mergedAt)) {
        const elapsed = now - body.mergedAt;
        if (elapsed >= 0 && elapsed < 180) {
          const p = elapsed / 180;
          if (p < 0.55) {
            const k = p / 0.55;
            scale = 0.62 + 0.52 * k;
          } else {
            const k = (p - 0.55) / 0.45;
            scale = 1.14 - 0.14 * k;
          }
        }
      }

      fruits.push({
        id: body.id,
        tier: body.fruitTier,
        x: body.position.x,
        y: body.position.y,
        angle: Number.isFinite(body.angle) ? body.angle : 0,
        radius: config.radius,
        scale,
      });

      const createdAt =
        typeof body.createdAt === 'number' && Number.isFinite(body.createdAt)
          ? body.createdAt
          : now;
      const age = now - createdAt;

      if (
        age > OVERFLOW_GRACE_MS &&
        body.position.y - config.radius < this.dangerLineY
      ) {
        isOverflowing = true;
      }
    }

    let overflowProgress = 0;
    if (!this.gameOverTriggered) {
      if (isOverflowing) {
        if (this.overflowStartTime === null) {
          this.overflowStartTime = now;
        }
        overflowProgress = Math.max(
          0,
          Math.min(
            1,
            (now - this.overflowStartTime) /
              this.difficultyConfig.overflowLimitMs
          )
        );
        if (overflowProgress >= 1) {
          this.gameOverTriggered = true;
          this.callbacks.onGameOver();
        }
      } else {
        this.overflowStartTime = null;
      }
    } else {
      overflowProgress = 1;
    }

    const activeCombo =
      !this.gameOverTriggered && now - this.lastMergeTime <= COMBO_WINDOW_MS
        ? this.comboCount
        : 0;

    return {
      fruits,
      bursts: [...this.bursts],
      popups: [...this.popups],
      overflowProgress,
      activeCombo,
      simTimeMs: this.simTimeMs,
    };
  }

  /**
   * Power-up: Applies a controlled shake impulse to all fruits to unstick jams.
   */
  shakeCrate(): boolean {
    if (this.destroyed || this.gameOverTriggered) return false;
    const bodies = Matter.Composite.allBodies(this.world) as FruitBody[];
    let affected = 0;

    for (const body of bodies) {
      if (!isValidFruitTier(body.fruitTier) || body.isStatic) continue;
      const dir = Math.random() < 0.5 ? -1 : 1;
      const vx = dir * (2.6 + Math.random() * 2.4);
      const vy = -(3.4 + Math.random() * 2.2);
      Matter.Body.setVelocity(body, { x: vx, y: vy });
      affected += 1;
    }

    return affected > 0;
  }

  /**
   * Power-up: Removes up to `maxCount` of the smallest tier fruits on the board.
   */
  clearSmallestFruits(maxCount: number = 3): number {
    if (this.destroyed || this.gameOverTriggered) return 0;
    const bodies = (Matter.Composite.allBodies(this.world) as FruitBody[]).filter(
      (b) => isValidFruitTier(b.fruitTier) && !b.isStatic
    );
    if (bodies.length === 0) return 0;

    let minTier = Infinity;
    for (const b of bodies) {
      if (b.fruitTier! < minTier) minTier = b.fruitTier!;
    }

    const targets = bodies
      .filter((b) => b.fruitTier === minTier)
      .slice(0, Math.max(1, maxCount));

    for (const body of targets) {
      const cfg = getFruitConfig(body.fruitTier!);
      this.addBurst(body.position.x, body.position.y, cfg.color, cfg.radius, false);
      this.addPopup(body.position.x, body.position.y, 'POP!', cfg.strokeColor, false);
      Matter.Composite.remove(this.world, body);
      this.mergingBodyIds.delete(body.id);
    }

    return targets.length;
  }

  reset(): FrameSnapshot {
    if (this.destroyed) {
      return EMPTY_FRAME_SNAPSHOT;
    }
    Matter.Composite.clear(this.world, false);
    this.mergingBodyIds.clear();
    this.pendingMerges = [];
    this.bursts = [];
    this.popups = [];
    this.simTimeMs = 0;
    this.accumulatorMs = 0;
    this.lastMergeTime = -COMBO_WINDOW_MS - 1;
    this.comboCount = 0;
    this.overflowStartTime = null;
    this.gameOverTriggered = false;
    this.createWalls();
    return EMPTY_FRAME_SNAPSHOT;
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    Matter.Events.off(this.engine, 'collisionStart', this.handleCollisionEvent);
    Matter.Events.off(
      this.engine,
      'collisionActive',
      this.handleCollisionEvent
    );
    this.pendingMerges = [];
    this.mergingBodyIds.clear();
    this.bursts = [];
    this.popups = [];
    Matter.Composite.clear(this.world, false);
    Matter.Engine.clear(this.engine);
  }
}
