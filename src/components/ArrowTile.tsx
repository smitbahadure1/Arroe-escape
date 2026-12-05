import React, { useRef, useEffect, useState } from 'react';
import { TouchableOpacity, Animated, Easing, StyleSheet } from 'react-native';
import Svg, { Path, G, Circle } from 'react-native-svg';
import { Arrow } from '../utils/gameLogic';
import { theme } from '../styles/theme';

interface Props {
  arrow: Arrow;
  size: number;
  isHighlighted: boolean;
  onTap: (arrow: Arrow) => boolean;
}

export const ArrowTile: React.FC<Props> = ({ arrow, size, isHighlighted, onTap }) => {
  const [cleared, setCleared] = useState(false);
  const translateX = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(1)).current;
  const scale = useRef(new Animated.Value(1)).current;

  // Pulse animation if highlighted
  useEffect(() => {
    if (isHighlighted && !cleared) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(scale, {
            toValue: 1.15,
            duration: 400,
            useNativeDriver: true,
          }),
          Animated.timing(scale, {
            toValue: 1,
            duration: 400,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      scale.setValue(1);
    }
  }, [isHighlighted, cleared]);

  const handlePress = () => {
    if (cleared) return;
    
    const success = onTap(arrow);
    if (success) {
      setCleared(true);
      let toX = 0;
      let toY = 0;
      const dist = 1000; // Fly completely off screen
      if (arrow.dir === 'up') toY = -dist;
      if (arrow.dir === 'down') toY = dist;
      if (arrow.dir === 'left') toX = -dist;
      if (arrow.dir === 'right') toX = dist;

      Animated.parallel([
        Animated.timing(translateX, {
          toValue: toX,
          duration: 300,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: toY,
          duration: 300,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        })
      ]).start();
    } else {
      Animated.sequence([
        Animated.timing(translateX, { toValue: 6, duration: 50, useNativeDriver: true }),
        Animated.timing(translateX, { toValue: -6, duration: 50, useNativeDriver: true }),
        Animated.timing(translateX, { toValue: 6, duration: 50, useNativeDriver: true }),
        Animated.timing(translateX, { toValue: 0, duration: 50, useNativeDriver: true })
      ]).start();
    }
  };

  const getRotation = () => {
    switch (arrow.dir) {
      case 'up': return '-90deg';
      case 'down': return '90deg';
      case 'left': return '180deg';
      case 'right': return '0deg';
    }
  };

  const color = isHighlighted ? theme.colors.arrowHighlight : theme.colors.arrowPrimary;
  
  // A clean, thick, rounded arrow pointing right
  // We'll rotate the entire SVG container based on direction
  const svgSize = size; 
  
  return (
    <Animated.View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          transform: [
            { translateX },
            { translateY },
            { scale }
          ],
          opacity,
          zIndex: cleared ? 10 : 1
        }
      ]}
    >
      <TouchableOpacity 
        activeOpacity={0.8} 
        onPress={handlePress} 
        style={styles.tile}
      >
        <Svg 
          width={svgSize} 
          height={svgSize} 
          viewBox="0 0 100 100" 
          style={{ transform: [{ rotate: getRotation() }] }}
        >
          {/* Main body and head of the arrow, rounded and thick */}
          <Path
            d="M 20 50 L 80 50 M 55 25 L 80 50 L 55 75"
            fill="none"
            stroke={color}
            strokeWidth="14"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  tile: {
    flex: 1,
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  }
});
