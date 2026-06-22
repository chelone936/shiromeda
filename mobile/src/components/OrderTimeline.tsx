import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { OrderStatusHistory } from '../types';
import { colors, radii, spacing } from '../theme/colors';
import { fonts, typeScale } from '../theme/typography';

const STATUS_LABELS: Record<string, string> = {
  placed: 'Placed',
  confirmed: 'Confirmed',
  shipped: 'Shipped',
  delivered: 'Delivered',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

const STEP_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  placed: 'receipt-outline',
  confirmed: 'checkmark-circle-outline',
  shipped: 'airplane-outline',
  delivered: 'home-outline',
};

interface OrderTimelineProps {
  history: OrderStatusHistory[];
  currentStatus: string;
}

export function OrderTimeline({ history, currentStatus }: OrderTimelineProps) {
  const steps = ['placed', 'confirmed', 'shipped', 'delivered'];
  const currentIndex = steps.indexOf(currentStatus);

  return (
    <View style={styles.container}>
      {steps.map((step, index) => {
        const done = currentIndex >= index || history.some((h) => h.status === step);
        const active = currentStatus === step;
        const entry = history.find((h) => h.status === step);
        return (
          <View key={step} style={styles.step}>
            <View style={styles.track}>
              <View style={[styles.dot, done && styles.dotDone, active && styles.dotActive]}>
                {done ? <Ionicons name="checkmark" size={12} color={colors.textOnPrimary} /> : null}
              </View>
              {index < steps.length - 1 && <View style={[styles.line, done && styles.lineDone]} />}
            </View>
            <View style={styles.stepContent}>
              <View style={styles.stepHeader}>
                <Ionicons name={STEP_ICONS[step]} size={16} color={done ? colors.accent : colors.textSecondary} />
                <Text style={[styles.stepLabel, done && styles.stepLabelDone]}>{STATUS_LABELS[step]}</Text>
              </View>
              {entry?.note ? <Text style={styles.note}>{entry.note}</Text> : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  step: { flexDirection: 'row', minHeight: 56 },
  track: { alignItems: 'center', marginRight: spacing.md, width: 24 },
  dot: {
    width: 24,
    height: 24,
    borderRadius: radii.full,
    backgroundColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotDone: { backgroundColor: colors.accent },
  dotActive: { borderWidth: 3, borderColor: colors.goldSoft },
  line: { width: 2, flex: 1, backgroundColor: colors.border, marginVertical: 4 },
  lineDone: { backgroundColor: colors.accent },
  stepContent: { flex: 1, paddingBottom: spacing.md },
  stepHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  stepLabel: { fontFamily: fonts.body, fontSize: typeScale.sm, color: colors.textSecondary },
  stepLabelDone: { fontFamily: fonts.bodyBold, color: colors.text },
  note: { fontFamily: fonts.body, fontSize: typeScale.xs, color: colors.textSecondary, marginTop: 4, marginLeft: 24 },
});
