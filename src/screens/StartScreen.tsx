import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  DIFFICULTIES,
  DIFFICULTY_LIST,
  Difficulty,
  FRUITS,
  getDifficultyConfig,
} from '../config/fruits';
import { FruitBadge } from '../components/FruitBadge';

interface StartScreenProps {
  difficulty: Difficulty;
  muted: boolean;
  highScores: Record<Difficulty, number>;
  onSelectDifficulty: (difficulty: Difficulty) => void;
  onToggleMute: () => void;
  onStartGame: () => void;
}

export const StartScreen: React.FC<StartScreenProps> = ({
  difficulty,
  muted,
  highScores,
  onSelectDifficulty,
  onToggleMute,
  onStartGame,
}) => {
  const activeConfig = getDifficultyConfig(difficulty);
  const overallBest = Math.max(
    Number.isFinite(highScores?.easy) ? highScores.easy : 0,
    Number.isFinite(highScores?.medium) ? highScores.medium : 0,
    Number.isFinite(highScores?.hard) ? highScores.hard : 0
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          {/* Hero Orchard Banner */}
          <View style={styles.heroCard}>
            <View style={styles.kickerPill}>
              <Text style={styles.kickerText}>ORCHARD EDITION</Text>
            </View>
            <Text style={styles.title}>Fruit Merge</Text>
            <Text style={styles.subtitle}>
              Stack, merge &amp; evolve up to Watermelon for +1,000 Clear!
            </Text>

            {/* Realistic mini-fruit progression parade */}
            <View style={styles.fruitParade}>
              {FRUITS.slice(0, 7).map((fruit, idx) => (
                <View key={fruit.tier} style={styles.paradeItem}>
                  <FruitBadge tier={fruit.tier} size={18 + idx * 2.5} />
                </View>
              ))}
              <View style={styles.paradeItem}>
                <FruitBadge tier={8} size={34} />
              </View>
            </View>
          </View>

          {/* Always-visible Local Top Scores across Easy / Medium / Hard */}
          <View style={styles.scoreboardCard}>
            <View style={styles.scoreboardHeader}>
              <Text style={styles.scoreboardTitle}>TOP SCORES</Text>
              <Text style={styles.overallBestText}>
                Overall Best: {overallBest.toLocaleString()}
              </Text>
            </View>
            <View style={styles.scoreTilesRow}>
              {DIFFICULTY_LIST.map((modeId) => {
                const cfg = DIFFICULTIES[modeId];
                const rawScore = highScores?.[modeId] ?? 0;
                const safeScore = Number.isFinite(rawScore) ? rawScore : 0;
                const isSelected = modeId === difficulty;
                return (
                  <Pressable
                    key={modeId}
                    onPress={() => onSelectDifficulty(modeId)}
                    style={[
                      styles.scoreTile,
                      isSelected && {
                        borderColor: cfg.accentColor,
                        backgroundColor: '#FFFFFF',
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.scoreTileLabel,
                        { color: cfg.accentColor },
                      ]}
                    >
                      {cfg.label.toUpperCase()}
                    </Text>
                    <Text
                      style={styles.scoreTileValue}
                      numberOfLines={1}
                      adjustsFontSizeToFit
                    >
                      {safeScore.toLocaleString()}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Difficulty Selector */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>CHOOSE DIFFICULTY</Text>
            <View style={styles.modeList}>
              {DIFFICULTY_LIST.map((modeId) => {
                const cfg = DIFFICULTIES[modeId];
                const isSelected = modeId === difficulty;
                return (
                  <Pressable
                    key={modeId}
                    onPress={() => onSelectDifficulty(modeId)}
                    style={({ pressed }) => [
                      styles.modeCard,
                      isSelected && {
                        borderColor: cfg.accentColor,
                        backgroundColor: '#FFFFFF',
                        shadowColor: cfg.accentColor,
                        shadowOpacity: 0.14,
                      },
                      pressed && styles.pressedScale,
                    ]}
                  >
                    <View
                      style={[
                        styles.modeStripe,
                        {
                          backgroundColor: isSelected
                            ? cfg.accentColor
                            : '#E5CFA8',
                        },
                      ]}
                    />
                    <View style={styles.modeBody}>
                      <View style={styles.modeHeader}>
                        <View style={styles.modeTitleRow}>
                          <View
                            style={[
                              styles.radioOuter,
                              isSelected && { borderColor: cfg.accentColor },
                            ]}
                          >
                            {isSelected && (
                              <View
                                style={[
                                  styles.radioInner,
                                  { backgroundColor: cfg.accentColor },
                                ]}
                              />
                            )}
                          </View>
                          <Text
                            style={[
                              styles.modeLabel,
                              isSelected && { color: cfg.accentColor },
                            ]}
                          >
                            {cfg.label}
                          </Text>
                        </View>
                        {cfg.scoreMultiplier > 1 && (
                          <View
                            style={[
                              styles.multiplierBadge,
                              { backgroundColor: `${cfg.accentColor}1A` },
                            ]}
                          >
                            <Text
                              style={[
                                styles.multiplierText,
                                { color: cfg.accentColor },
                              ]}
                            >
                              {cfg.scoreMultiplier}x PTS
                            </Text>
                          </View>
                        )}
                      </View>
                      <Text style={styles.modeSubtitle}>{cfg.subtitle}</Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Sound Setting (Start Page only) */}
          <View style={styles.soundRow}>
            <View>
              <Text style={styles.soundTitle}>Sound &amp; Haptics</Text>
              <Text style={styles.soundHint}>
                {muted
                  ? 'Muted during gameplay'
                  : 'Merge pops & feedback enabled'}
              </Text>
            </View>
            <Pressable
              onPress={onToggleMute}
              style={({ pressed }) => [
                styles.soundToggle,
                muted ? styles.soundOff : styles.soundOn,
                pressed && styles.pressedScale,
              ]}
            >
              <View
                style={[
                  styles.soundDot,
                  { backgroundColor: muted ? '#A97142' : '#2B8A3E' },
                ]}
              />
              <Text
                style={[
                  styles.soundToggleText,
                  muted ? styles.soundOffText : styles.soundOnText,
                ]}
              >
                {muted ? 'OFF' : 'ON'}
              </Text>
            </Pressable>
          </View>

          {/* Primary Play CTA */}
          <Pressable
            style={({ pressed }) => [
              styles.playBtn,
              { backgroundColor: activeConfig.accentColor },
              pressed && styles.playBtnPressed,
            ]}
            onPress={onStartGame}
          >
            <Text style={styles.playBtnText}>
              Play {activeConfig.label} Mode
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FDF3E1',
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
  },
  content: {
    width: '100%',
    maxWidth: 404,
    paddingHorizontal: 18,
    gap: 14,
  },
  heroCard: {
    backgroundColor: '#FFFDF8',
    borderRadius: 24,
    paddingVertical: 18,
    paddingHorizontal: 16,
    borderWidth: 2,
    borderColor: '#DFC398',
    alignItems: 'center',
    gap: 8,
    elevation: 4,
    shadowColor: '#6B441B',
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  kickerPill: {
    backgroundColor: '#F8E6C6',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
  },
  kickerText: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.1,
    color: '#8B5A2B',
  },
  title: {
    fontSize: 34,
    fontWeight: '900',
    color: '#2B2118',
    letterSpacing: -0.6,
  },
  subtitle: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#7E654A',
    textAlign: 'center',
    lineHeight: 17,
  },
  fruitParade: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: 6,
    marginTop: 6,
    paddingTop: 6,
  },
  paradeItem: {
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  scoreboardCard: {
    backgroundColor: '#FFFDF8',
    borderRadius: 18,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderWidth: 1.5,
    borderColor: '#E5CFA8',
    gap: 8,
    elevation: 2,
    shadowColor: '#6B441B',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  scoreboardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
  scoreboardTitle: {
    fontSize: 10.5,
    fontWeight: '900',
    letterSpacing: 0.9,
    color: '#8D7253',
  },
  overallBestText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#D9480F',
    fontVariant: ['tabular-nums'],
  },
  scoreTilesRow: {
    flexDirection: 'row',
    gap: 8,
  },
  scoreTile: {
    flex: 1,
    backgroundColor: '#FDF3E1',
    borderRadius: 13,
    paddingVertical: 9,
    paddingHorizontal: 6,
    borderWidth: 1.5,
    borderColor: '#E8D5B5',
    alignItems: 'center',
  },
  scoreTileLabel: {
    fontSize: 9.5,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  scoreTileValue: {
    fontSize: 19,
    fontWeight: '900',
    color: '#2B2118',
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  section: {
    gap: 8,
  },
  sectionTitle: {
    fontSize: 10.5,
    fontWeight: '900',
    letterSpacing: 0.9,
    color: '#8D7253',
    paddingLeft: 4,
  },
  modeList: {
    gap: 9,
  },
  modeCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFBF2',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#E8D5B5',
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#6B441B',
    shadowOpacity: 0.06,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  },
  modeStripe: {
    width: 6,
  },
  modeBody: {
    flex: 1,
    paddingVertical: 11,
    paddingHorizontal: 12,
    gap: 3,
  },
  modeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modeTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  radioOuter: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: '#C2B096',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInner: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  modeLabel: {
    fontSize: 16,
    fontWeight: '900',
    color: '#2B2118',
  },
  modeSubtitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#735F49',
    paddingLeft: 27,
  },
  multiplierBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 999,
  },
  multiplierText: {
    fontSize: 10.5,
    fontWeight: '900',
  },
  soundRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFDF8',
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderWidth: 1.5,
    borderColor: '#E5CFA8',
  },
  soundTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#2B2118',
  },
  soundHint: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#8D7253',
    marginTop: 1,
  },
  soundToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1.5,
  },
  soundDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  soundOn: {
    backgroundColor: '#EBFBEE',
    borderColor: '#69DB7C',
  },
  soundOff: {
    backgroundColor: '#F8EFE0',
    borderColor: '#DFC398',
  },
  soundToggleText: {
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  soundOnText: {
    color: '#2B8A3E',
  },
  soundOffText: {
    color: '#7A542E',
  },
  playBtn: {
    width: '100%',
    paddingVertical: 16,
    borderRadius: 18,
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#2B2118',
    shadowOpacity: 0.22,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  playBtnPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.98 }],
  },
  pressedScale: {
    transform: [{ scale: 0.985 }],
  },
  playBtnText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
});
