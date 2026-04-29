import React from 'react';
import { View, StyleSheet, ViewStyle, Text } from 'react-native';
import { COLORS, RADIUS, SHADOW, SPACING } from '../constants/theme';

interface CardProps {
  children: React.ReactNode;
  title?: string;
  style?: ViewStyle;
  headerStyle?: ViewStyle;
  contentStyle?: ViewStyle;
  backgroundColor?: string;
}

export const Card: React.FC<CardProps> = ({ children, title, style, headerStyle, contentStyle, backgroundColor }) => {
  return (
    <View style={[styles.card, SHADOW.light, { backgroundColor: backgroundColor || COLORS.card }, style]}>
      {title && (
        <View style={[styles.header, headerStyle]}>
          <Text style={[styles.title, backgroundColor ? { color: COLORS.white } : null]}>{title}</Text>
        </View>
      )}
      <View style={[styles.content, contentStyle]}>{children}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.md,
    overflow: 'hidden',
  },
  header: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xs,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  content: {
    padding: SPACING.md,
  },
});
