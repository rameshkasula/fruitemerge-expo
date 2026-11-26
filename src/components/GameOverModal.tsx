import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { getFruitConfig } from '../config/fruits';
import { FruitBadge } from './FruitBadge';

interface GameOverModalProps {
  visible: boolean;
  score: number;
  highScore: number;
  isNewBest: boolean;
  watermelonsCleared: number;
  maxTierReached: number;
  maxCombo: number;
  difficultyLabel: string;
  onPlayAgain: () => void;
  onBackToStart: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  visible,
  score,
  highScore,
  isNewBest,
  watermelonsCleared,
  maxTierReached,
  maxCombo,
  difficultyLabel,
  onPlayAgain,
  onBackToStart,
}) => {
  const safeScore = Number.isFinite(score) ? score : 0;
  const safeHighScore = Number.isFinite(highScore) ? highScore : 0;
  const bestFruit = getFruitConfig(maxTierReached);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onPlayAgain}
    >
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Text style={styles.title}>Box Overflowed!</Text>
          <Text style={styles.modeTag}>{difficultyLabel} Mode</Text>
          {isNewBest && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>NEW HIGH SCORE</Text>
            </View>
          )}

          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>FINAL SCORE</Text>
              <Text style={styles.statValue}>{safeScore.toLocaleString()}</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>BEST SCORE</Text>
              <Text style={[styles.statValue, { color: '#D9480F' }]}>
                {safeHighScore.toLocaleString()}
              </Text>
            </View>
          </View>

          <View style={styles.highlightsRow}>
            <View style={styles.highlightChip}>
              <FruitBadge tier={bestFruit.tier} size={20} />
              <Text style={styles.highlightText}>
                Top: {bestFruit.name}
              </Text>
            </View>
            <View style={styles.highlightChip}>
              <Text style={styles.highlightText}>
                Max Combo: {Math.max(1, maxCombo)}x
              </Text>
            </View>
          </View>

          <Text style={styles.clearsText}>
            Watermelon Clears: {watermelonsCleared}
          </Text>

          <Pressable style={styles.playBtn} onPress={onPlayAgain}>
            <Text style={styles.playBtnText}>Play Again</Text>
          </Pressable>

          <Pressable style={styles.menuBtn} onPress={onBackToStart}>
            <Text style={styles.menuBtnText}>Change Mode / Sound</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(43, 33, 24, 0.58)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 344,
    backgroundColor: '#FFFDF8',
    borderRadius: 26,
    padding: 24,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#DFC398',
    elevation: 8,
    shadowColor: '#2B2118',
    shadowOpacity: 0.25,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
  },
  title: {
    fontSize: 25,
    fontWeight: '900',
    color: '#2B2118',
  },
  modeTag: {
    marginTop: 4,
    fontSize: 12,
    fontWeight: '800',
    color: '#8D7253',
    letterSpacing: 0.4,
  },
  badge: {
    marginTop: 10,
    backgroundColor: '#FFE066',
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeText: {
    fontSize: 11.5,
    fontWeight: '900',
    color: '#8F3F00',
    letterSpacing: 0.7,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    marginTop: 18,
  },
  statBox: {
    flex: 1,
    backgroundColor: '#FDF3E1',
    borderRadius: 16,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#E5CFA8',
  },
  statLabel: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#8D7253',
    letterSpacing: 0.6,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '900',
    color: '#2B2118',
    marginTop: 4,
    fontVariant: ['tabular-nums'],
  },
  clearsText: {
    marginTop: 10,
    fontSize: 13.5,
    fontWeight: '800',
    color: '#2B8A3E',
  },
  highlightsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
    width: '100%',
    justifyContent: 'center',
  },
  highlightChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFF8EC',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#E5CFA8',
  },
  highlightText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#5C452D',
  },
  playBtn: {
    marginTop: 18,
    width: '100%',
    backgroundColor: '#2B8A3E',
    paddingVertical: 15,
    borderRadius: 16,
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#1B5E20',
    shadowOpacity: 0.22,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  playBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  menuBtn: {
    marginTop: 10,
    width: '100%',
    backgroundColor: '#F8EFE0',
    paddingVertical: 12,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#DFC398',
  },
  menuBtnText: {
    color: '#6E4C28',
    fontSize: 14,
    fontWeight: '800',
  },
});
