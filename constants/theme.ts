/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import { Platform } from 'react-native';

// Solo Leveling System Theme Colors
const tintColorLight = '#0a7ea4';
const tintColorDark = '#00D9FF'; // Neon cyan (Solo Leveling system color)

export const Colors = {
  light: {
    text: '#11181C',
    background: '#fff',
    tint: tintColorLight,
    icon: '#687076',
    tabIconDefault: '#687076',
    tabIconSelected: tintColorLight,
    xp: '#FFD700', // Gold
    accent: '#39FF14', // Neon green
    card: '#F5F5F5',
    border: '#E0E0E0',
  },
  dark: {
    text: '#E0E0E0', // Light gray text
    background: '#000000', // Pure black (Solo Leveling style)
    tint: tintColorDark, // Neon cyan
    icon: '#6B7280',
    tabIconDefault: '#6B7280',
    tabIconSelected: tintColorDark,
    xp: '#FFD700', // Gold for XP
    accent: '#00D9FF', // Neon cyan accent
    systemBlue: '#00D9FF', // System blue
    systemPurple: '#9D4EDD', // System purple
    card: '#0A0A0A', // Very dark card
    border: '#1A1A1A', // Dark border
    borderGlow: '#00D9FF33', // Glowing border effect
    progressBg: '#1A1A1A', // Progress bar background
  },
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
