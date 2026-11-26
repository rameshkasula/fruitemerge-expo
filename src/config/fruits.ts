export interface FruitConfig {
  tier: number;
  name: string;
  radius: number;
  color: string;
  highlightColor: string;
  shadowColor: string;
  rimColor: string;
  strokeColor: string;
  leafColor?: string;
  stemColor?: string;
  stripeColor?: string;
  seedColor?: string;
  points: number;
  density: number;
  restitution: number;
}

export const FRUITS: FruitConfig[] = [
  {
    tier: 0,
    name: 'Blueberry',
    radius: 16,
    color: '#3248A8',
    highlightColor: '#7D97F8',
    shadowColor: '#1B255E',
    rimColor: '#A5B8FF',
    strokeColor: '#1D2966',
    leafColor: '#3B5284',
    points: 2,
    density: 0.0012,
    restitution: 0.25,
  },
  {
    tier: 1,
    name: 'Strawberry',
    radius: 22,
    color: '#E02424',
    highlightColor: '#FF756B',
    shadowColor: '#8B0F1A',
    rimColor: '#FF9E94',
    strokeColor: '#8A121B',
    leafColor: '#38A13B',
    stemColor: '#2B7A2E',
    seedColor: '#FFE066',
    points: 4,
    density: 0.0013,
    restitution: 0.24,
  },
  {
    tier: 2,
    name: 'Grape',
    radius: 28,
    color: '#7928A1',
    highlightColor: '#C574EE',
    shadowColor: '#431161',
    rimColor: '#E5B2FF',
    strokeColor: '#4A156B',
    leafColor: '#40A847',
    stemColor: '#6D4C2F',
    points: 8,
    density: 0.0014,
    restitution: 0.22,
  },
  {
    tier: 3,
    name: 'Tangerine',
    radius: 35,
    color: '#F56E0F',
    highlightColor: '#FFB347',
    shadowColor: '#B53B04',
    rimColor: '#FFD180',
    strokeColor: '#AD3B05',
    leafColor: '#3B9E41',
    stemColor: '#2E7D32',
    seedColor: '#C94A06',
    points: 16,
    density: 0.0015,
    restitution: 0.2,
  },
  {
    tier: 4,
    name: 'Apple',
    radius: 43,
    color: '#D62828',
    highlightColor: '#FF6B5B',
    shadowColor: '#7A0E16',
    rimColor: '#FFA69E',
    strokeColor: '#7F1218',
    leafColor: '#37A344',
    stemColor: '#6E4223',
    stripeColor: '#F77F00',
    points: 32,
    density: 0.0016,
    restitution: 0.18,
  },
  {
    tier: 5,
    name: 'Peach',
    radius: 52,
    color: '#F98574',
    highlightColor: '#FFE0A3',
    shadowColor: '#C94452',
    rimColor: '#FFF1CC',
    strokeColor: '#B83D4A',
    leafColor: '#43A047',
    stemColor: '#795548',
    stripeColor: '#D94854',
    points: 64,
    density: 0.0017,
    restitution: 0.16,
  },
  {
    tier: 6,
    name: 'Pineapple',
    radius: 62,
    color: '#F0A202',
    highlightColor: '#FFE577',
    shadowColor: '#A85D00',
    rimColor: '#FFF0A8',
    strokeColor: '#9C5500',
    leafColor: '#2D8A3E',
    stemColor: '#1E612A',
    stripeColor: '#B36200',
    seedColor: '#7A3E00',
    points: 128,
    density: 0.0018,
    restitution: 0.15,
  },
  {
    tier: 7,
    name: 'Melon',
    radius: 73,
    color: '#74B82E',
    highlightColor: '#C8ED80',
    shadowColor: '#3F7314',
    rimColor: '#E3F7B5',
    strokeColor: '#3C6E14',
    leafColor: '#4C9A2A',
    stemColor: '#7A5B32',
    stripeColor: '#E8F2C4',
    points: 256,
    density: 0.0019,
    restitution: 0.14,
  },
  {
    tier: 8,
    name: 'Watermelon',
    radius: 85,
    color: '#2B8A3E',
    highlightColor: '#6AD465',
    shadowColor: '#114A1F',
    rimColor: '#9CE892',
    strokeColor: '#13471E',
    stemColor: '#1B5E20',
    stripeColor: '#0E3B18',
    points: 512,
    density: 0.002,
    restitution: 0.12,
  },
];

export const MAX_SPAWN_TIER = 4; // Default Medium: Blueberry (0) through Apple (4)
export const WATERMELON_TIER = FRUITS.length - 1;
export const WATERMELON_CLEAR_BONUS = 1000;
export const UPCOMING_QUEUE_SIZE = 3;

export const DROP_COOLDOWN_MS = 450;
export const COMBO_WINDOW_MS = 1200;
export const OVERFLOW_GRACE_MS = 1500; // Freshly dropped fruit ignored for 1.5s
export const OVERFLOW_LIMIT_MS = 2000; // Settled fruit above line for 2s triggers Game Over

export type Difficulty = 'easy' | 'medium' | 'hard';

export interface DifficultyConfig {
  id: Difficulty;
  label: string;
  subtitle: string;
  gravityY: number;
  overflowLimitMs: number;
  dropCooldownMs: number;
  restitutionScale: number;
  scoreMultiplier: number;
  maxSpawnTier: number;
  spawnWeights: number[];
  accentColor: string;
}

export const DIFFICULTY_LIST: Difficulty[] = ['easy', 'medium', 'hard'];

export const DIFFICULTIES: Record<Difficulty, DifficultyConfig> = {
  easy: {
    id: 'easy',
    label: 'Easy',
    subtitle: 'Gentle gravity · Smaller fruits · Relaxed timer',
    gravityY: 1.45,
    overflowLimitMs: 2800,
    dropCooldownMs: 380,
    restitutionScale: 0.85,
    scoreMultiplier: 1.0,
    maxSpawnTier: 3, // Blueberry -> Tangerine
    spawnWeights: [0.34, 0.30, 0.22, 0.14],
    accentColor: '#2B8A3E',
  },
  medium: {
    id: 'medium',
    label: 'Medium',
    subtitle: 'Classic balance · Standard physics & speed',
    gravityY: 1.85,
    overflowLimitMs: 2000,
    dropCooldownMs: 450,
    restitutionScale: 1.0,
    scoreMultiplier: 1.0,
    maxSpawnTier: 4, // Blueberry -> Apple
    spawnWeights: [0.28, 0.26, 0.22, 0.15, 0.09],
    accentColor: '#E67700',
  },
  hard: {
    id: 'hard',
    label: 'Hard',
    subtitle: 'Fast & bouncy · Bigger drops · 1.5x Score',
    gravityY: 2.3,
    overflowLimitMs: 1300,
    dropCooldownMs: 500,
    restitutionScale: 1.25,
    scoreMultiplier: 1.5,
    maxSpawnTier: 5, // Blueberry -> Peach
    spawnWeights: [0.18, 0.20, 0.22, 0.18, 0.14, 0.08],
    accentColor: '#C92A2A',
  },
};

export function isValidDifficulty(value: unknown): value is Difficulty {
  return value === 'easy' || value === 'medium' || value === 'hard';
}

export function getDifficultyConfig(difficulty: Difficulty): DifficultyConfig {
  return DIFFICULTIES[difficulty] ?? DIFFICULTIES.medium;
}

export function isValidFruitTier(tier: unknown): tier is number {
  return (
    typeof tier === 'number' &&
    Number.isInteger(tier) &&
    tier >= 0 &&
    tier < FRUITS.length
  );
}

export function clampFruitTier(tier: number): number {
  if (!Number.isFinite(tier)) return 0;
  return Math.max(0, Math.min(FRUITS.length - 1, Math.floor(tier)));
}

export function getFruitConfig(tier: number): FruitConfig {
  return FRUITS[clampFruitTier(tier)];
}

export function pickRandomSpawnTier(difficulty: Difficulty = 'medium'): number {
  const { spawnWeights, maxSpawnTier } = getDifficultyConfig(difficulty);
  const r = Math.random();
  let acc = 0;
  for (let i = 0; i <= maxSpawnTier; i++) {
    acc += spawnWeights[i] ?? 0;
    if (r <= acc) return i;
  }
  return 0;
}

export function createUpcomingQueue(
  difficulty: Difficulty = 'medium',
  count: number = UPCOMING_QUEUE_SIZE
): number[] {
  const safeCount = Math.max(1, Math.floor(count));
  return Array.from({ length: safeCount }, () =>
    pickRandomSpawnTier(difficulty)
  );
}

export function getComboMultiplier(comboCount: number): number {
  if (!Number.isFinite(comboCount) || comboCount <= 1) return 1;
  return Math.min(4, 1 + (comboCount - 1) * 0.5);
}
