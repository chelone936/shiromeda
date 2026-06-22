import React from 'react';
import { Pressable, StyleSheet, TextInput, TextInputProps, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii, shadows, spacing } from '../theme/colors';
import { fonts, typeScale } from '../theme/typography';

interface SearchBarProps extends TextInputProps {
  onSearch?: () => void;
}

export function SearchBar({ onSearch, style, ...props }: SearchBarProps) {
  return (
    <View style={[styles.wrap, shadows.soft]}>
      <Ionicons name="search" size={20} color={colors.textSecondary} style={styles.icon} />
      <TextInput
        style={[styles.input, style]}
        placeholderTextColor={colors.textSecondary}
        returnKeyType="search"
        onSubmitEditing={onSearch}
        accessibilityLabel="Search products"
        {...props}
      />
      {props.value ? (
        <Pressable
          onPress={() => props.onChangeText?.('')}
          hitSlop={12}
          accessibilityLabel="Clear search"
        >
          <Ionicons name="close-circle" size={20} color={colors.textSecondary} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    minHeight: 52,
  },
  icon: { marginRight: spacing.sm },
  input: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: typeScale.base,
    color: colors.text,
    paddingVertical: spacing.sm,
  },
});
