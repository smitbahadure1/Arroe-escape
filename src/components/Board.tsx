import React from 'react';
import { View, StyleSheet, Dimensions, TouchableWithoutFeedback, GestureResponderEvent } from 'react-native';
import { Grid, Arrow } from '../utils/gameLogic';
import { ZigZagArrow } from './ZigZagArrow';
import { useTheme } from '../styles/ThemeContext';

interface Props {
  grid: Grid;
  arrows?: Arrow[]; // Make optional so GameScreen passing it doesn't break if not there, but it will be passed
  highlightedArrowId: string | null;
  onTapArrow: (arrow: Arrow) => boolean;
  availableWidth: number;
  availableHeight: number;
}

const boardPadding = 8; // Minimal padding to maximize size

export const Board: React.FC<Props> = ({ grid, arrows = [], highlightedArrowId, onTapArrow, availableWidth, availableHeight }) => {
  const { theme } = useTheme();

  if (!grid || grid.length === 0) return null;

  const rows = grid.length;
  const cols = grid[0].length;
  
  const maxBoardWidth = availableWidth - (boardPadding * 2);
  const maxBoardHeight = availableHeight - (boardPadding * 2);

  const tileSizeByWidth = Math.floor(maxBoardWidth / cols);
  const tileSizeByHeight = Math.floor(maxBoardHeight / rows);
  const tileSize = Math.min(tileSizeByWidth, tileSizeByHeight);

  const boardWidth = tileSize * cols;
  const boardHeight = tileSize * rows;

  const handleBoardPress = (evt: GestureResponderEvent) => {
    const { locationX, locationY } = evt.nativeEvent;
    const col = Math.floor(locationX / tileSize);
    const row = Math.floor(locationY / tileSize);
    
    if (row >= 0 && row < rows && col >= 0 && col < cols) {
      const arrow = grid[row][col];
      if (arrow && !arrow.cleared) {
        onTapArrow(arrow);
      }
    }
  };

  return (
    <View style={[styles.container, { width: boardWidth, height: boardHeight }]}>
      
      {/* Background Dots Layer */}
      <View style={[StyleSheet.absoluteFill, { zIndex: 0 }]}>
        {Array.from({ length: rows }).map((_, r) => (
          <View key={`dot-row-${r}`} style={styles.dotRow}>
            {Array.from({ length: cols }).map((_, c) => (
              <View key={`dot-${r}-${c}`} style={[styles.dotCell, { width: tileSize, height: tileSize }]}>
                <View style={[styles.dot, { backgroundColor: theme.colors.gridDots }]} />
              </View>
            ))}
          </View>
        ))}
      </View>

      {/* Foreground Arrow Layer (Touch Handler) */}
      <TouchableWithoutFeedback onPress={handleBoardPress}>
        <View style={[StyleSheet.absoluteFill, { zIndex: 1 }]}>
          {arrows.map(arrow => (
            <ZigZagArrow
              key={arrow.id}
              arrow={arrow}
              cellSize={tileSize}
              boardWidth={boardWidth}
              boardHeight={boardHeight}
              isHighlighted={highlightedArrowId === arrow.id}
              theme={theme}
            />
          ))}
        </View>
      </TouchableWithoutFeedback>
      
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  dotRow: {
    flexDirection: 'row',
  },
  dotCell: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  }
});
