import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { FRUITS } from '../config/fruits';
import { FruitBadge } from './FruitBadge';

interface EvolutionBarProps {
  maxTierReached: number;
}

/**
 * Compact fruit evolution reference strip showing the full 9-tier merge order
 * and highlighting the highest fruit achieved in the current run.
 */
export const EvolutionBar: React.FC<EvolutionBarProps> = React.memo(
  ({ maxTierReached }) => {
    return (
      <View style={styles.container}>
        {FRUITS.map((fruit, idx) => {
          const isUnlocked = fruit.tier <= maxTierReached;
          const isHighest = fruit.tier === maxTierReached;
          const size = 14 + Math.min(idx, 5) * 1.4;
          return (
            <React.Fragment key={fruit.tier}>
              <View
                style={[
                  styles.item,
                  isHighest && styles.highestRing,
                ]}
              >
                <FruitBadge
                  tier={fruit.tier}
                  size={size}
                  opacity={isUnlocked ? 1 : 0.42}
                />
              </View>
              {idx < FRUITS.length - 1 && <Text style={styles.arrow}>›</Text>}
            </React.Fragment>
          );
        })}
      </View>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFDF8',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderWidth: 1.2,
    borderColor: '#E5CFA8',
    gap: 2,
  },
  item: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 1.5,
    borderRadius: 999,
  },
  highestRing: {
    backgroundColor: '#FFF3BF',
    borderWidth: 1.2,
    borderColor: '#F59F00',
  },
  arrow: {
    fontSize: 10,
    fontWeight: '800',
    color: '#C2A886',
  },
});
