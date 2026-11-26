import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  Canvas,
  Circle,
  DashPathEffect,
  Group,
  Line,
  LinearGradient,
  Oval,
  Path,
  RadialGradient,
  RoundedRect,
  Skia,
  SkPath,
  vec,
} from '@shopify/react-native-skia';
import { getFruitConfig } from '../config/fruits';
import { FloatingPopup, MergeBurst, RenderFruit } from '../engine/physics';

interface FruitCanvasProps {
  width: number;
  height: number;
  dangerLineY: number;
  spawnY: number;
  fruits: RenderFruit[];
  bursts: MergeBurst[];
  popups: FloatingPopup[];
  aimX: number;
  currentTier: number;
  canDrop: boolean;
  overflowProgress: number;
  simTimeMs: number;
}

interface CachedFruitGeometry {
  clipCircle: SkPath;
  stemPath: SkPath;
  leafPath: SkPath;
  leafVeinPath: SkPath;
  calyxPath?: SkPath;
  crownPath?: SkPath;
  crownHighlightPath?: SkPath;
  detailPaths: SkPath[];
  seeds: Array<{ x: number; y: number }>;
  pores: Array<{ x: number; y: number; r: number }>;
}

const geometryCache = new Map<number, CachedFruitGeometry>();

function buildClipCircle(r: number): SkPath {
  return Skia.Path.Circle(0, 0, Math.max(1, r - 0.5));
}

function getFruitGeometry(tier: number, r: number): CachedFruitGeometry {
  const existing = geometryCache.get(tier);
  if (existing) return existing;

  const clipCircle = buildClipCircle(r);

  // Curved organic woody stem
  const stem = Skia.PathBuilder.Make();
  stem.moveTo(0, -r * 0.86);
  stem.quadTo(r * 0.08, -r * 1.14, r * 0.24, -r * 1.2);
  const stemPath = stem.build();

  // Teardrop botanical leaf
  const leaf = Skia.PathBuilder.Make();
  leaf.moveTo(r * 0.04, -r * 0.96);
  leaf.quadTo(r * 0.34, -r * 1.32, r * 0.58, -r * 1.04);
  leaf.quadTo(r * 0.32, -r * 0.86, r * 0.04, -r * 0.96);
  leaf.close();
  const leafPath = leaf.build();

  // Central leaf vein
  const vein = Skia.PathBuilder.Make();
  vein.moveTo(r * 0.08, -r * 0.98);
  vein.quadTo(r * 0.3, -r * 1.12, r * 0.5, -r * 1.04);
  const leafVeinPath = vein.build();

  const detailPaths: SkPath[] = [];
  const seeds: Array<{ x: number; y: number }> = [];
  const pores: Array<{ x: number; y: number; r: number }> = [];
  let calyxPath: SkPath | undefined;
  let crownPath: SkPath | undefined;
  let crownHighlightPath: SkPath | undefined;

  if (tier === 0) {
    // Blueberry 5-point crown calyx at top
    const calyx = Skia.PathBuilder.Make();
    const cx = 0;
    const cy = -r * 0.62;
    const outerR = r * 0.32;
    const innerR = r * 0.14;
    for (let i = 0; i < 10; i++) {
      const ang = (Math.PI * 2 * i) / 10 - Math.PI / 2;
      const rad = i % 2 === 0 ? outerR : innerR;
      const px = cx + Math.cos(ang) * rad;
      const py = cy + Math.sin(ang) * rad * 0.65;
      if (i === 0) calyx.moveTo(px, py);
      else calyx.lineTo(px, py);
    }
    calyx.close();
    calyxPath = calyx.build();
  } else if (tier === 1) {
    // Strawberry leafy star calyx + golden phyllotaxis seeds
    const calyx = Skia.PathBuilder.Make();
    calyx.moveTo(-r * 0.58, -r * 0.72);
    calyx.quadTo(-r * 0.25, -r * 0.98, 0, -r * 0.82);
    calyx.quadTo(r * 0.25, -r * 0.98, r * 0.58, -r * 0.72);
    calyx.quadTo(r * 0.24, -r * 0.64, 0, -r * 0.54);
    calyx.quadTo(-r * 0.24, -r * 0.64, -r * 0.58, -r * 0.72);
    calyx.close();
    calyxPath = calyx.build();

    const rings = [
      { dist: 0.3, count: 5, offset: 0.2 },
      { dist: 0.62, count: 9, offset: 0.5 },
    ];
    for (const ring of rings) {
      for (let i = 0; i < ring.count; i++) {
        const a = (Math.PI * 2 * i) / ring.count + ring.offset;
        const sx = Math.cos(a) * r * ring.dist;
        const sy = Math.sin(a) * r * ring.dist + r * 0.1;
        if (sx * sx + sy * sy < (r * 0.82) ** 2) {
          seeds.push({ x: sx, y: sy });
        }
      }
    }
  } else if (tier === 2) {
    // Grape curled vine tendril
    const tendril = Skia.PathBuilder.Make();
    tendril.moveTo(r * 0.12, -r * 1.02);
    tendril.cubicTo(
      r * 0.42,
      -r * 1.18,
      r * 0.48,
      -r * 0.85,
      r * 0.28,
      -r * 0.86
    );
    detailPaths.push(tendril.build());
  } else if (tier === 3) {
    // Tangerine dimpled citrus pores
    for (let i = 0; i < 24; i++) {
      const goldenAngle = i * 2.39996;
      const dist = Math.sqrt((i + 0.5) / 24) * r * 0.82;
      pores.push({
        x: Math.cos(goldenAngle) * dist,
        y: Math.sin(goldenAngle) * dist,
        r: i % 3 === 0 ? 1.5 : 1.1,
      });
    }
  } else if (tier === 4) {
    // Apple top dimple arc + subtle blush striations
    const dimple = Skia.PathBuilder.Make();
    dimple.moveTo(-r * 0.28, -r * 0.76);
    dimple.quadTo(0, -r * 0.62, r * 0.28, -r * 0.76);
    detailPaths.push(dimple.build());

    for (const offset of [-0.45, -0.15, 0.25, 0.52]) {
      const streak = Skia.PathBuilder.Make();
      streak.moveTo(r * offset * 0.6, -r * 0.78);
      streak.quadTo(r * offset * 1.1, 0, r * offset * 0.55, r * 0.84);
      detailPaths.push(streak.build());
    }
  } else if (tier === 5) {
    // Peach iconic soft vertical cleft crease
    const cleft = Skia.PathBuilder.Make();
    cleft.moveTo(0, -r * 0.88);
    cleft.quadTo(r * 0.16, -r * 0.1, -r * 0.02, r * 0.82);
    detailPaths.push(cleft.build());
  } else if (tier === 6) {
    // Pineapple spiky tropical crown + diamond scale crosshatch
    const crown = Skia.PathBuilder.Make();
    crown.moveTo(-r * 0.42, -r * 0.86);
    crown.lineTo(-r * 0.58, -r * 1.24);
    crown.lineTo(-r * 0.22, -r * 1.02);
    crown.lineTo(-r * 0.26, -r * 1.42);
    crown.lineTo(0, -r * 1.1);
    crown.lineTo(0, -r * 1.52);
    crown.lineTo(r * 0.14, -r * 1.1);
    crown.lineTo(r * 0.34, -r * 1.38);
    crown.lineTo(r * 0.24, -r * 1.0);
    crown.lineTo(r * 0.56, -r * 1.22);
    crown.lineTo(r * 0.4, -r * 0.86);
    crown.close();
    crownPath = crown.build();

    const crownHi = Skia.PathBuilder.Make();
    crownHi.moveTo(-r * 0.2, -r * 0.92);
    crownHi.lineTo(0, -r * 1.45);
    crownHi.lineTo(r * 0.18, -r * 0.92);
    crownHi.close();
    crownHighlightPath = crownHi.build();

    const step = r * 0.34;
    for (let k = -4; k <= 4; k++) {
      const d1 = Skia.PathBuilder.Make();
      d1.moveTo(-r + k * step, -r);
      d1.lineTo(r + k * step, r);
      detailPaths.push(d1.build());

      const d2 = Skia.PathBuilder.Make();
      d2.moveTo(r + k * step, -r);
      d2.lineTo(-r + k * step, r);
      detailPaths.push(d2.build());
    }

    // Pineapple scale "eye" pips
    for (let gx = -2; gx <= 2; gx++) {
      for (let gy = -2; gy <= 2; gy++) {
        const px = gx * step * 0.88 + (gy % 2 === 0 ? 0 : step * 0.44);
        const py = gy * step * 0.88;
        if (px * px + py * py < (r * 0.82) ** 2) {
          seeds.push({ x: px, y: py });
        }
      }
    }
  } else if (tier === 7) {
    // Melon organic meridian ribs + netted cantaloupe webbing
    for (const curve of [-0.62, -0.28, 0.28, 0.62]) {
      const rib = Skia.PathBuilder.Make();
      rib.moveTo(0, -r * 0.96);
      rib.quadTo(r * curve * 1.45, 0, 0, r * 0.96);
      detailPaths.push(rib.build());
    }
    for (const row of [-0.52, -0.18, 0.18, 0.52]) {
      const net = Skia.PathBuilder.Make();
      net.moveTo(-r * 0.92, r * row);
      net.quadTo(0, r * (row + 0.14), r * 0.92, r * row);
      detailPaths.push(net.build());
    }
  } else if (tier === 8) {
    // Watermelon wavy jagged dark-green tiger stripes
    const offsets = [-0.66, -0.34, 0, 0.34, 0.66];
    for (const off of offsets) {
      const stripe = Skia.PathBuilder.Make();
      const baseX = r * off;
      stripe.moveTo(baseX * 0.55, -r * 0.98);
      stripe.cubicTo(
        baseX * 1.25 - r * 0.08,
        -r * 0.42,
        baseX * 1.15 + r * 0.09,
        r * 0.35,
        baseX * 0.52,
        r * 0.98
      );
      detailPaths.push(stripe.build());
    }
  }

  const built: CachedFruitGeometry = {
    clipCircle,
    stemPath,
    leafPath,
    leafVeinPath,
    calyxPath,
    crownPath,
    crownHighlightPath,
    detailPaths,
    seeds,
    pores,
  };
  geometryCache.set(tier, built);
  return built;
}

function RealisticFruit({
  tier,
  x,
  y,
  angle,
  scale = 1,
  opacity = 1,
}: {
  tier: number;
  x: number;
  y: number;
  angle: number;
  scale?: number;
  opacity?: number;
}) {
  const fruit = getFruitConfig(tier);
  const r = fruit.radius;
  const safeX = Number.isFinite(x) ? x : 0;
  const safeY = Number.isFinite(y) ? y : 0;
  const safeAngle = Number.isFinite(angle) ? angle : 0;
  const safeScale = Number.isFinite(scale) && scale > 0 ? scale : 1;
  const geom = getFruitGeometry(fruit.tier, r);

  return (
    <Group
      transform={[
        { translateX: safeX },
        { translateY: safeY },
        { rotate: safeAngle },
        { scale: safeScale },
      ]}
      opacity={opacity}
    >
      {/* Soft contact drop shadow */}
      <Circle cx={r * 0.04} cy={r * 0.09} r={r} color="rgba(56, 36, 16, 0.14)" />

      {/* Pineapple spiky tropical crown (behind top rim) */}
      {fruit.tier === 6 && geom.crownPath && (
        <Group>
          <Path path={geom.crownPath} color={fruit.leafColor ?? '#2D8A3E'} />
          {geom.crownHighlightPath && (
            <Path path={geom.crownHighlightPath} color="#4CC95B" opacity={0.7} />
          )}
          <Path
            path={geom.crownPath}
            color={fruit.stemColor ?? '#1E612A'}
            style="stroke"
            strokeWidth={1.6}
          />
        </Group>
      )}

      {/* Main 3D shaded fruit sphere */}
      <Circle cx={0} cy={0} r={r}>
        <RadialGradient
          c={vec(-r * 0.32, -r * 0.34)}
          r={r * 1.48}
          colors={[fruit.highlightColor, fruit.color, fruit.shadowColor]}
          positions={[0, 0.56, 1]}
        />
      </Circle>

      {/* Clipped surface botanical textures */}
      <Group clip={geom.clipCircle}>
        {/* Subtle bottom-right bounce rim light for 3D realism */}
        <Circle
          cx={r * 0.16}
          cy={r * 0.24}
          r={r * 0.96}
          color={fruit.rimColor}
          style="stroke"
          strokeWidth={Math.max(2, r * 0.09)}
          opacity={0.28}
        />

        {/* Blueberry natural wax bloom + star calyx */}
        {fruit.tier === 0 && (
          <>
            <Circle
              cx={-r * 0.18}
              cy={-r * 0.12}
              r={r * 0.72}
              color="rgba(195, 215, 255, 0.22)"
            />
            {geom.calyxPath && (
              <Path path={geom.calyxPath} color="#161F52" opacity={0.85} />
            )}
          </>
        )}

        {/* Strawberry golden recessed seeds + leafy calyx */}
        {fruit.tier === 1 && (
          <>
            {geom.seeds.map((s, idx) => (
              <Group key={idx}>
                <Oval
                  x={s.x - 1.5}
                  y={s.y - 1.5}
                  width={3.2}
                  height={4.4}
                  color="rgba(95, 8, 12, 0.45)"
                />
                <Oval
                  x={s.x - 1.1}
                  y={s.y - 1.8}
                  width={2.4}
                  height={3.6}
                  color={fruit.seedColor ?? '#FFE066'}
                />
              </Group>
            ))}
            {geom.calyxPath && (
              <Path path={geom.calyxPath} color={fruit.leafColor ?? '#38A13B'} />
            )}
          </>
        )}

        {/* Grape translucent subsurface glow */}
        {fruit.tier === 2 && (
          <Circle
            cx={r * 0.18}
            cy={r * 0.26}
            r={r * 0.58}
            color="rgba(220, 145, 255, 0.22)"
          />
        )}

        {/* Tangerine citrus pores + green button */}
        {fruit.tier === 3 && (
          <>
            {geom.pores.map((p, idx) => (
              <Circle
                key={idx}
                cx={p.x}
                cy={p.y}
                r={p.r}
                color={
                  idx % 2 === 0
                    ? 'rgba(170, 52, 0, 0.24)'
                    : 'rgba(255, 224, 150, 0.22)'
                }
              />
            ))}
            <Circle cx={0} cy={-r * 0.78} r={r * 0.14} color="#2E7D32" />
            <Circle cx={0} cy={-r * 0.78} r={r * 0.07} color="#52B756" />
          </>
        )}

        {/* Apple vertical orchard blush streaks & top dimple */}
        {fruit.tier === 4 && (
          <>
            {geom.detailPaths.slice(1).map((p, idx) => (
              <Path
                key={idx}
                path={p}
                color={idx % 2 === 0 ? '#FFBA49' : '#8F0F14'}
                style="stroke"
                strokeWidth={r * 0.12}
                opacity={0.14}
              />
            ))}
            {geom.detailPaths[0] && (
              <Path
                path={geom.detailPaths[0]}
                color="rgba(95, 10, 15, 0.45)"
                style="stroke"
                strokeWidth={2.5}
                strokeCap="round"
              />
            )}
          </>
        )}

        {/* Peach warm golden blush + soft vertical cleft */}
        {fruit.tier === 5 && (
          <>
            <Circle
              cx={-r * 0.26}
              cy={r * 0.22}
              r={r * 0.65}
              color="rgba(255, 232, 165, 0.34)"
            />
            {geom.detailPaths[0] && (
              <Path
                path={geom.detailPaths[0]}
                color={fruit.stripeColor ?? '#D94854'}
                style="stroke"
                strokeWidth={3.2}
                strokeCap="round"
                opacity={0.42}
              />
            )}
          </>
        )}

        {/* Pineapple crosshatch diamond scales + brown eye pips */}
        {fruit.tier === 6 && (
          <>
            {geom.detailPaths.map((p, idx) => (
              <Path
                key={idx}
                path={p}
                color={fruit.stripeColor ?? '#B36200'}
                style="stroke"
                strokeWidth={2}
                opacity={0.38}
              />
            ))}
            {geom.seeds.map((s, idx) => (
              <Circle
                key={idx}
                cx={s.x}
                cy={s.y}
                r={2.3}
                color={fruit.seedColor ?? '#7A3E00'}
                opacity={0.55}
              />
            ))}
          </>
        )}

        {/* Melon organic ribs + subtle netted webbing */}
        {fruit.tier === 7 && (
          <>
            {geom.detailPaths.map((p, idx) => (
              <Path
                key={idx}
                path={p}
                color={idx < 4 ? '#346311' : fruit.stripeColor ?? '#E8F2C4'}
                style="stroke"
                strokeWidth={idx < 4 ? 2.6 : 1.6}
                opacity={idx < 4 ? 0.28 : 0.36}
              />
            ))}
          </>
        )}

        {/* Watermelon dark-green wavy tiger stripes */}
        {fruit.tier === 8 && (
          <>
            {geom.detailPaths.map((p, idx) => (
              <Path
                key={idx}
                path={p}
                color={fruit.stripeColor ?? '#0E3B18'}
                style="stroke"
                strokeWidth={r * 0.14}
                strokeCap="round"
                opacity={0.58}
              />
            ))}
          </>
        )}

        {/* Dual glossy specular highlights (gives wet, fresh-picked realism) */}
        <Group
          transform={[
            { translateX: -r * 0.34 },
            { translateY: -r * 0.36 },
            { rotate: -0.52 },
          ]}
        >
          <Oval
            x={-r * 0.26}
            y={-r * 0.13}
            width={r * 0.52}
            height={r * 0.26}
            color="rgba(255, 255, 255, 0.42)"
          />
          <Circle
            cx={r * 0.22}
            cy={r * 0.18}
            r={Math.max(1.5, r * 0.065)}
            color="rgba(255, 255, 255, 0.55)"
          />
        </Group>
      </Group>

      {/* Crisp subtle outer contour */}
      <Circle
        cx={0}
        cy={0}
        r={r - 0.8}
        color={fruit.strokeColor}
        style="stroke"
        strokeWidth={1.6}
        opacity={0.85}
      />

      {/* Woody stem + veined leaf for stem fruits (Grape, Apple, Peach, Melon, Watermelon) */}
      {(fruit.tier === 2 ||
        fruit.tier === 4 ||
        fruit.tier === 5 ||
        fruit.tier === 7 ||
        fruit.tier === 8) && (
        <Group>
          <Path
            path={geom.stemPath}
            color={fruit.stemColor ?? '#6E4223'}
            style="stroke"
            strokeWidth={Math.max(2.2, r * 0.075)}
            strokeCap="round"
          />
          {fruit.tier === 2 && geom.detailPaths[0] && (
            <Path
              path={geom.detailPaths[0]}
              color="#4E8B3D"
              style="stroke"
              strokeWidth={1.6}
              strokeCap="round"
            />
          )}
          {fruit.leafColor && (
            <>
              <Path path={geom.leafPath} color={fruit.leafColor} />
              <Path
                path={geom.leafVeinPath}
                color="rgba(255, 255, 255, 0.45)"
                style="stroke"
                strokeWidth={1.2}
                strokeCap="round"
              />
            </>
          )}
        </Group>
      )}
    </Group>
  );
}

export const FruitCanvas: React.FC<FruitCanvasProps> = ({
  width,
  height,
  dangerLineY,
  spawnY,
  fruits,
  bursts,
  popups,
  aimX,
  currentTier,
  canDrop,
  overflowProgress,
  simTimeMs,
}) => {
  const safeOverflow = Number.isFinite(overflowProgress)
    ? Math.max(0, Math.min(1, overflowProgress))
    : 0;
  const safeAimX = Number.isFinite(aimX) ? aimX : width / 2;
  const dangerColor =
    safeOverflow > 0
      ? `rgba(224, 49, 49, ${0.55 + safeOverflow * 0.45})`
      : 'rgba(181, 131, 90, 0.45)';

  return (
    <View style={[styles.container, { width, height }]}>
      <Canvas style={{ width, height }}>
        {/* Sunlit warm orchard crate backdrop */}
        <RoundedRect x={0} y={0} width={width} height={height} r={22}>
          <LinearGradient
            start={vec(0, 0)}
            end={vec(0, height)}
            colors={['#FFFDF8', '#FBF1DD', '#F4E3C1']}
            positions={[0, 0.65, 1]}
          />
        </RoundedRect>

        {/* Danger zone warning wash when overflowing */}
        {safeOverflow > 0 && (
          <RoundedRect
            x={4}
            y={4}
            width={width - 8}
            height={dangerLineY - 4}
            r={18}
            color={`rgba(224, 49, 49, ${0.06 + safeOverflow * 0.16})`}
          />
        )}

        {/* Subtle vertical glass reflections on left and right inner walls */}
        <RoundedRect
          x={10}
          y={16}
          width={8}
          height={height - 32}
          r={4}
          color="rgba(255, 255, 255, 0.48)"
        />
        <RoundedRect
          x={width - 16}
          y={24}
          width={5}
          height={height - 48}
          r={3}
          color="rgba(255, 255, 255, 0.34)"
        />

        {/* Warm wooden shelf floor shadow */}
        <RoundedRect
          x={6}
          y={height - 16}
          width={width - 12}
          height={12}
          r={6}
          color="rgba(139, 90, 43, 0.14)"
        />

        {/* Double-beveled wooden orchard crate frame */}
        <RoundedRect
          x={2.5}
          y={2.5}
          width={width - 5}
          height={height - 5}
          r={20}
          color="#C89558"
          style="stroke"
          strokeWidth={5}
        />
        <RoundedRect
          x={5.5}
          y={5.5}
          width={width - 11}
          height={height - 11}
          r={17}
          color="#EED8B4"
          style="stroke"
          strokeWidth={1.5}
        />

        {/* Top danger line + live overflow countdown meter */}
        <Line
          p1={vec(12, dangerLineY)}
          p2={vec(width - 12, dangerLineY)}
          color={dangerColor}
          strokeWidth={safeOverflow > 0 ? 3 : 2}
        >
          <DashPathEffect intervals={[8, 6]} />
        </Line>
        {safeOverflow > 0 && (
          <RoundedRect
            x={12}
            y={dangerLineY - 2.5}
            width={Math.max(4, (width - 24) * safeOverflow)}
            height={5}
            r={2.5}
            color="#E03131"
          />
        )}

        {/* Vertical aim guideline */}
        {canDrop && (
          <Line
            p1={vec(safeAimX, spawnY)}
            p2={vec(safeAimX, height - 8)}
            color="rgba(166, 124, 82, 0.38)"
            strokeWidth={2}
          >
            <DashPathEffect intervals={[6, 6]} />
          </Line>
        )}

        {/* Aiming preview fruit */}
        {canDrop && (
          <RealisticFruit
            tier={currentTier}
            x={safeAimX}
            y={spawnY}
            angle={0}
            opacity={0.96}
          />
        )}

        {/* Active physics fruits */}
        {(fruits ?? []).map((fruit) => (
          <RealisticFruit
            key={fruit.id}
            tier={fruit.tier}
            x={fruit.x}
            y={fruit.y}
            angle={fruit.angle}
            scale={fruit.scale}
          />
        ))}

        {/* Juicy merge shockwaves and splash droplets */}
        {(bursts ?? []).map((burst) => {
          const duration = burst.isWatermelonClear ? 550 : 340;
          const t = Math.max(
            0,
            Math.min(1, (simTimeMs - burst.createdAt) / duration)
          );
          const expandR = Math.max(
            1,
            burst.radius * (0.85 + t * (burst.isWatermelonClear ? 1.9 : 0.95))
          );
          const alpha = Math.max(0, 1 - t);
          const particleCount = burst.isWatermelonClear ? 14 : 8;

          return (
            <Group key={burst.id} opacity={alpha}>
              <Circle
                cx={burst.x}
                cy={burst.y}
                r={expandR}
                color={burst.color}
                style="stroke"
                strokeWidth={burst.isWatermelonClear ? 6 : 3}
              />
              <Circle
                cx={burst.x}
                cy={burst.y}
                r={expandR * 0.72}
                color="rgba(255, 255, 255, 0.75)"
                style="stroke"
                strokeWidth={1.5}
              />
              {Array.from({ length: particleCount }).map((_, idx) => {
                const a = (Math.PI * 2 * idx) / particleCount;
                const dist =
                  burst.radius *
                  (0.38 + t * (burst.isWatermelonClear ? 2.0 : 1.15));
                const px = burst.x + Math.cos(a) * dist;
                const py = burst.y + Math.sin(a) * dist;
                const pr =
                  (burst.isWatermelonClear ? 6.5 : 4.2) * (1 - t * 0.55);
                return (
                  <Circle
                    key={idx}
                    cx={px}
                    cy={py}
                    r={Math.max(0.8, pr)}
                    color={idx % 3 === 0 ? '#FFF3BF' : burst.color}
                  />
                );
              })}
            </Group>
          );
        })}
      </Canvas>

      {/* Floating score & combo popups */}
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        {(popups ?? []).map((popup) => {
          const t = Math.max(
            0,
            Math.min(1, (simTimeMs - popup.createdAt) / 750)
          );
          return (
            <Text
              key={popup.id}
              style={[
                styles.popupText,
                popup.isLarge && styles.popupLarge,
                {
                  left: Math.max(12, Math.min(width - 110, popup.x - 45)),
                  top: Math.max(8, popup.y - 18 - t * 42),
                  color: popup.color,
                  opacity: Math.max(0, 1 - t),
                },
              ]}
            >
              {popup.text}
            </Text>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    borderRadius: 22,
    overflow: 'hidden',
    elevation: 6,
    shadowColor: '#5C3A16',
    shadowOpacity: 0.16,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },
  popupText: {
    position: 'absolute',
    fontSize: 16,
    fontWeight: '900',
    textShadowColor: 'rgba(255, 252, 242, 0.95)',
    textShadowRadius: 5,
    textShadowOffset: { width: 0, height: 1 },
  },
  popupLarge: {
    fontSize: 20,
  },
});
