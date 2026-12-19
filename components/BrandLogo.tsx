import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

interface BrandLogoProps {
  size?: number;
  withFrame?: boolean;
}

export function BrandLogo({ size = 44, withFrame = true }: BrandLogoProps) {
  const iconSize = withFrame ? size * 0.62 : size;
  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderRadius: size * 0.28,
        },
        withFrame && styles.frame,
      ]}
    >
      <Svg width={iconSize} height={iconSize} viewBox="0 0 64 64" fill="none">
        <Defs>
          <LinearGradient id="gfBolt" x1="12" y1="8" x2="54" y2="56" gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor="#DDFD6A" />
            <Stop offset="1" stopColor="#A6D91C" />
          </LinearGradient>
        </Defs>
        {/* Left dumbbell plates */}
        <Rect x="4" y="21" width="6" height="22" rx="3" fill="url(#gfBolt)" />
        <Rect x="12" y="15" width="7" height="34" rx="3.5" fill="url(#gfBolt)" />
        {/* Center kinetic lightning bar */}
        <Path
          d="M21 29H30L33 17L41 31H35L32 47L26 35H21V29Z"
          fill="#FAFAFA"
        />
        {/* Right dumbbell plates */}
        <Rect x="45" y="15" width="7" height="34" rx="3.5" fill="url(#gfBolt)" />
        <Rect x="54" y="21" width="6" height="22" rx="3" fill="url(#gfBolt)" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  frame: {
    backgroundColor: '#131319',
    borderWidth: 1,
    borderColor: 'rgba(200, 245, 66, 0.35)',
  },
});
