import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { generateLevel, isPathClear, Grid, Arrow } from '../utils/gameLogic';
import * as Haptics from 'expo-haptics';

export type LevelState = 'playing' | 'won' | 'lost';

const HIGHEST_LEVEL_KEY = '@ArrowEscape:HighestLevel';

export const useGameState = () => {
  const [levelNumber, setLevelNumber] = useState(1);
  const [highestLevel, setHighestLevel] = useState(1);
  
  const [grid, setGrid] = useState<Grid>([]);
  const [arrows, setArrows] = useState<Arrow[]>([]);
  const [arrowsRemaining, setArrowsRemaining] = useState(0);
  
  const [lives, setLives] = useState(3);
  const [hints, setHints] = useState(3);
  const [levelState, setLevelState] = useState<LevelState>('playing');
  
  const [highlightedArrowId, setHighlightedArrowId] = useState<string | null>(null);

  const [isLoaded, setIsLoaded] = useState(false);

  const [startTime, setStartTime] = useState<number>(0);
  const [earnedStars, setEarnedStars] = useState<number>(0);
  const [levelStars, setLevelStars] = useState<Record<number, number>>({});

  const LEVEL_STARS_KEY = '@ArrowEscape:LevelStars';

  // Load highest level and stars on mount
  useEffect(() => {
    const loadProgress = async () => {
      try {
        const [savedLevel, savedStarsStr] = await Promise.all([
          AsyncStorage.getItem(HIGHEST_LEVEL_KEY),
          AsyncStorage.getItem(LEVEL_STARS_KEY)
        ]);

        if (savedStarsStr !== null) {
          try {
            setLevelStars(JSON.parse(savedStarsStr));
          } catch (e) {
            console.warn('Failed to parse saved stars');
          }
        }

        if (savedLevel !== null) {
          const parsed = parseInt(savedLevel, 10);
          setHighestLevel(parsed);
          initLevel(parsed);
        } else {
          initLevel(1);
        }
      } catch (e) {
        console.warn('Failed to load progress from AsyncStorage (Native module null). Defaulting to level 1.');
        initLevel(1);
      } finally {
        setIsLoaded(true);
      }
    };
    loadProgress();
  }, []);

  // Save progress when winning
  useEffect(() => {
    if (levelState === 'won') {
      const elapsedSeconds = (Date.now() - startTime) / 1000;
      const totalArrows = arrows.length + (arrows.length === 0 ? 0 : arrowsRemaining); // Estimate total initially, wait, initially initialArrows.length is total
      // better way to get total arrows: count from the start
      const currentTotalArrows = grid.flat().filter(a => a !== null).length + arrows.filter(a => a.cleared).length; 
      // Actually we have arrows array which contains all arrows.
      const totalInitialArrows = arrows.length;

      let stars = 1;
      if (elapsedSeconds <= totalInitialArrows * 3.5) {
        stars = 3;
      } else if (elapsedSeconds <= totalInitialArrows * 7.0) {
        stars = 2;
      }
      setEarnedStars(stars);

      const nextLevel = levelNumber + 1;
      let newHighest = highestLevel;
      if (levelNumber >= highestLevel) {
        newHighest = nextLevel;
        setHighestLevel(nextLevel);
        AsyncStorage.setItem(HIGHEST_LEVEL_KEY, nextLevel.toString()).catch(() => {});
      }

      setLevelStars(prev => {
        const currentBest = prev[levelNumber] || 0;
        if (stars > currentBest) {
          const newStars = { ...prev, [levelNumber]: stars };
          AsyncStorage.setItem(LEVEL_STARS_KEY, JSON.stringify(newStars)).catch(() => {});
          return newStars;
        }
        return prev;
      });
    }
  }, [levelState]);

  // Initialize level
  const initLevel = useCallback((lvl: number) => {
    const { grid, initialArrows } = generateLevel(lvl);
    setLevelNumber(lvl);
    setGrid(grid);
    setArrows(initialArrows);
    setArrowsRemaining(initialArrows.length);
    setLives(3);
    setHints(3);
    setLevelState('playing');
    setHighlightedArrowId(null);
    setStartTime(Date.now());
    setEarnedStars(0);
  }, []);


  const handleTap = useCallback((arrow: Arrow) => {
    if (levelState !== 'playing' || arrow.cleared) return false;

    if (isPathClear(grid, arrow)) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      // Valid move
      const clearedArrow = { ...arrow, cleared: true };
      
      const newGrid = [...grid.map(row => [...row])];
      for (const pos of clearedArrow.path) {
        newGrid[pos.r][pos.c] = clearedArrow;
      }
      setGrid(newGrid);
      
      setArrows(currentArrows => currentArrows.map(a => a.id === arrow.id ? clearedArrow : a));
      
      setArrowsRemaining(prev => {
        const next = prev - 1;
        if (next === 0) {
          setLevelState('won');
        }
        return next;
      });
      
      if (highlightedArrowId === arrow.id) {
        setHighlightedArrowId(null);
      }

      // Cleanup the arrow from the grid after animation completes
      setTimeout(() => {
        setGrid(currentGrid => {
          const g = [...currentGrid.map(row => [...row])];
          for (const pos of clearedArrow.path) {
            if (g[pos.r][pos.c]?.id === arrow.id) {
              g[pos.r][pos.c] = null;
            }
          }
          return g;
        });
        setArrows(currentArrows => currentArrows.filter(a => a.id !== arrow.id));
      }, 800);

      return true; // Success
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      // Invalid move
      const newLives = lives - 1;
      setLives(newLives);
      
      // Trigger shake animation
      setArrows(currentArrows => currentArrows.map(a => a.id === arrow.id ? { ...a, shakeCount: (a.shakeCount || 0) + 1 } : a));
      
      if (newLives <= 0) {
        setLevelState('lost');
      }
      return false; // Failed
    }
  }, [grid, levelState, lives, highlightedArrowId]);

  const useHint = useCallback(() => {
    if (levelState !== 'playing' || hints <= 0 || arrowsRemaining === 0) return;

    // Find all currently clear arrows
    const clearArrows: Arrow[] = [];
    // Just iterate over the unique arrows list instead of the grid
    for (const arrow of arrows) {
      if (!arrow.cleared && isPathClear(grid, arrow)) {
        clearArrows.push(arrow);
      }
    }

    if (clearArrows.length > 0) {
      // Pick one randomly to highlight
      const randomArrow = clearArrows[Math.floor(Math.random() * clearArrows.length)];
      setHighlightedArrowId(randomArrow.id);
      setHints(hints - 1);
    }
  }, [grid, arrows, levelState, hints, arrowsRemaining]);

  const restartLevel = useCallback(() => {
    initLevel(levelNumber);
  }, [initLevel, levelNumber]);

  const nextLevel = useCallback(() => {
    initLevel(levelNumber + 1);
  }, [initLevel, levelNumber]);
  
  const playSpecificLevel = useCallback((lvl: number) => {
    initLevel(lvl);
  }, [initLevel]);

  return {
    levelNumber,
    highestLevel,
    grid,
    arrows,
    arrowsRemaining,
    lives,
    hints,
    levelState,
    highlightedArrowId,
    handleTap,
    useHint,
    restartLevel,
    nextLevel,
    playSpecificLevel,
    isLoaded,
    levelStars,
    earnedStars
  };
};
