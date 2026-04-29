import React from 'react';
import { View, StyleSheet, StatusBar, ViewStyle, ScrollView, Platform, KeyboardAvoidingView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, SPACING } from '../constants/theme';

interface ContainerProps {
  children: React.ReactNode;
  scrollable?: boolean;
  style?: ViewStyle;
  contentContainerStyle?: ViewStyle;
  safe?: boolean;
  keyboardOffset?: number;
}

export const Container = React.forwardRef<ScrollView, ContainerProps>(({
  children,
  scrollable = true,
  style,
  contentContainerStyle,
  safe = true,
  keyboardOffset = 20,
}, ref) => {
  const Wrapper = safe ? SafeAreaView : View;
  const ContentWrapper = scrollable ? ScrollView : View;

  return (
    <Wrapper style={[styles.wrapper, style]}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.background} />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : keyboardOffset}
      >
        <ContentWrapper
          ref={ref as any}
          style={styles.contentWrapper}
          contentContainerStyle={[
            styles.contentContainer,
            scrollable && { paddingBottom: SPACING.xl * 2 },
            contentContainerStyle,
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ContentWrapper>
      </KeyboardAvoidingView>
    </Wrapper>
  );
});

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  contentWrapper: {
    flex: 1,
  },
  contentContainer: {
    padding: SPACING.md,
    flexGrow: 1,
  },
});
