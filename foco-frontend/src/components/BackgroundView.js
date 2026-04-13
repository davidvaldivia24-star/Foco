import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { useTheme } from '../config/ThemeContext';

export default function BackgroundView({ children, style }) {
  const { isDark } = useTheme();

  const overlayColor = isDark ? 'rgba(28,28,30,0.30)' : 'rgba(245,245,240,0.45)';

  const webStyleLight = {
    background: `
      radial-gradient(ellipse at 20% 80%, #5A8C6E 0%, transparent 50%),
      radial-gradient(ellipse at 80% 90%, #4A7A5C 0%, transparent 45%),
      radial-gradient(ellipse at 50% 100%, #3D6B4F 0%, transparent 60%),
      radial-gradient(ellipse at 10% 60%, #8FB8A8 0%, transparent 40%),
      radial-gradient(ellipse at 20% 15%, #F5E87A 0%, transparent 30%),
      radial-gradient(ellipse at 60% 20%, rgba(255,255,255,0.4) 0%, transparent 35%),
      linear-gradient(180deg, #B8D4E8 0%, #8FB8A8 60%, #5A8C6E 100%)
    `,
  };

  const webStyleDark = {
    background: `
      radial-gradient(ellipse at 20% 80%, #122818 0%, transparent 50%),
      radial-gradient(ellipse at 80% 90%, #0E2014 0%, transparent 45%),
      radial-gradient(ellipse at 50% 100%, #0A1810 0%, transparent 60%),
      radial-gradient(ellipse at 80% 15%, #F5F0C0 0%, transparent 20%),
      radial-gradient(ellipse at 15% 10%, rgba(255,255,255,0.15) 0%, transparent 5%),
      radial-gradient(ellipse at 40% 8%, rgba(255,255,255,0.1) 0%, transparent 4%),
      linear-gradient(180deg, #1A2A3A 0%, #1A2A20 60%, #0E1810 100%)
    `,
  };

  if (Platform.OS === 'web') {
    return (
      <View style={[styles.container, style]}>
        <View style={[
          StyleSheet.absoluteFill,
          // @ts-ignore
          isDark ? webStyleDark : webStyleLight,
        ]} />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: overlayColor }]} />
        <View style={styles.content}>
          {children}
        </View>
      </View>
    );
  }

  const { Svg, Rect, Ellipse, Circle, Path } = require('react-native-svg');

  return (
    <View style={[styles.container, style]}>
      <Svg width="100%" height="100%" viewBox="0 0 400 900" preserveAspectRatio="xMidYMid slice" style={StyleSheet.absoluteFill}>
        {isDark ? (
          <>
            <Rect width="400" height="900" fill="#1A2A3A"/>
            <Ellipse cx="200" cy="950" rx="320" ry="240" fill="#1E3A5A" opacity="0.6"/>
            <Ellipse cx="200" cy="720" rx="240" ry="160" fill="#163020" opacity="0.7"/>
            <Path d="M0 580 Q100 520 200 550 Q300 580 400 540 L400 900 L0 900Z" fill="#163020" opacity="0.6"/>
            <Path d="M0 700 Q160 670 280 685 Q340 692 400 675 L400 900 L0 900Z" fill="#0E2014" opacity="0.8"/>
            <Circle cx="320" cy="110" r="36" fill="#F5F0C0" opacity="0.45"/>
            <Circle cx="60" cy="80" r="3" fill="white" opacity="0.7"/>
            <Circle cx="340" cy="40" r="3" fill="white" opacity="0.6"/>
          </>
        ) : (
          <>
            <Rect width="400" height="900" fill="#B8D4E8"/>
            <Ellipse cx="200" cy="950" rx="320" ry="240" fill="#7BA7C4" opacity="0.5"/>
            <Ellipse cx="200" cy="720" rx="240" ry="160" fill="#6B9E7E" opacity="0.6"/>
            <Path d="M0 580 Q100 520 200 550 Q300 580 400 540 L400 900 L0 900Z" fill="#5A8C6E" opacity="0.5"/>
            <Path d="M0 700 Q160 670 280 685 Q340 692 400 675 L400 900 L0 900Z" fill="#3D6B4F" opacity="0.7"/>
            <Circle cx="80" cy="120" r="60" fill="#F5E87A" opacity="0.35"/>
            <Ellipse cx="140" cy="200" rx="70" ry="36" fill="white" opacity="0.25"/>
          </>
        )}
      </Svg>
      <View style={[StyleSheet.absoluteFill, { backgroundColor: overlayColor }]} />
      <View style={styles.content}>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, position: 'relative' },
  content: { flex: 1 },
});