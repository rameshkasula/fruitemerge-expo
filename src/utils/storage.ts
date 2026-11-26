import AsyncStorage from '@react-native-async-storage/async-storage';
import { ENV } from '../config/env';
import { Difficulty, isValidDifficulty } from '../config/fruits';

const PREFIX = ENV.storagePrefix;
const LEGACY_HIGH_SCORE_KEY = `${PREFIX}_high_score_v1`;
const HIGH_SCORE_PREFIX = `${PREFIX}_high_score_v2_`;
const DIFFICULTY_KEY = `${PREFIX}_difficulty_v1`;
const MUTED_KEY = `${PREFIX}_muted_v1`;

function getHighScoreKey(difficulty: Difficulty): string {
  return `${HIGH_SCORE_PREFIX}${difficulty}`;
}

export async function loadHighScore(
  difficulty: Difficulty = 'medium'
): Promise<number> {
  try {
    const raw = await AsyncStorage.getItem(getHighScoreKey(difficulty));
    if (raw) {
      const parsed = parseInt(raw, 10);
      return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
    }
    if (difficulty === 'medium') {
      const legacy = await AsyncStorage.getItem(LEGACY_HIGH_SCORE_KEY);
      if (legacy) {
        const parsed = parseInt(legacy, 10);
        return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
      }
    }
    return 0;
  } catch {
    return 0;
  }
}

export async function loadAllHighScores(): Promise<Record<Difficulty, number>> {
  const [easy, medium, hard] = await Promise.all([
    loadHighScore('easy'),
    loadHighScore('medium'),
    loadHighScore('hard'),
  ]);
  return { easy, medium, hard };
}

export async function saveHighScore(
  score: number,
  difficulty: Difficulty = 'medium'
): Promise<void> {
  try {
    const safeScore = Number.isFinite(score)
      ? Math.max(0, Math.floor(score))
      : 0;
    await AsyncStorage.setItem(getHighScoreKey(difficulty), String(safeScore));
  } catch {
    // Ignore storage errors silently in gameplay
  }
}

export async function loadDifficulty(): Promise<Difficulty> {
  try {
    const raw = await AsyncStorage.getItem(DIFFICULTY_KEY);
    return isValidDifficulty(raw) ? raw : 'medium';
  } catch {
    return 'medium';
  }
}

export async function saveDifficulty(difficulty: Difficulty): Promise<void> {
  try {
    await AsyncStorage.setItem(DIFFICULTY_KEY, difficulty);
  } catch {
    // Ignore storage errors
  }
}

export async function loadMuted(): Promise<boolean> {
  try {
    const raw = await AsyncStorage.getItem(MUTED_KEY);
    return raw === 'true';
  } catch {
    return false;
  }
}

export async function saveMuted(muted: boolean): Promise<void> {
  try {
    await AsyncStorage.setItem(MUTED_KEY, muted ? 'true' : 'false');
  } catch {
    // Ignore storage errors
  }
}
