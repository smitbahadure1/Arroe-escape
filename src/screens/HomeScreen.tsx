import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Dimensions, Animated, Easing } from 'react-native';
import { Play, Grid as GridIcon, Settings, Crown } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { theme } from '../styles/theme';
import Svg, { Path } from 'react-native-svg';

const HIGHEST_LEVEL_KEY = '@ArrowEscape:HighestLevel';

// A lightweight, purely decorative Arrow component for the background
const DecorativeArrow = ({ color, size, style }: any) => (
  <Animated.View style={style}>
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Path
        d="M20,50 L80,50 M60,30 L80,50 L60,70"
        stroke={color}
        strokeWidth="16"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </Svg>
  </Animated.View>
);

export const HomeScreen = ({ navigation }: any) => {
  const [highestLevel, setHighestLevel] = useState(1);
  const floatAnim1 = useRef(new Animated.Value(0)).current;
  const floatAnim2 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loadProgress = async () => {
      try {
        const savedLevel = await AsyncStorage.getItem(HIGHEST_LEVEL_KEY);
        if (savedLevel !== null) {
          setHighestLevel(parseInt(savedLevel, 10));
        }
      } catch (e) {
        console.error(e);
      }
    };
    loadProgress();

    // Floating animations for background decor
    const createFloatAnim = (anim: Animated.Value, duration: number) => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(anim, { toValue: 1, duration, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
          Animated.timing(anim, { toValue: 0, duration, easing: Easing.inOut(Easing.sin), useNativeDriver: true })
        ])
      ).start();
    };

    createFloatAnim(floatAnim1, 3000);
    createFloatAnim(floatAnim2, 4500);
  }, []);

  const transY1 = floatAnim1.interpolate({ inputRange: [0, 1], outputRange: [-20, 20] });
  const transY2 = floatAnim2.interpolate({ inputRange: [0, 1], outputRange: [20, -20] });

  return (
    <View style={styles.container}>
      {/* Lightweight Decorative Background */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <DecorativeArrow 
          color="rgba(0, 132, 255, 0.1)" 
          size={200} 
          style={{ position: 'absolute', top: -50, right: -50, transform: [{ rotate: '45deg' }, { translateY: transY1 }] }} 
        />
        <DecorativeArrow 
          color="rgba(0, 132, 255, 0.05)" 
          size={300} 
          style={{ position: 'absolute', bottom: 100, left: -100, transform: [{ rotate: '-30deg' }, { translateY: transY2 }] }} 
        />
      </View>

      <SafeAreaView style={styles.safeArea}>
        {/* Top Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.iconButton}>
            <Settings color={theme.colors.textSecondary} size={24} />
          </TouchableOpacity>
          <View style={styles.premiumBadge}>
             <Crown color="#FFB800" size={18} fill="#FFB800" />
             <Text style={styles.premiumText}>PRO</Text>
          </View>
        </View>

        {/* Center Content */}
        <View style={styles.centerContent}>
          <Text style={styles.titleRegular}>Arrow</Text>
          <Text style={styles.titleBold}>Escape</Text>
          <View style={styles.levelPill}>
            <Text style={styles.levelPillText}>Highest Level {highestLevel}</Text>
          </View>
        </View>

        {/* Bottom Actions */}
        <View style={styles.bottomActions}>
          <TouchableOpacity 
            style={styles.playButton} 
            onPress={() => navigation.navigate('Game', { initialLevel: highestLevel })}
            activeOpacity={0.8}
          >
            <View style={styles.playIconContainer}>
              <Play color="#FFF" size={24} fill="#FFF" />
            </View>
            <Text style={styles.playButtonText}>Play Now</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.levelsButton} 
            onPress={() => navigation.navigate('LevelSelect')}
            activeOpacity={0.7}
          >
            <GridIcon color={theme.colors.textSecondary} size={20} />
            <Text style={styles.levelsButtonText}>All Levels</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  safeArea: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 40,
    zIndex: 1, // Safe fallback
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  },
  iconButton: {
    padding: 12,
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 184, 0, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 6,
  },
  premiumText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFB800',
    letterSpacing: 1,
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'flex-start',
    paddingLeft: 8,
  },
  titleRegular: {
    fontSize: 52,
    fontWeight: '300',
    color: theme.colors.text,
    letterSpacing: 1,
    marginBottom: -10,
  },
  titleBold: {
    fontSize: 64,
    fontWeight: '900',
    color: theme.colors.text,
    letterSpacing: -1,
    marginBottom: 24,
  },
  levelPill: {
    backgroundColor: theme.colors.badgeBackground,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
  },
  levelPillText: {
    color: theme.colors.arrowHighlight,
    fontSize: 16,
    fontWeight: '700',
  },
  bottomActions: {
    width: '100%',
    alignItems: 'center',
    gap: 16,
  },
  playButton: {
    backgroundColor: theme.colors.arrowHighlight,
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    padding: 8,
    paddingRight: 32,
    borderRadius: 100,
    shadowColor: theme.colors.arrowHighlight,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8, // Safe to use here without causing parent bugs
  },
  playIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 24,
  },
  playButtonText: {
    color: '#FFF',
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  levelsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 8,
  },
  levelsButtonText: {
    color: theme.colors.textSecondary,
    fontSize: 16,
    fontWeight: '600',
  }
});
