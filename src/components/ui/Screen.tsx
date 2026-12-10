import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ThemeProvider, useTema } from '../../theme/ThemeContext';
import { borders, spacing, type TemaId } from '../../theme/tokens';
import { CourtBackground } from './CourtBackground';
import { SplitCourtBackground } from './SplitCourtBackground';

export interface ScreenProps {
  children: ReactNode;
  scroll?: boolean;
  style?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
  footer?: ReactNode;
  tema?: TemaId;
  fundo?: 'tema' | 'duplo';
}

function ScreenContent({
  children,
  scroll = false,
  style,
  contentContainerStyle,
  footer,
  fundo = 'tema',
}: Omit<ScreenProps, 'tema'>) {
  const tema = useTema();

  return (
    <View style={[styles.root, { backgroundColor: tema.bg }]}>
      {fundo === 'duplo' ? (
        <SplitCourtBackground />
      ) : (
        <CourtBackground tema={tema} />
      )}
      <SafeAreaView style={[styles.safeArea, style]} edges={['top', 'right', 'bottom', 'left']}>
        <StatusBar style={tema.statusBarStyle} />
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View style={styles.frame}>
            {scroll ? (
              <ScrollView
                style={styles.flex}
                contentContainerStyle={[styles.scrollContent, contentContainerStyle]}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
              >
                {children}
              </ScrollView>
            ) : (
              <View style={[styles.body, contentContainerStyle]}>{children}</View>
            )}
            {footer ? (
              <View
                style={[
                  styles.footer,
                  {
                    backgroundColor: tema.bg,
                    borderTopColor: tema.borderMuted,
                  },
                ]}
              >
                {footer}
              </View>
            ) : null}
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

export function Screen({ tema, ...props }: ScreenProps) {
  if (tema) {
    return (
      <ThemeProvider tema={tema}>
        <ScreenContent {...props} />
      </ThemeProvider>
    );
  }

  return <ScreenContent {...props} />;
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  frame: {
    flex: 1,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
  },
  body: {
    flex: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
  },
  footer: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm + 2,
    paddingBottom: spacing.md,
    borderTopWidth: borders.regular,
  },
});
