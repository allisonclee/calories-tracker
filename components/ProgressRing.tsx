import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

interface ProgressRingProps {
  current: number;
  goal: number;
  label: string;
  color: string;
  size?: number;
  strokeWidth?: number;
  showRemaining?: boolean;
  unit?: string;
}

export function ProgressRing({
  current,
  goal,
  label,
  color,
  size = 70,
  strokeWidth = 6,
  showRemaining = false,
  unit = '',
}: ProgressRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const percentage = goal > 0 ? Math.min(current / goal, 1) : 0;
  const strokeDashoffset = circumference * (1 - percentage);
  const isOver = current > goal;
  const remaining = goal - current;
  const activeColor = isOver ? '#FF453A' : color;

  return (
    <View style={[styles.container, { width: size }]}>
      <Svg width={size} height={size}>
        {/* Background track */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={activeColor + '20'}
          strokeWidth={strokeWidth}
          fill="none"
        />
        {/* Progress arc */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={activeColor}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={`${circumference}`}
          strokeDashoffset={isOver ? 0 : strokeDashoffset}
          strokeLinecap="round"
          rotation="-90"
          origin={`${size / 2}, ${size / 2}`}
        />
      </Svg>
      <View style={[styles.innerContent, { width: size, height: size }]}>
        {showRemaining ? (
          <>
            <Text style={[styles.bigValue, { color: activeColor }]}>
              {isOver ? `+${Math.round(Math.abs(remaining))}` : Math.round(remaining)}
            </Text>
            <Text style={[styles.bigUnit, { color: activeColor + '99' }]}>
              {isOver ? 'over' : 'left'}
            </Text>
          </>
        ) : (
          <>
            <Text style={[styles.smallValue, { color: activeColor, fontSize: size > 80 ? 16 : 14 }]}>
              {Math.round(current)}
            </Text>
            <Text style={[styles.smallUnit, { color: activeColor + '99' }]}>{unit}</Text>
          </>
        )}
      </View>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  innerContent: {
    position: 'absolute',
    top: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bigValue: {
    fontSize: 26,
    fontWeight: '800',
  },
  bigUnit: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: -2,
  },
  smallValue: {
    fontWeight: '700',
  },
  smallUnit: {
    fontSize: 10,
    fontWeight: '600',
    marginTop: -2,
  },
  label: {
    marginTop: 6,
    fontSize: 12,
    color: '#888',
    fontWeight: '600',
  },
});
