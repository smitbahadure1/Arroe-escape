import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, Lock, Star } from 'lucide-react-native';
import { useTheme } from '../styles/ThemeContext';
import { useGameContext } from '../hooks/GameContext';

const HIGHEST_LEVEL_KEY = '@ArrowEscape:HighestLevel';
const TOTAL_LEVELS = 1000;

export const LevelSelectScreen = ({ navigation }: any) => {
  const { highestLevel, levelStars } = useGameContext();
  const { theme } = useTheme();
  const styles = React.useMemo(() => getStyles(theme), [theme]);

  const renderItem = ({ item }: { item: number }) => {
    const isUnlocked = item <= highestLevel;
    const earnedStars = levelStars?.[item] || 0;

    return (
      <TouchableOpacity 
        style={[
          styles.levelButton, 
          !isUnlocked && styles.lockedButton,
          isUnlocked && item !== highestLevel && { borderColor: theme.colors.arrowHighlight + '40', borderWidth: 1.5 },
          item === highestLevel && { borderColor: theme.colors.arrowHighlight, borderWidth: 3 }
        ]}
        disabled={!isUnlocked}
        onPress={() => navigation.navigate('Game', { initialLevel: item })}
      >
        {isUnlocked ? (
          <>
            <Text style={styles.levelText}>{item}</Text>
            <View style={styles.starsContainer}>
              {[1, 2, 3].map(starNum => (
                <Star
                  key={`star-${item}-${starNum}`}
                  color={starNum <= earnedStars ? '#B8860B' : theme.colors.textSecondary + '60'}
                  fill={starNum <= earnedStars ? '#FFD700' : 'transparent'}
                  size={14}
                  strokeWidth={2.5}
                />
              ))}
            </View>
          </>
        ) : (
          <Lock color={theme.colors.gridDots} size={24} />
        )}
      </TouchableOpacity>
    );
  };

  const data = Array.from({ length: TOTAL_LEVELS }, (_, i) => i + 1);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconButton}>
          <ChevronLeft color={theme.colors.arrowHighlight} size={32} strokeWidth={3} />
        </TouchableOpacity>
        <Text style={styles.title}>LEVELS</Text>
        <View style={{ width: 48 }} />
      </View>

      <FlatList
        data={data}
        renderItem={renderItem}
        keyExtractor={(item) => item.toString()}
        numColumns={4}
        extraData={highestLevel}
        contentContainerStyle={styles.gridContainer}
      />
    </SafeAreaView>
  );
};

const getStyles = (theme: any) => StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 16,
  },
  title: {
    color: theme.colors.text,
    fontSize: 24,
    fontWeight: 'bold',
  },
  iconButton: {
    padding: 8,
  },
  gridContainer: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  levelButton: {
    flex: 1,
    aspectRatio: 1,
    margin: 8,
    backgroundColor: theme.colors.fabBackground,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: theme.colors.arrowHighlight,
  },
  lockedButton: {
    backgroundColor: theme.colors.badgeBackground,
    borderColor: theme.colors.gridDots,
  },
  levelText: {
    color: theme.colors.text,
    fontSize: 26,
    fontWeight: '900',
    marginBottom: 12,
  },
  starsContainer: {
    position: 'absolute',
    bottom: 8,
    flexDirection: 'row',
    gap: 3,
  }
});
