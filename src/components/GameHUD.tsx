import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { getFruitConfig } from '../config/fruits';
import { FruitBadge } from './FruitBadge';

interface GameHUDProps {
  score: number;
  highScore: number;
  nextTiers: number[];
  activeCombo: number;
  watermelonsCleared: number;
  onRestart: () => void;
}

const PREVIEW_SIZES = [24, 18, 14] as const;

export const GameHUD: React.FC<GameHUDProps> = React.memo(({
  score,
  highScore,
  nextTiers,
  activeCombo,
  watermelonsCleared,
  onRestart,
}) => {
  const safeScore = Number.isFinite(score) ? score : 0;
  const safeHighScore = Number.isFinite(highScore) ? highScore : 0;

  const upcoming = [0, 1, 2].map((idx) =>
    getFruitConfig(nextTiers[idx] ?? 0)
  );

  return (
    <View style={styles.wrapper}>
      <View style={styles.singleRow}>
        {/* Score card */}
        <View style={[styles.card, styles.scoreCard]}>
          <View style={[styles.topAccent, { backgroundColor: '#F59F00' }]} />
          <Text style={styles.label}>SCORE</Text>
          <Text
            style={styles.scoreValue}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {safeScore.toLocaleString()}
          </Text>
          {activeCombo > 1 && (
            <View style={styles.comboPill}>
              <Text style={styles.comboText}>{activeCombo}x COMBO</Text>
            </View>
          )}
        </View>

        {/* Best score card */}
        <View style={[styles.card, styles.bestCard]}>
          <View style={[styles.topAccent, { backgroundColor: '#E8590C' }]} />
          <Text style={styles.label}>BEST</Text>
          <Text
            style={styles.bestValue}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {safeHighScore.toLocaleString()}
          </Text>
          {watermelonsCleared > 0 && (
            <Text style={styles.clearSub} numberOfLines={1}>
              Melons: {watermelonsCleared}
            </Text>
          )}
        </View>

        {/* Next 3 upcoming fruits */}
        <View style={[styles.card, styles.nextCard]}>
          <View style={[styles.topAccent, { backgroundColor: '#2F9E44' }]} />
          <Text style={styles.label}>NEXT 3</Text>
          <View style={styles.nextQueueRow}>
            {upcoming.map((fruit, idx) => {
              const size = PREVIEW_SIZES[idx] ?? 14;
              const isFirst = idx === 0;
              return (
                <View
                  key={idx}
                  style={[styles.badgeSlot, isFirst && styles.firstSlot]}
                >
                  <FruitBadge
                    tier={fruit.tier}
                    size={size}
                    opacity={isFirst ? 1 : idx === 1 ? 0.88 : 0.72}
                  />
                </View>
              );
            })}
          </View>
          <Text style={styles.nextName} numberOfLines={1}>
            {upcoming[0]?.name ?? ''}
          </Text>
        </View>

        {/* Restart button in same row */}
        <Pressable
          style={({ pressed }) => [
            styles.restartBtn,
            pressed && styles.restartBtnPressed,
          ]}
          onPress={onRestart}
          accessibilityRole="button"
          accessibilityLabel="Restart game"
        >
          <Text style={styles.restartIcon}>↻</Text>
          <Text style={styles.restartText}>Restart</Text>
        </Pressable>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    paddingHorizontal: 12,
  },
  singleRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 7,
  },
  card: {
    backgroundColor: '#FFFDF8',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#E5CFA8',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#6B441B',
    shadowOpacity: 0.1,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  },
  topAccent: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3.5,
  },
  scoreCard: {
    flex: 1.05,
    paddingTop: 10,
    paddingBottom: 7,
    paddingHorizontal: 6,
  },
  bestCard: {
    flex: 0.95,
    paddingTop: 10,
    paddingBottom: 7,
    paddingHorizontal: 6,
  },
  nextCard: {
    flex: 1.25,
    minWidth: 102,
    paddingTop: 9,
    paddingBottom: 6,
    paddingHorizontal: 6,
  },
  restartBtn: {
    width: 60,
    backgroundColor: '#C89558',
    borderRadius: 16,
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderWidth: 1.5,
    borderColor: '#A97142',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1,
    elevation: 3,
    shadowColor: '#5C3A16',
    shadowOpacity: 0.16,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  },
  restartBtnPressed: {
    backgroundColor: '#B58043',
    transform: [{ scale: 0.96 }],
  },
  restartIcon: {
    fontSize: 19,
    fontWeight: '900',
    color: '#FFFDF8',
    lineHeight: 21,
  },
  restartText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FFFDF8',
    letterSpacing: 0.2,
  },
  label: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.8,
    color: '#8D7253',
  },
  scoreValue: {
    fontSize: 20,
    fontWeight: '900',
    color: '#2B2118',
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  bestValue: {
    fontSize: 18,
    fontWeight: '900',
    color: '#D9480F',
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  clearSub: {
    fontSize: 9,
    fontWeight: '800',
    color: '#2B8A3E',
    marginTop: 2,
  },
  comboPill: {
    marginTop: 3,
    backgroundColor: '#FFE066',
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 999,
  },
  comboText: {
    fontSize: 8.5,
    fontWeight: '900',
    color: '#8F3F00',
  },
  nextQueueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 5,
  },
  badgeSlot: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  firstSlot: {
    padding: 3,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: '#D4A373',
    backgroundColor: '#FDF3E1',
  },
  nextName: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#5C452D',
    marginTop: 3,
  },
});
