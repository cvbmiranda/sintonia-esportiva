import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTema } from '../../theme/ThemeContext';
import { borders, fonts, spacing, sportRadii } from '../../theme/tokens';

export interface BadgeProps {
  label: string;
  color?: string;
  style?: StyleProp<ViewStyle>;
}

export function Badge({ label, color, style }: BadgeProps) {
  const tema = useTema();
  const corDestaque = color ?? tema.accent;

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: tema.surfaceAlt,
          borderColor: corDestaque,
        },
        style,
      ]}
    >
      <Text style={[styles.text, { color: corDestaque }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs,
    borderRadius: sportRadii.xs,
    borderWidth: borders.regular,
  },
  text: {
    fontFamily: fonts.bold,
    fontSize: 13,
    lineHeight: 16,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
});
