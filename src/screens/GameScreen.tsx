import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  AppState,
  AppStateStatus,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import {
  createUpcomingQueue,
  Difficulty,
  getDifficultyConfig,
  getFruitConfig,
  pickRandomSpawnTier,
  UPCOMING_QUEUE_SIZE,
} from '../config/fruits';
import {
  EMPTY_FRAME_SNAPSHOT,
  FrameSnapshot,
  FruitPhysicsWorld,
} from '../engine/physics';
import { EvolutionBar } from '../components/EvolutionBar';
import { FruitCanvas } from '../components/FruitCanvas';
import { GameHUD } from '../components/GameHUD';
import { GameOverModal } from '../components/GameOverModal';
import { loadHighScore, saveHighScore } from '../utils/storage';
import { useGameSounds } from '../utils/sound';

const SPAWN_Y = 46;
const DANGER_LINE_Y = 96;
const MIN_BOARD_WIDTH = 240;
const MAX_BOARD_WIDTH = 400;
const MIN_BOARD_HEIGHT = 400;
const MAX_BOARD_HEIGHT = 560;

const INITIAL_SWAPS = 3;
const INITIAL_SHAKES = 2;
const INITIAL_POPS = 1;

interface GameScreenProps {
  difficulty: Difficulty;
  muted: boolean;
  onBackToStart: () => void;
  onHighScoreChange?: (newBest: number) => void;
}

export const GameScreen: React.FC<GameScreenProps> = ({
  difficulty,
  muted,
  onBackToStart,
  onHighScoreChange,
}) => {
  const difficultyConfig = getDifficultyConfig(difficulty);
  const { width: screenW, height: screenH } = useWindowDimensions();
  const safeScreenW = Number.isFinite(screenW) && screenW > 0 ? screenW : 360;
  const safeScreenH = Number.isFinite(screenH) && screenH > 0 ? screenH : 740;

  const boardWidth = Math.max(
    MIN_BOARD_WIDTH,
    Math.min(MAX_BOARD_WIDTH, Math.floor(safeScreenW - 28))
  );
  const boardHeight = Math.max(
    MIN_BOARD_HEIGHT,
    Math.min(MAX_BOARD_HEIGHT, Math.floor(safeScreenH - 255))
  );

  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [isNewBest, setIsNewBest] = useState(false);
  const [watermelonsCleared, setWatermelonsCleared] = useState(0);
  const [maxTierReached, setMaxTierReached] = useState(0);
  const [maxCombo, setMaxCombo] = useState(1);

  const [swapsLeft, setSwapsLeft] = useState(INITIAL_SWAPS);
  const [shakesLeft, setShakesLeft] = useState(INITIAL_SHAKES);
  const [popsLeft, setPopsLeft] = useState(INITIAL_POPS);

  const [currentTier, setCurrentTier] = useState(() =>
    pickRandomSpawnTier(difficulty)
  );
  const [upcomingTiers, setUpcomingTiers] = useState<number[]>(() =>
    createUpcomingQueue(difficulty, UPCOMING_QUEUE_SIZE)
  );
  const [aimX, setAimX] = useState(() => boardWidth / 2);
  const [canDrop, setCanDrop] = useState(true);
  const [gameOver, setGameOver] = useState(false);
  const [frame, setFrame] = useState<FrameSnapshot>(EMPTY_FRAME_SNAPSHOT);

  const scoreRef = useRef(0);
  const highScoreRef = useRef(0);
  const canDropRef = useRef(true);
  const gameOverRef = useRef(false);
  const aimXRef = useRef(boardWidth / 2);
  const currentTierRef = useRef(currentTier);
  const upcomingTiersRef = useRef<number[]>(upcomingTiers);
  const cooldownTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const worldRef = useRef<FruitPhysicsWorld | null>(null);

  const sounds = useGameSounds(muted);
  const soundsRef = useRef(sounds);
  soundsRef.current = sounds;

  const onHighScoreChangeRef = useRef(onHighScoreChange);
  onHighScoreChangeRef.current = onHighScoreChange;

  const clearCooldownTimer = useCallback(() => {
    if (cooldownTimerRef.current !== null) {
      clearTimeout(cooldownTimerRef.current);
      cooldownTimerRef.current = null;
    }
  }, []);

  const clampAim = useCallback(
    (rawX: number, tier: number) => {
      const { radius } = getFruitConfig(tier);
      const padding = radius + 8;
      if (padding * 2 >= boardWidth) {
        return boardWidth / 2;
      }
      const fallbackX = Number.isFinite(aimXRef.current)
        ? aimXRef.current
        : boardWidth / 2;
      const safeX = Number.isFinite(rawX) ? rawX : fallbackX;
      return Math.max(padding, Math.min(boardWidth - padding, safeX));
    },
    [boardWidth]
  );

  // Load persisted high score for this difficulty without overwriting a newer live score
  useEffect(() => {
    let cancelled = false;
    highScoreRef.current = 0;
    setHighScore(0);

    loadHighScore(difficulty).then((saved) => {
      if (cancelled) return;
      const safeSaved = Number.isFinite(saved) && saved > 0 ? saved : 0;
      if (safeSaved > highScoreRef.current) {
        highScoreRef.current = safeSaved;
        setHighScore(safeSaved);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [difficulty]);

  // Re-clamp aimX whenever boardWidth changes
  useEffect(() => {
    const clamped = clampAim(aimXRef.current, currentTierRef.current);
    aimXRef.current = clamped;
    setAimX(clamped);
  }, [clampAim]);

  // Initialize physics world + rAF game loop + AppState pause handling
  useEffect(() => {
    clearCooldownTimer();
    scoreRef.current = 0;
    gameOverRef.current = false;
    canDropRef.current = true;
    setScore(0);
    setIsNewBest(false);
    setWatermelonsCleared(0);
    setMaxTierReached(0);
    setMaxCombo(1);
    setSwapsLeft(INITIAL_SWAPS);
    setShakesLeft(INITIAL_SHAKES);
    setPopsLeft(INITIAL_POPS);
    setGameOver(false);
    setCanDrop(true);
    setFrame(EMPTY_FRAME_SNAPSHOT);

    const first = pickRandomSpawnTier(difficulty);
    const queue = createUpcomingQueue(difficulty, UPCOMING_QUEUE_SIZE);
    currentTierRef.current = first;
    upcomingTiersRef.current = queue;
    setCurrentTier(first);
    setUpcomingTiers(queue);
    setMaxTierReached(first);

    const physicsWorld = new FruitPhysicsWorld(
      boardWidth,
      boardHeight,
      DANGER_LINE_Y,
      {
        onMerge: ({ tier, pointsEarned, comboCount, isWatermelonClear }) => {
          const safePoints = Number.isFinite(pointsEarned) ? pointsEarned : 0;
          scoreRef.current += safePoints;
          setScore(scoreRef.current);
          setMaxTierReached((prev) => Math.max(prev, tier));
          setMaxCombo((prev) => Math.max(prev, comboCount));

          if (scoreRef.current > highScoreRef.current) {
            highScoreRef.current = scoreRef.current;
            setHighScore(scoreRef.current);
            setIsNewBest(true);
            saveHighScore(scoreRef.current, difficulty);
            onHighScoreChangeRef.current?.(scoreRef.current);
          }

          if (isWatermelonClear) {
            setWatermelonsCleared((prev) => prev + 1);
            soundsRef.current?.playWatermelonClear();
          } else {
            soundsRef.current?.playMerge(comboCount);
          }
        },
        onGameOver: () => {
          clearCooldownTimer();
          gameOverRef.current = true;
          canDropRef.current = false;
          setCanDrop(false);
          setGameOver(true);
          soundsRef.current?.playGameOver();
        },
      },
      difficulty
    );

    worldRef.current = physicsWorld;

    let isActive = AppState.currentState === 'active';
    let rafId: number | null = null;
    let lastTimestamp: number | null = null;

    const loop = (timestamp: number) => {
      if (!isActive || worldRef.current !== physicsWorld) {
        rafId = null;
        return;
      }

      const dt =
        lastTimestamp === null ? 1000 / 60 : Math.max(0, timestamp - lastTimestamp);
      lastTimestamp = timestamp;

      const snapshot = physicsWorld.step(dt);
      setFrame(snapshot);

      rafId = requestAnimationFrame(loop);
    };

    const startLoop = () => {
      if (rafId === null) {
        lastTimestamp = null;
        rafId = requestAnimationFrame(loop);
      }
    };

    const stopLoop = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      lastTimestamp = null;
    };

    const appStateSub = AppState.addEventListener(
      'change',
      (nextState: AppStateStatus) => {
        isActive = nextState === 'active';
        if (isActive) {
          startLoop();
        } else {
          stopLoop();
        }
      }
    );

    if (isActive) {
      startLoop();
    }

    return () => {
      isActive = false;
      stopLoop();
      appStateSub.remove();
      clearCooldownTimer();
      physicsWorld.destroy();
      if (worldRef.current === physicsWorld) {
        worldRef.current = null;
      }
    };
  }, [boardWidth, boardHeight, difficulty, clearCooldownTimer]);

  const handleDrop = useCallback(
    (rawX: number) => {
      const world = worldRef.current;
      if (!canDropRef.current || gameOverRef.current || !world) return;

      const tierToDrop = currentTierRef.current;
      const dropX = clampAim(rawX, tierToDrop);

      const spawned = world.spawnFruit(tierToDrop, dropX, SPAWN_Y);
      if (!spawned) return;

      setMaxTierReached((prev) => Math.max(prev, tierToDrop));
      soundsRef.current?.playDrop();

      canDropRef.current = false;
      setCanDrop(false);

      const prevQueue = upcomingTiersRef.current;
      const nextCurrent = prevQueue[0] ?? pickRandomSpawnTier(difficulty);
      const nextQueue = [
        prevQueue[1] ?? pickRandomSpawnTier(difficulty),
        prevQueue[2] ?? pickRandomSpawnTier(difficulty),
        pickRandomSpawnTier(difficulty),
      ];

      currentTierRef.current = nextCurrent;
      upcomingTiersRef.current = nextQueue;
      setCurrentTier(nextCurrent);
      setUpcomingTiers(nextQueue);

      const clampedNextX = clampAim(dropX, nextCurrent);
      aimXRef.current = clampedNextX;
      setAimX(clampedNextX);

      clearCooldownTimer();
      cooldownTimerRef.current = setTimeout(() => {
        cooldownTimerRef.current = null;
        if (!gameOverRef.current && worldRef.current !== null) {
          canDropRef.current = true;
          setCanDrop(true);
        }
      }, difficultyConfig.dropCooldownMs);
    },
    [clampAim, clearCooldownTimer, difficulty, difficultyConfig.dropCooldownMs]
  );

  const performRestart = useCallback(() => {
    clearCooldownTimer();
    const resetSnapshot = worldRef.current?.reset() ?? EMPTY_FRAME_SNAPSHOT;

    scoreRef.current = 0;
    setScore(0);
    setIsNewBest(false);
    setWatermelonsCleared(0);
    setMaxCombo(1);
    setSwapsLeft(INITIAL_SWAPS);
    setShakesLeft(INITIAL_SHAKES);
    setPopsLeft(INITIAL_POPS);
    setFrame(resetSnapshot);
    gameOverRef.current = false;
    setGameOver(false);

    const first = pickRandomSpawnTier(difficulty);
    const queue = createUpcomingQueue(difficulty, UPCOMING_QUEUE_SIZE);
    currentTierRef.current = first;
    upcomingTiersRef.current = queue;
    setCurrentTier(first);
    setUpcomingTiers(queue);
    setMaxTierReached(first);

    const centerAim = clampAim(boardWidth / 2, first);
    aimXRef.current = centerAim;
    setAimX(centerAim);

    canDropRef.current = true;
    setCanDrop(true);
  }, [boardWidth, clampAim, clearCooldownTimer, difficulty]);

  // Accidental restart guard when a run is in progress
  const handleRequestRestart = useCallback(() => {
    if (scoreRef.current > 0 && !gameOverRef.current) {
      Alert.alert(
        'Restart Run?',
        'Your current score will be reset. Start a fresh crate?',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Restart', style: 'destructive', onPress: performRestart },
        ]
      );
      return;
    }
    performRestart();
  }, [performRestart]);

  // Power-up 1: Swap current fruit with first upcoming fruit
  const handleSwap = useCallback(() => {
    if (gameOverRef.current || !canDropRef.current || swapsLeft <= 0) return;
    const prevQueue = upcomingTiersRef.current;
    const firstUpcoming = prevQueue[0];
    if (firstUpcoming === undefined) return;

    const prevCurrent = currentTierRef.current;
    const nextQueue = [
      prevCurrent,
      prevQueue[1] ?? pickRandomSpawnTier(difficulty),
      prevQueue[2] ?? pickRandomSpawnTier(difficulty),
    ];

    currentTierRef.current = firstUpcoming;
    upcomingTiersRef.current = nextQueue;
    setCurrentTier(firstUpcoming);
    setUpcomingTiers(nextQueue);

    const clamped = clampAim(aimXRef.current, firstUpcoming);
    aimXRef.current = clamped;
    setAimX(clamped);

    setSwapsLeft((n) => Math.max(0, n - 1));
    soundsRef.current?.playDrop();
  }, [clampAim, difficulty, swapsLeft]);

  // Power-up 2: Shake crate to unstick jammed fruits
  const handleShake = useCallback(() => {
    if (gameOverRef.current || shakesLeft <= 0 || !worldRef.current) return;
    const moved = worldRef.current.shakeCrate();
    if (!moved) return;
    setShakesLeft((n) => Math.max(0, n - 1));
    soundsRef.current?.playMerge(2);
  }, [shakesLeft]);

  // Power-up 3: Pop up to 3 smallest fruits on the board
  const handlePopSmallest = useCallback(() => {
    if (gameOverRef.current || popsLeft <= 0 || !worldRef.current) return;
    const cleared = worldRef.current.clearSmallestFruits(3);
    if (cleared <= 0) return;
    setPopsLeft((n) => Math.max(0, n - 1));
    soundsRef.current?.playMerge(1);
  }, [popsLeft]);

  const gesture = useMemo(() => {
    const updateAim = (rawX: number) => {
      if (gameOverRef.current || !Number.isFinite(rawX)) return;
      const clamped = clampAim(rawX, currentTierRef.current);
      aimXRef.current = clamped;
      setAimX(clamped);
    };

    const pan = Gesture.Pan()
      .runOnJS(true)
      .onBegin((e) => {
        updateAim(e.x);
      })
      .onUpdate((e) => {
        updateAim(e.x);
      })
      .onEnd((e, success) => {
        if (!success || gameOverRef.current) return;
        // Dragging above the crate cancels the drop to prevent accidental releases
        if (Number.isFinite(e.y) && e.y < -12) return;
        const dropX = Number.isFinite(e.x) ? e.x : aimXRef.current;
        handleDrop(dropX);
      });

    const tap = Gesture.Tap()
      .runOnJS(true)
      .onEnd((e, success) => {
        if (!success || gameOverRef.current) return;
        const dropX = Number.isFinite(e.x) ? e.x : aimXRef.current;
        updateAim(dropX);
        handleDrop(dropX);
      });

    return Gesture.Race(pan, tap);
  }, [clampAim, handleDrop]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <GameHUD
        score={score}
        highScore={highScore}
        nextTiers={upcomingTiers}
        activeCombo={frame.activeCombo}
        watermelonsCleared={watermelonsCleared}
        onRestart={handleRequestRestart}
      />

      <View style={styles.boardWrap}>
        <GestureDetector gesture={gesture}>
          <View>
            <FruitCanvas
              width={boardWidth}
              height={boardHeight}
              dangerLineY={DANGER_LINE_Y}
              spawnY={SPAWN_Y}
              fruits={frame.fruits}
              bursts={frame.bursts}
              popups={frame.popups}
              aimX={aimX}
              currentTier={currentTier}
              canDrop={canDrop && !gameOver}
              overflowProgress={frame.overflowProgress}
              simTimeMs={frame.simTimeMs}
            />
          </View>
        </GestureDetector>
      </View>

      {/* Evolution guide strip */}
      <EvolutionBar maxTierReached={maxTierReached} />

      {/* Compact power-ups + mode pill footer */}
      <View style={styles.footerRow}>
        <Pressable
          onPress={onBackToStart}
          style={[
            styles.modePill,
            { borderColor: `${difficultyConfig.accentColor}66` },
          ]}
        >
          <Text
            style={[
              styles.modePillText,
              { color: difficultyConfig.accentColor },
            ]}
          >
            ‹ {difficultyConfig.label}
          </Text>
        </Pressable>

        <Pressable
          onPress={handleSwap}
          disabled={swapsLeft <= 0 || !canDrop || gameOver}
          style={[
            styles.powerBtn,
            (swapsLeft <= 0 || !canDrop || gameOver) && styles.powerDisabled,
          ]}
        >
          <Text style={styles.powerLabel}>⇄ Swap</Text>
          <View style={styles.powerCount}>
            <Text style={styles.powerCountText}>{swapsLeft}</Text>
          </View>
        </Pressable>

        <Pressable
          onPress={handleShake}
          disabled={shakesLeft <= 0 || frame.fruits.length === 0 || gameOver}
          style={[
            styles.powerBtn,
            (shakesLeft <= 0 || frame.fruits.length === 0 || gameOver) &&
              styles.powerDisabled,
          ]}
        >
          <Text style={styles.powerLabel}>〰 Shake</Text>
          <View style={styles.powerCount}>
            <Text style={styles.powerCountText}>{shakesLeft}</Text>
          </View>
        </Pressable>

        <Pressable
          onPress={handlePopSmallest}
          disabled={popsLeft <= 0 || frame.fruits.length === 0 || gameOver}
          style={[
            styles.powerBtn,
            (popsLeft <= 0 || frame.fruits.length === 0 || gameOver) &&
              styles.powerDisabled,
          ]}
        >
          <Text style={styles.powerLabel}>✦ Pop Small</Text>
          <View style={styles.powerCount}>
            <Text style={styles.powerCountText}>{popsLeft}</Text>
          </View>
        </Pressable>
      </View>

      <GameOverModal
        visible={gameOver}
        score={score}
        highScore={highScore}
        isNewBest={isNewBest}
        watermelonsCleared={watermelonsCleared}
        maxTierReached={maxTierReached}
        maxCombo={maxCombo}
        difficultyLabel={difficultyConfig.label}
        onPlayAgain={performRestart}
        onBackToStart={onBackToStart}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FDF3E1',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
    gap: 6,
  },
  boardWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingBottom: 2,
  },
  modePill: {
    backgroundColor: '#FFFDF8',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1.5,
  },
  modePillText: {
    fontSize: 11,
    fontWeight: '900',
  },
  powerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FFFDF8',
    paddingLeft: 10,
    paddingRight: 6,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: '#DFC398',
    elevation: 1,
    shadowColor: '#6B441B',
    shadowOpacity: 0.08,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 1 },
  },
  powerDisabled: {
    opacity: 0.42,
  },
  powerLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#5C452D',
  },
  powerCount: {
    minWidth: 17,
    height: 17,
    borderRadius: 9,
    backgroundColor: '#F8E6C6',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  powerCountText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#8B5A2B',
  },
});
