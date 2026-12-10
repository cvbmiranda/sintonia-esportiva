import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTema } from '../../theme/ThemeContext';
import { borders, hardShadow, spacing, sportRadii } from '../../theme/tokens';

export interface CardProps {
  children: ReactNode;
  elevated?: boolean;
  semSombra?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function Card({
  children,
  elevated = false,
  semSombra = false,
  style,
}: CardProps) {
  const tema = useTema();
  const flatStyle = StyleSheet.flatten(style) ?? {};

  const {
    flex,
    width,
    maxWidth,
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
    ...(maxWidth !== undefined ? { maxWidth } : null),
    ...(alignSelf !== undefined ? { alignSelf } : null),
    ...(margin !== undefined ? { margin } : null),
    ...(marginTop !== undefined ? { marginTop } : null),
    ...(marginBottom !== undefined ? { marginBottom } : null),
    ...(marginLeft !== undefined ? { marginLeft } : null),
    ...(marginRight !== undefined ? { marginRight } : null),
    ...(marginHorizontal !== undefined ? { marginHorizontal } : null),
    ...(marginVertical !== undefined ? { marginVertical } : null),
  };

  return (
    <View
      style={[
        styles.wrapper,
        !semSombra && styles.wrapperWithShadow,
        wrapperLayout,
      ]}
    >
      {!semSombra ? (
        <View
          pointerEvents="none"
          style={[styles.shadowLayer, { backgroundColor: tema.shadow }]}
        />
      ) : null}

      <View
        style={[
          styles.face,
          {
            backgroundColor: elevated ? tema.surfaceAlt : tema.surface,
            borderColor: tema.border,
          },
          faceStyle,
        ]}
      >
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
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
    borderRadius: sportRadii.sm,
  },
  face: {
    borderWidth: borders.thick,
    borderRadius: sportRadii.sm,
    padding: spacing.md,
  },
});
