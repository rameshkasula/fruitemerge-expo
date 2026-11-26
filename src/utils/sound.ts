import { useCallback } from 'react';
import { useAudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';

const DROP_SFX = require('../../assets/sounds/drop.wav');
const MERGE_SFX = require('../../assets/sounds/merge.wav');
const COMBO_SFX = require('../../assets/sounds/combo.wav');
const CLEAR_SFX = require('../../assets/sounds/watermelon_clear.wav');
const GAMEOVER_SFX = require('../../assets/sounds/gameover.wav');

export function useGameSounds(muted: boolean) {
  const dropPlayer = useAudioPlayer(DROP_SFX);
  const mergePlayer = useAudioPlayer(MERGE_SFX);
  const comboPlayer = useAudioPlayer(COMBO_SFX);
  const clearPlayer = useAudioPlayer(CLEAR_SFX);
  const gameOverPlayer = useAudioPlayer(GAMEOVER_SFX);

  const replay = useCallback(
    (player: ReturnType<typeof useAudioPlayer> | null | undefined) => {
      if (muted || !player) return;
      try {
        Promise.resolve(player.seekTo(0))
          .then(() => {
            try {
              player.play();
            } catch {
              // Ignore transient audio playback errors
            }
          })
          .catch(() => {
            // Ignore transient audio seek errors
          });
      } catch {
        // Ignore transient audio playback errors
      }
    },
    [muted]
  );

  const playDrop = useCallback(() => {
    replay(dropPlayer);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  }, [dropPlayer, replay]);

  const playMerge = useCallback(
    (comboCount: number) => {
      if (comboCount > 1) {
        replay(comboPlayer);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
      } else {
        replay(mergePlayer);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      }
    },
    [comboPlayer, mergePlayer, replay]
  );

  const playWatermelonClear = useCallback(() => {
    replay(clearPlayer);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  }, [clearPlayer, replay]);

  const playGameOver = useCallback(() => {
    replay(gameOverPlayer);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
  }, [gameOverPlayer, replay]);

  return {
    playDrop,
    playMerge,
    playWatermelonClear,
    playGameOver,
  };
}
