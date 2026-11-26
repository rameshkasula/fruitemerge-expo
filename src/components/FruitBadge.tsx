import React from 'react';
import { StyleSheet, View } from 'react-native';
import { getFruitConfig } from '../config/fruits';

interface FruitBadgeProps {
  tier: number;
  size: number;
  opacity?: number;
}

/**
 * Lightweight, realistic mini-fruit badge for HUD "NEXT 3" and Start Screen.
 * Uses layered highlights, shading, stems/leaves, seeds, and stripes without
 * spawning extra Skia canvases inside UI rows.
 */
export const FruitBadge: React.FC<FruitBadgeProps> = ({
  tier,
  size,
  opacity = 1,
}) => {
  const fruit = getFruitConfig(tier);
  const safeSize = Math.max(12, size);
  const leafW = Math.max(5, safeSize * 0.36);
  const leafH = Math.max(3, safeSize * 0.22);

  return (
    <View
      style={[
        styles.root,
        {
          width: safeSize,
          height: safeSize,
          opacity,
        },
      ]}
    >
      {/* Top stem / crown */}
      {tier === 6 ? (
        // Pineapple mini spiky crown
        <View style={[styles.pineappleCrown, { top: -safeSize * 0.22 }]}>
          <View
            style={[
              styles.crownBlade,
              {
                width: safeSize * 0.18,
                height: safeSize * 0.34,
                backgroundColor: fruit.leafColor ?? '#2D8A3E',
                transform: [{ rotate: '-24deg' }],
              },
            ]}
          />
          <View
            style={[
              styles.crownBlade,
              {
                width: safeSize * 0.2,
                height: safeSize * 0.4,
                backgroundColor: '#3BB24E',
              },
            ]}
          />
          <View
            style={[
              styles.crownBlade,
              {
                width: safeSize * 0.18,
                height: safeSize * 0.34,
                backgroundColor: fruit.leafColor ?? '#2D8A3E',
                transform: [{ rotate: '24deg' }],
              },
            ]}
          />
        </View>
      ) : (
        fruit.leafColor && (
          <View
            style={[
              styles.leaf,
              {
                width: leafW,
                height: leafH,
                borderRadius: leafH,
                backgroundColor: fruit.leafColor,
                top: -leafH * 0.45,
                right: safeSize * 0.18,
              },
            ]}
          />
        )
      )}

      {/* Main shaded sphere */}
      <View
        style={[
          styles.sphere,
          {
            width: safeSize,
            height: safeSize,
            borderRadius: safeSize / 2,
            backgroundColor: fruit.color,
            borderColor: fruit.strokeColor,
          },
        ]}
      >
        {/* Bottom-right core shadow crescent */}
        <View
          style={[
            styles.innerShadow,
            {
              width: safeSize,
              height: safeSize,
              borderRadius: safeSize / 2,
              backgroundColor: fruit.shadowColor,
              top: safeSize * 0.22,
              left: safeSize * 0.18,
            },
          ]}
        />

        {/* Upper-left sunlit glow */}
        <View
          style={[
            styles.warmGlow,
            {
              width: safeSize * 0.72,
              height: safeSize * 0.72,
              borderRadius: safeSize * 0.36,
              backgroundColor: fruit.highlightColor,
              top: -safeSize * 0.08,
              left: -safeSize * 0.08,
            },
          ]}
        />

        {/* Watermelon stripes */}
        {tier === 8 && (
          <View style={styles.stripeWrap}>
            <View
              style={[
                styles.stripe,
                { backgroundColor: fruit.stripeColor ?? '#0E3B18' },
              ]}
            />
            <View
              style={[
                styles.stripe,
                { backgroundColor: fruit.stripeColor ?? '#0E3B18' },
              ]}
            />
            <View
              style={[
                styles.stripe,
                { backgroundColor: fruit.stripeColor ?? '#0E3B18' },
              ]}
            />
          </View>
        )}

        {/* Strawberry golden seeds */}
        {tier === 1 && (
          <>
            <View
              style={[
                styles.seed,
                {
                  top: safeSize * 0.36,
                  left: safeSize * 0.28,
                  backgroundColor: fruit.seedColor ?? '#FFE066',
                },
              ]}
            />
            <View
              style={[
                styles.seed,
                {
                  top: safeSize * 0.56,
                  left: safeSize * 0.54,
                  backgroundColor: fruit.seedColor ?? '#FFE066',
                },
              ]}
            />
            <View
              style={[
                styles.seed,
                {
                  top: safeSize * 0.44,
                  left: safeSize * 0.66,
                  backgroundColor: fruit.seedColor ?? '#FFE066',
                },
              ]}
            />
          </>
        )}

        {/* Crisp specular droplet highlight */}
        <View
          style={[
            styles.specular,
            {
              width: safeSize * 0.32,
              height: safeSize * 0.18,
              borderRadius: safeSize * 0.16,
              top: safeSize * 0.14,
              left: safeSize * 0.18,
            },
          ]}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sphere: {
    overflow: 'hidden',
    borderWidth: 1.4,
    position: 'relative',
  },
  innerShadow: {
    position: 'absolute',
    opacity: 0.42,
  },
  warmGlow: {
    position: 'absolute',
    opacity: 0.6,
  },
  specular: {
    position: 'absolute',
    backgroundColor: 'rgba(255, 255, 255, 0.72)',
    transform: [{ rotate: '-28deg' }],
  },
  leaf: {
    position: 'absolute',
    zIndex: 2,
    transform: [{ rotate: '-22deg' }],
  },
  pineappleCrown: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'flex-end',
    zIndex: 2,
    gap: 1,
  },
  crownBlade: {
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
  },
  stripeWrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    opacity: 0.55,
  },
  stripe: {
    width: 2.2,
    height: '100%',
  },
  seed: {
    position: 'absolute',
    width: 2,
    height: 2.6,
    borderRadius: 1,
    opacity: 0.9,
  },
});
