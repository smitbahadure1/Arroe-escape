import React, { useRef, useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View, TouchableOpacity } from 'react-native';
import * as Haptics from 'expo-haptics';
import Svg, { Path, G } from 'react-native-svg';
import { Arrow } from '../utils/gameLogic';

interface Props {
  arrow: Arrow;
  cellSize: number;
  boardWidth: number;
  boardHeight: number;
  isHighlighted: boolean;
  theme: any;
}

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedView = Animated.createAnimatedComponent(View);
const AnimatedG = Animated.createAnimatedComponent(G);

export const ZigZagArrow: React.FC<Props> = ({ arrow, cellSize, boardWidth, boardHeight, isHighlighted, theme }) => {
  const escapeAnim = useRef(new Animated.Value(0)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (isHighlighted && !arrow.cleared) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(scale, { toValue: 1.05, duration: 400, useNativeDriver: true }),
          Animated.timing(scale, { toValue: 1, duration: 400, useNativeDriver: true }),
        ])
      ).start();
    } else {
      scale.setValue(1);
    }
  }, [isHighlighted, arrow.cleared]);

  useEffect(() => {
    if (arrow.cleared) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      Animated.timing(escapeAnim, {
        toValue: 1,
        duration: 800,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: false 
      }).start();
    }
  }, [arrow.cleared]);

  useEffect(() => {
    if (arrow.shakeCount && arrow.shakeCount > 0) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Animated.sequence([
        Animated.timing(shakeAnim, { toValue: 6, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -6, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 6, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true })
      ]).start();
    }
  }, [arrow.shakeCount]);

  const getCenter = (r: number, c: number) => ({
    x: c * cellSize + cellSize / 2,
    y: r * cellSize + cellSize / 2,
  });

  const generateSlitherPath = () => {
    if (arrow.path.length === 0) return '';
    let d = '';
    
    // Draw from TAIL (last element) to HEAD (index 0)
    for (let i = arrow.path.length - 1; i >= 0; i--) {
      const pos = arrow.path[i];
      const pt = getCenter(pos.r, pos.c);
      if (i === arrow.path.length - 1) {
        d += `M ${pt.x} ${pt.y} `;
      } else {
        d += `L ${pt.x} ${pt.y} `;
      }
    }

    // Extend the path infinitely in the exit direction so it can slither out
    const head = arrow.path[0];
    const headPt = getCenter(head.r, head.c);
    const dist = 1500;
    let extX = headPt.x;
    let extY = headPt.y;
    if (arrow.dir === 'up') extY -= dist;
    if (arrow.dir === 'down') extY += dist;
    if (arrow.dir === 'left') extX -= dist;
    if (arrow.dir === 'right') extX += dist;

    d += `L ${extX} ${extY}`;
    return d;
  };

  const strokeW = cellSize * 0.25; // Slightly thicker to fully cover the background dots

  const getHeadPoints = () => {
    const head = arrow.path[0];
    const pt = getCenter(head.r, head.c);
    
    const size = cellSize * 0.35; // Larger arrowhead
    let d = '';
    
    if (arrow.dir === 'up') {
      d = `M ${pt.x - size} ${pt.y + size * 0.8} L ${pt.x} ${pt.y - size} L ${pt.x + size} ${pt.y + size * 0.8}`;
    } else if (arrow.dir === 'down') {
      d = `M ${pt.x - size} ${pt.y - size * 0.8} L ${pt.x} ${pt.y + size} L ${pt.x + size} ${pt.y - size * 0.8}`;
    } else if (arrow.dir === 'left') {
      d = `M ${pt.x + size * 0.8} ${pt.y - size} L ${pt.x - size} ${pt.y} L ${pt.x + size * 0.8} ${pt.y + size}`;
    } else if (arrow.dir === 'right') {
      d = `M ${pt.x - size * 0.8} ${pt.y - size} L ${pt.x + size} ${pt.y} L ${pt.x - size * 0.8} ${pt.y + size}`;
    }
    return d;
  };

  const defaultColor = '#0F2040'; 
  const color = isHighlighted ? '#0084FF' : defaultColor; 
  
  const snakeLength = Math.max(1, (arrow.path.length - 1) * cellSize);
  const escapeDistance = 1500;

  const dashOffset = escapeAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -escapeDistance]
  });

  const headTranslateX = escapeAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, arrow.dir === 'left' ? -escapeDistance : arrow.dir === 'right' ? escapeDistance : 0]
  });
  
  const headTranslateY = escapeAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, arrow.dir === 'up' ? -escapeDistance : arrow.dir === 'down' ? escapeDistance : 0]
  });
  
  return (
    <AnimatedView
      style={[
        StyleSheet.absoluteFill,
        {
          transform: [
            { translateX: shakeAnim },
            { scale }
          ],
          zIndex: arrow.cleared ? 10 : 1
        }
      ]}
      pointerEvents="none"
    >
      {/* Body SVG */}
      <Svg width={boardWidth} height={boardHeight} pointerEvents="none" style={StyleSheet.absoluteFill}>
        <AnimatedPath
          d={generateSlitherPath()}
          stroke={isHighlighted ? theme.colors.arrowHighlight : theme.colors.arrowPrimary}
          strokeWidth={strokeW}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={`${snakeLength} 9999`}
          strokeDashoffset={dashOffset}
          fill="none"
        />
      </Svg>

      {/* Head SVG (Wrapped in AnimatedView for valid transforms) */}
      <AnimatedView style={[StyleSheet.absoluteFill, { transform: [{ translateX: headTranslateX }, { translateY: headTranslateY }] }]}>
        <Svg width={boardWidth} height={boardHeight} pointerEvents="none">
          <Path
            d={getHeadPoints()}
            fill={isHighlighted ? theme.colors.arrowHighlight : theme.colors.arrowPrimary}
          />
          <Path
            d={getHeadPoints()}
            stroke={isHighlighted ? theme.colors.arrowHighlight : theme.colors.arrowPrimary}
            strokeWidth={2}
            strokeLinejoin="round"
            fill="none"
          />
        </Svg>
      </AnimatedView>
    </AnimatedView>
  );
};
