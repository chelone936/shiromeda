import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSelector } from 'react-redux';
import { ordersApi } from '../api/services';
import { OrderTimeline } from '../components/OrderTimeline';
import { Button, Card, SectionHeader } from '../components/ui';
import type { RootState } from '../store';
import type { Order } from '../types';
import { colors, radii, spacing } from '../theme/colors';
import { fonts, typeScale } from '../theme/typography';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'OrderDetail'>;

const NEXT_STATUS: Record<string, string> = {
  placed: 'confirmed',
  confirmed: 'shipped',
  shipped: 'delivered',
  delivered: 'completed',
};

export default function OrderDetailScreen({ route }: Props) {
  const { orderId } = route.params;
  const user = useSelector((s: RootState) => s.auth.user);
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);

  const load = () => ordersApi.get(orderId).then(({ data }) => setOrder(data));

  useEffect(() => { load(); }, [orderId]);

  const advanceStatus = async () => {
    if (!order) return;
    const next = NEXT_STATUS[order.status];
    if (!next) return;
    setLoading(true);
    try {
      await ordersApi.updateStatus(orderId, next, `Status updated to ${next}`);
      await load();
    } catch {
      Alert.alert('Error', 'Could not update order status.');
    } finally {
      setLoading(false);
    }
  };

  if (!order) {
    return (
      <View style={styles.loadingWrap}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  const canAdvance = (user?.role === 'seller' || user?.role === 'admin') && NEXT_STATUS[order.status];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <SectionHeader title={`Order #${order.id}`} subtitle={`Status: ${order.status}`} />
      <OrderTimeline history={order.status_history} currentStatus={order.status} />

      <Text style={styles.sectionLabel}>Items</Text>
      {order.items.map((item) => (
        <Card key={item.id} style={styles.item}>
          <Text style={styles.itemTitle}>{item.product_title}</Text>
          <Text style={styles.itemMeta}>{item.quantity} × {item.unit_price} ETB = {item.line_total} ETB</Text>
        </Card>
      ))}

      <Text style={styles.sectionLabel}>Delivery</Text>
      <Card style={styles.deliveryCard}>
        <Ionicons name="location-outline" size={20} color={colors.accent} />
        <Text style={styles.address}>{order.delivery_address}, {order.delivery_city}</Text>
      </Card>

      <Text style={styles.sectionLabel}>Payment summary</Text>
      <Card>
        <SummaryRow label="Subtotal" value={`${order.subtotal} ETB`} />
        <SummaryRow label="Commission" value={`${order.commission} ETB`} />
        <SummaryRow label="Delivery" value={`${order.delivery_fee} ETB`} />
        <View style={styles.divider} />
        <SummaryRow label="Total" value={`${order.total} ETB`} bold />
      </Card>

      {canAdvance && (
        <Button
          title={`Mark as ${NEXT_STATUS[order.status]}`}
          icon="arrow-forward-circle-outline"
          onPress={advanceStatus}
          loading={loading}
          style={styles.advanceBtn}
        />
      )}
    </ScrollView>
  );
}

function SummaryRow({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <View style={styles.summaryRow}>
      <Text style={[styles.summaryLabel, bold && styles.bold]}>{label}</Text>
      <Text style={[styles.summaryValue, bold && styles.bold]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md, paddingBottom: spacing.xxl },
  loadingWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background },
  sectionLabel: {
    fontFamily: fonts.heading,
    fontSize: typeScale.base,
    color: colors.primary,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  item: { marginBottom: spacing.sm },
  itemTitle: { fontFamily: fonts.bodyBold, fontSize: typeScale.base, color: colors.text },
  itemMeta: { fontFamily: fonts.body, fontSize: typeScale.sm, color: colors.textSecondary, marginTop: 4 },
  deliveryCard: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  address: { fontFamily: fonts.body, fontSize: typeScale.sm, color: colors.text, flex: 1, lineHeight: 22 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
  summaryLabel: { fontFamily: fonts.body, fontSize: typeScale.sm, color: colors.textSecondary },
  summaryValue: { fontFamily: fonts.bodyMedium, fontSize: typeScale.sm, color: colors.text },
  bold: { fontFamily: fonts.headingBold, fontSize: typeScale.lg, color: colors.primary },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.sm },
  advanceBtn: { marginTop: spacing.lg },
});
