/**
 * Pastel-themed color scheme for SheSecure app
 * Colors are designed to be calming and user-friendly
 */

import { Platform } from 'react-native';

// Pastel color palette
const pastelPink = '#FFD6E8';
const pastelLavender = '#E6D9F5';
const pastelMint = '#D4F4E8';
const pastelPeach = '#FFE5D4';
const pastelBlue = '#D4E6F7';
const softPink = '#FFB3D1';
const softPurple = '#C8A8E9';
const softMint = '#A8E6CF';
const softCoral = '#FFB3A7';
const softBlue = '#A8D5E2';

const tintColorLight = '#C8A8E9'; // Soft purple
const tintColorDark = '#E6D9F5'; // Pastel lavender

export const Colors = {
  light: {
    text: '#4A4A4A',
    background: '#FFF9FC', // Very light pink-white
    tint: tintColorLight,
    icon: '#8B7FA8',
    tabIconDefault: '#B8B8B8',
    tabIconSelected: tintColorLight,
    primary: softPink,
    secondary: softPurple,
    accent: softMint,
    success: softMint,
    warning: softCoral,
    error: '#FF8A95',
    card: '#FFFFFF',
    border: '#F0E6F0',
    sos: '#FF6B6B', // Bright red for SOS button
    deviceConnected: softMint,
    deviceDisconnected: '#FFB3B3',
    hotspotHigh: '#FFB3B3',
    hotspotMedium: '#FFD9B3',
    hotspotLow: softMint,
  },
  dark: {
    text: '#F5F5F5',
    background: '#2A1F2E',
    tint: tintColorDark,
    icon: '#C8B8D8',
    tabIconDefault: '#8B7FA8',
    tabIconSelected: tintColorDark,
    primary: '#D4A5C8',
    secondary: '#B8A5D4',
    accent: '#A5D4C8',
    success: '#A5D4C8',
    warning: '#D4B8A5',
    error: '#FF8A95',
    card: '#3A2F3E',
    border: '#4A3F4E',
    sos: '#FF6B6B',
    deviceConnected: '#A5D4C8',
    deviceDisconnected: '#D4A5A5',
    hotspotHigh: '#D4A5A5',
    hotspotMedium: '#D4B8A5',
    hotspotLow: '#A5D4C8',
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
