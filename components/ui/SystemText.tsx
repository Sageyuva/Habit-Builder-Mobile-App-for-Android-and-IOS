import React from 'react';
import { Text, StyleSheet, TextProps } from 'react-native';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface SystemTextProps extends TextProps {
  variant?: 'title' | 'heading' | 'body' | 'caption' | 'system';
  color?: 'primary' | 'secondary' | 'accent' | 'xp' | 'default';
  children: React.ReactNode;
}

export function SystemText({
  variant = 'body',
  color = 'default',
  style,
  children,
  ...props
}: SystemTextProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'dark'];

  const getColor = () => {
    switch (color) {
      case 'primary':
        return colors.tint;
      case 'accent':
        return colors.accent;
      case 'xp':
        return colors.xp;
      case 'secondary':
        return colors.icon;
      default:
        return colors.text;
    }
  };

  const variantStyles = {
    title: styles.title,
    heading: styles.heading,
    body: styles.body,
    caption: styles.caption,
    system: styles.system,
  };

  return (
    <Text
      style={[
        variantStyles[variant],
        { color: getColor() },
        style,
      ]}
      {...props}
    >
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 42,
    fontWeight: '900',
    letterSpacing: 2,
    fontFamily: 'monospace',
  },
  heading: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  body: {
    fontSize: 16,
    fontWeight: '500',
    letterSpacing: 0.3,
  },
  caption: {
    fontSize: 12,
    fontWeight: '500',
    letterSpacing: 0.5,
    opacity: 0.7,
  },
  system: {
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 1,
    fontFamily: 'monospace',
  },
});

