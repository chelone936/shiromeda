import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  PressableProps,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii, shadows, spacing } from '../theme/colors';
import { fonts, typeScale } from '../theme/typography';

interface ButtonProps extends Omit<PressableProps, 'style'> {
  title: string;
  variant?: 'primary' | 'secondary' | 'accent' | 'outline' | 'ghost';
  loading?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
  style?: StyleProp<ViewStyle>;
}

export function Button({
  title,
  variant = 'primary',
  loading,
  disabled,
  icon,
  style,
  ...props
}: ButtonProps) {
  const variantStyles = {
    primary: { btn: styles.primary, text: styles.primaryText, spinner: colors.textOnPrimary },
    secondary: { btn: styles.secondary, text: styles.secondaryText, spinner: colors.textOnAccent },
    accent: { btn: styles.accent, text: styles.accentText, spinner: colors.primary },
    outline: { btn: styles.outline, text: styles.outlineText, spinner: colors.primary },
    ghost: { btn: styles.ghost, text: styles.ghostText, spinner: colors.primary },
  }[variant];

  return (
    <Pressable
      style={({ pressed }) => [
        styles.button,
        variantStyles.btn,
        pressed && styles.pressed,
        (disabled || loading) && styles.disabled,
        style,
      ]}
      disabled={disabled || loading}
      accessibilityRole="button"
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={variantStyles.spinner} />
      ) : (
        <View style={styles.buttonInner}>
          {icon ? <Ionicons name={icon} size={18} color={variantStyles.text.color as string} /> : null}
          <Text style={[styles.buttonText, variantStyles.text]}>{title}</Text>
        </View>
      )}
    </Pressable>
  );
}

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
}

export function Input({ label, error, style, ...props }: InputProps) {
  return (
    <View style={styles.inputWrap}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <TextInput
        style={[styles.input, error && styles.inputError, style]}
        placeholderTextColor={colors.textSecondary}
        accessibilityLabel={label || props.placeholder}
        {...props}
      />
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}

interface BadgeProps {
  label: string;
  variant?: 'gold' | 'success' | 'accent' | 'neutral';
  icon?: keyof typeof Ionicons.glyphMap;
}

export function Badge({ label, variant = 'gold', icon }: BadgeProps) {
  const variantStyle = {
    gold: { bg: colors.goldSoft, text: colors.primary, border: colors.gold },
    success: { bg: colors.successSoft, text: colors.success, border: colors.success },
    accent: { bg: '#FDEEE6', text: colors.accent, border: colors.accent },
    neutral: { bg: colors.surfaceMuted, text: colors.textSecondary, border: colors.border },
  }[variant];

  return (
    <View style={[styles.badge, { backgroundColor: variantStyle.bg, borderColor: variantStyle.border }]}>
      {icon ? <Ionicons name={icon} size={12} color={variantStyle.text} /> : null}
      <Text style={[styles.badgeText, { color: variantStyle.text }]}>{label}</Text>
    </View>
  );
}

export function Card({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function SectionHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {subtitle ? <Text style={styles.sectionSubtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 52,
    minWidth: 44,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    ...shadows.soft,
  },
  buttonInner: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  primary: { backgroundColor: colors.primary },
  secondary: { backgroundColor: colors.accent },
  accent: { backgroundColor: colors.gold },
  outline: {
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.primary,
    shadowOpacity: 0,
    elevation: 0,
  },
  ghost: { backgroundColor: 'transparent', shadowOpacity: 0, elevation: 0 },
  pressed: { opacity: 0.88, transform: [{ scale: 0.98 }] },
  disabled: { opacity: 0.45 },
  buttonText: { fontFamily: fonts.bodyBold, fontSize: typeScale.base },
  primaryText: { color: colors.textOnPrimary },
  secondaryText: { color: colors.textOnAccent },
  accentText: { color: colors.primary },
  outlineText: { color: colors.primary },
  ghostText: { color: colors.primary },
  inputWrap: { marginBottom: spacing.md },
  label: {
    fontFamily: fonts.bodyMedium,
    fontSize: typeScale.sm,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    fontFamily: fonts.body,
    fontSize: typeScale.base,
    color: colors.text,
    minHeight: 52,
  },
  inputError: { borderColor: colors.error },
  errorText: {
    fontFamily: fonts.body,
    fontSize: typeScale.xs,
    color: colors.error,
    marginTop: spacing.xs,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.full,
    borderWidth: 1,
  },
  badgeText: { fontFamily: fonts.bodyBold, fontSize: 11 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  sectionHeader: { marginBottom: spacing.md },
  sectionTitle: {
    fontFamily: fonts.headingBold,
    fontSize: typeScale.xl,
    color: colors.primary,
  },
  sectionSubtitle: {
    fontFamily: fonts.body,
    fontSize: typeScale.sm,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    lineHeight: 20,
  },
});
