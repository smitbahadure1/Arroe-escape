import React, { useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Heart, Settings, Lightbulb, Grid, RotateCcw, Moon, Sun, CheckCircle2, XCircle, ChevronRight, RefreshCcw, Star } from 'lucide-react-native';
import { useGameContext } from '../hooks/GameContext';
import { Board } from '../components/Board';
import { useTheme } from '../styles/ThemeContext';

export const GameScreen = ({ route, navigation }: any) => {
  const initialLevel = route?.params?.initialLevel;
  const gameState = useGameContext();
  const { theme, isDarkMode, toggleDarkMode } = useTheme();
  const styles = useMemo(() => getStyles(theme), [theme]);
  const [boardDimensions, setBoardDimensions] = React.useState({ width: 0, height: 0 });

  React.useEffect(() => {
    if (initialLevel !== undefined && initialLevel !== null) {
      gameState.playSpecificLevel(initialLevel);
    }
  }, [initialLevel]);

  const initialArrowsCount = useMemo(() => {
    return gameState.arrowsRemaining + gameState.arrows.filter(a => a.cleared).length;
  }, [gameState.arrowsRemaining, gameState.arrows]);

  if (!gameState.isLoaded) {
    return null; // Or a loading spinner
  }

  const progress = initialArrowsCount === 0 ? 0 : 
    ((initialArrowsCount - gameState.arrowsRemaining) / initialArrowsCount) * 100;

  let difficulty = 'EASY';
  let diffColor = theme.colors.textSecondary;
  if (gameState.levelNumber >= 90) { difficulty = 'EXTREME'; diffColor = '#FF3366'; }
  else if (gameState.levelNumber >= 60) { difficulty = 'EXPERT'; diffColor = '#FFB800'; }
  else if (gameState.levelNumber >= 30) { difficulty = 'HARD'; diffColor = '#0084FF'; }
  else if (gameState.levelNumber >= 10) { difficulty = 'NORMAL'; }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
      
      {/* Modern Top HUD */}
      <View style={styles.topHud}>
        <View style={styles.hudRow}>
          <Text style={[styles.levelTitle, { color: theme.colors.text }]}>LEVEL {gameState.levelNumber}</Text>
          <View style={styles.heartsRow}>
            {[...Array(3)].map((_, i) => (
              <Heart 
                key={`heart-${i}`} 
                color={theme.colors.danger} 
                fill={i < gameState.lives ? theme.colors.danger : 'transparent'}
                size={22} 
                style={{ marginLeft: 6 }}
              />
            ))}
          </View>
        </View>

        <View style={[styles.progressContainer, { backgroundColor: theme.colors.badgeBackground }]}>
          <View style={[styles.progressFill, { width: `${progress}%`, backgroundColor: theme.colors.arrowHighlight }]} />
        </View>

        <View style={styles.hudRowSmall}>
          <Text style={[styles.remainingText, { color: theme.colors.textSecondary }]}>{gameState.arrowsRemaining} ARROWS LEFT</Text>
          <Text style={[styles.difficultyText, { color: diffColor }]}>{difficulty}</Text>
        </View>
      </View>

      {/* Board */}
      <View 
        style={styles.boardContainer}
        onLayout={(e) => {
          const { width, height } = e.nativeEvent.layout;
          if (Math.abs(boardDimensions.width - width) > 1 || Math.abs(boardDimensions.height - height) > 1) {
            setBoardDimensions({ width, height });
          }
        }}
      >
        {boardDimensions.width > 0 && boardDimensions.height > 0 && (
          <Board 
            grid={gameState.grid} 
            arrows={gameState.arrows}
            highlightedArrowId={gameState.highlightedArrowId}
            onTapArrow={gameState.handleTap}
            availableWidth={boardDimensions.width}
            availableHeight={boardDimensions.height}
          />
        )}
      </View>

      {/* Floating Bottom Controls */}
      <View style={styles.bottomHud}>
        <TouchableOpacity style={[styles.smallFab, { backgroundColor: theme.colors.fabBackground, borderColor: theme.colors.badgeBackground }]} onPress={() => navigation.navigate('LevelSelect')}>
          <Grid color={theme.colors.arrowHighlight} size={24} strokeWidth={2.5} />
        </TouchableOpacity>

        {/* Dark Mode Toggle */}
        <TouchableOpacity style={[styles.smallFab, { backgroundColor: theme.colors.fabBackground, borderColor: theme.colors.badgeBackground }]} onPress={toggleDarkMode}>
          {isDarkMode ? <Sun color={theme.colors.arrowHighlight} size={24} strokeWidth={2.5} /> : <Moon color={theme.colors.arrowHighlight} size={24} strokeWidth={2.5} />}
        </TouchableOpacity>

        <TouchableOpacity style={[styles.mainFab, { backgroundColor: theme.colors.fabBackground, borderColor: theme.colors.badgeBackground }]} onPress={gameState.useHint}>
          <Lightbulb color={theme.colors.arrowHighlight} size={32} strokeWidth={2.5} />
          {gameState.hints > 0 && (
            <View style={styles.hintBadge}>
              <Text style={styles.hintBadgeText}>{gameState.hints}</Text>
            </View>
          )}
        </TouchableOpacity>

        <TouchableOpacity style={[styles.smallFab, { backgroundColor: theme.colors.fabBackground, borderColor: theme.colors.badgeBackground }]} onPress={gameState.restartLevel}>
          <RotateCcw color={theme.colors.arrowHighlight} size={24} strokeWidth={2.5} />
        </TouchableOpacity>
      </View>

      {/* LEVEL COMPLETED MODAL */}
      <Modal visible={gameState.levelState === 'won'} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Level Cleared</Text>
            <Text style={styles.modalSubtitle}>Great job on Level {gameState.levelNumber}</Text>
            
            <View style={styles.earnedStarsRow}>
              {[1, 2, 3].map(starNum => (
                <Star
                  key={`modal-star-${starNum}`}
                  color={starNum <= gameState.earnedStars ? '#B8860B' : theme.colors.gridDots}
                  fill={starNum <= gameState.earnedStars ? '#FFD700' : 'transparent'}
                  size={48}
                  strokeWidth={2}
                />
              ))}
            </View>
            
            <TouchableOpacity style={[styles.primaryModalButton, { backgroundColor: theme.colors.arrowHighlight }]} onPress={gameState.nextLevel}>
              <Text style={styles.primaryModalButtonText}>Next Level</Text>
              <ChevronRight color="#FFF" size={24} strokeWidth={2.5} />
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* LOSE MODAL */}
      <Modal visible={gameState.levelState === 'lost'} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.iconContainer}>
              <XCircle color={theme.colors.danger} size={64} strokeWidth={2} />
            </View>
            <Text style={styles.modalTitle}>Out of Moves</Text>
            <Text style={styles.modalSubtitle}>You hit a dead end on Level {gameState.levelNumber}</Text>

            <TouchableOpacity style={[styles.primaryModalButton, { backgroundColor: theme.colors.danger }]} onPress={gameState.restartLevel}>
              <Text style={styles.primaryModalButtonText}>Try Again</Text>
              <RefreshCcw color="#FFF" size={20} strokeWidth={2.5} />
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
};

const getStyles = (theme: any) => StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  topHud: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 8,
  },
  hudRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  levelTitle: {
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  heartsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressContainer: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  hudRowSmall: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  remainingText: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  difficultyText: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  boardContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bottomHud: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
    paddingBottom: 32,
    paddingTop: 16,
  },
  mainFab: {
    width: 72,
    height: 72,
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 8,
    borderWidth: 1,
  },
  smallFab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
    borderWidth: 1,
  },
  hintBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: '#FF3B30',
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: theme.colors.background,
  },
  hintBadgeText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '900',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalCard: {
    backgroundColor: theme.colors.background,
    width: '85%',
    maxWidth: 340,
    padding: 32,
    borderRadius: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
  },
  iconContainer: {
    marginBottom: 20,
  },
  modalTitle: {
    color: theme.colors.text,
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 8,
    textAlign: 'center',
  },
  modalSubtitle: {
    color: theme.colors.textSecondary,
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 24,
    textAlign: 'center',
  },
  earnedStarsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 32,
  },
  primaryModalButton: {
    flexDirection: 'row',
    width: '100%',
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryModalButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
});
