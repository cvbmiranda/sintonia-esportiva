import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useTema } from '../../theme/ThemeContext';
import {
  borders,
  fonts,
  hardShadow,
  spacing,
  sportRadii,
} from '../../theme/tokens';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

export interface ButtonProps extends Omit<PressableProps, 'style' | 'children'> {
  label: string;
  variant?: ButtonVariant;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function Button({
  label,
  variant = 'primary',
  fullWidth = false,
  disabled = false,
  style,
  ...rest
}: ButtonProps) {
  const tema = useTema();
  const temSombra = !disabled && variant !== 'ghost';

  const flatStyle = StyleSheet.flatten(style) ?? {};
  const {
    flex,
    width,
    alignSelf,
    margin,
    marginTop,
    marginBottom,
    marginLeft,
    marginRight,
    marginHorizontal,
    marginVertical,
    ...faceStyle
  } = flatStyle;

  const wrapperLayout: ViewStyle = {
    ...(flex !== undefined ? { flex } : null),
    ...(width !== undefined ? { width } : null),
    ...(alignSelf !== undefined ? { alignSelf } : null),
    ...(margin !== undefined ? { margin } : null),
    ...(marginTop !== undefined ? { marginTop } : null),
    ...(marginBottom !== undefined ? { marginBottom } : null),
    ...(marginLeft !== undefined ? { marginLeft } : null),
    ...(marginRight !== undefined ? { marginRight } : null),
    ...(marginHorizontal !== undefined ? { marginHorizontal } : null),
    ...(marginVertical !== undefined ? { marginVertical } : null),
  };

  let backgroundColor: string;
  let borderColor: string;
  let textColor: string;
  let borderWidth: number = borders.thick;

  if (disabled) {
    backgroundColor = tema.surfaceAlt;
    borderColor = tema.borderMuted;
    textColor = tema.textSecondary;
    borderWidth = variant === 'ghost' ? borders.regular : borders.thick;
  } else {
    switch (variant) {
      case 'primary':
        backgroundColor = tema.accent;
        borderColor = tema.border;
        textColor = tema.textOnAccent;
        break;
      case 'secondary':
        backgroundColor = tema.surface;
        borderColor = tema.border;
        textColor = tema.textPrimary;
        break;
      case 'danger':
        backgroundColor = tema.danger;
        borderColor = tema.border;
        textColor = '#FFFFFF';
        break;
      case 'ghost':
        backgroundColor = tema.surfaceAlt;
        borderColor = tema.borderMuted;
        textColor = tema.textPrimary;
        borderWidth = borders.regular;
        break;
    }
  }

  return (
    <View
      style={[
        styles.wrapper,
        fullWidth && styles.fullWidth,
        temSombra && styles.wrapperWithShadow,
        wrapperLayout,
      ]}
    >
      {temSombra ? (
        <View
          pointerEvents="none"
          style={[
            styles.shadowLayer,
            { backgroundColor: tema.shadow },
          ]}
        />
      ) : null}

      <Pressable
        accessibilityRole="button"
        disabled={disabled}
        style={({ pressed }) => [
          styles.face,
          {
            backgroundColor,
            borderColor,
            borderWidth,
          },
          faceStyle,
          pressed && !disabled && styles.pressedFace,
        ]}
        {...rest}
      >
        <Text style={[styles.label, { color: textColor }]} numberOfLines={1}>
          {label}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
  },
  fullWidth: {
    width: '100%',
  },
  wrapperWithShadow: {
    paddingRight: hardShadow.md.x,
    paddingBottom: hardShadow.md.y,
  },
  shadowLayer: {
    position: 'absolute',
    top: hardShadow.md.y,
    left: hardShadow.md.x,
    right: 0,
    bottom: 0,
    borderRadius: sportRadii.xs,
  },
  face: {
    minHeight: 50,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 4,
    borderRadius: sportRadii.xs,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressedFace: {
    transform: [{ translateX: 3 }, { translateY: 3 }],
  },
  label: {
    fontFamily: fonts.extraBold,
    fontSize: 18,
    lineHeight: 22,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
});
