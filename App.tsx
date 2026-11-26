import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Difficulty } from './src/config/fruits';
import { StartScreen } from './src/screens/StartScreen';
import { GameScreen } from './src/screens/GameScreen';
import {
  loadAllHighScores,
  loadDifficulty,
  loadMuted,
  saveDifficulty,
  saveMuted,
} from './src/utils/storage';

const INITIAL_HIGH_SCORES: Record<Difficulty, number> = {
  easy: 0,
  medium: 0,
  hard: 0,
};

export default function App() {
  const [screen, setScreen] = useState<'start' | 'game'>('start');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [muted, setMuted] = useState(false);
  const [highScores, setHighScores] =
    useState<Record<Difficulty, number>>(INITIAL_HIGH_SCORES);

  // Hydrate saved difficulty, sound preference, and all per-mode top scores on launch
  useEffect(() => {
    let cancelled = false;
    Promise.all([loadDifficulty(), loadMuted(), loadAllHighScores()]).then(
      ([savedDiff, savedMuted, savedScores]) => {
        if (cancelled) return;
        setDifficulty(savedDiff);
        setMuted(savedMuted);
        setHighScores(savedScores);
      }
    );
    return () => {
      cancelled = true;
    };
  }, []);

  // Refresh all top scores whenever returning to the start page
  useEffect(() => {
    if (screen !== 'start') return;
    let cancelled = false;
    loadAllHighScores().then((savedScores) => {
      if (!cancelled) {
        setHighScores(savedScores);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [screen]);

  const handleSelectDifficulty = useCallback((next: Difficulty) => {
    setDifficulty(next);
    saveDifficulty(next);
  }, []);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      saveMuted(next);
      return next;
    });
  }, []);

  const handleHighScoreChange = useCallback(
    (newBest: number) => {
      if (!Number.isFinite(newBest)) return;
      setHighScores((prev) => ({
        ...prev,
        [difficulty]: Math.max(prev[difficulty] ?? 0, newBest),
      }));
    },
    [difficulty]
  );

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        {screen === 'start' ? (
          <StartScreen
            difficulty={difficulty}
            muted={muted}
            highScores={highScores}
            onSelectDifficulty={handleSelectDifficulty}
            onToggleMute={handleToggleMute}
            onStartGame={() => setScreen('game')}
          />
        ) : (
          <GameScreen
            difficulty={difficulty}
            muted={muted}
            onBackToStart={() => setScreen('start')}
            onHighScoreChange={handleHighScoreChange}
          />
        )}
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FDF3E1',
  },
});
