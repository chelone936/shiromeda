import React, { useCallback, useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSelector } from 'react-redux';
import { ordersApi, unwrapList } from '../api/services';
import { EmptyState } from '../components/EmptyState';
import type { RootState } from '../store';
import type { Order } from '../types';
import { colors, radii, shadows, spacing } from '../theme/colors';
import { fonts, typeScale } from '../theme/typography';
import type { RootStackParamList } from '../navigation/types';

const STATUS_CONFIG: Record<string, { color: string; bg: string; icon: keyof typeof Ionicons.glyphMap }> = {
  placed: { color: colors.gold, bg: colors.goldSoft, icon: 'time-outline' },
  confirmed: { color: colors.accent, bg: '#FDEEE6', icon: 'checkmark-circle-outline' },
  shipped: { color: colors.primary, bg: colors.surfaceMuted, icon: 'airplane-outline' },
  delivered: { color: colors.success, bg: colors.successSoft, icon: 'cube-outline' },
  completed: { color: colors.success, bg: colors.successSoft, icon: 'checkmark-done-outline' },
  cancelled: { color: colors.error, bg: colors.errorSoft, icon: 'close-circle-outline' },
};

export default function OrdersScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const user = useSelector((s: RootState) => s.auth.user);
  const [orders, setOrders] = useState<Order[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    const { data } = await ordersApi.list();
    setOrders(unwrapList(data));
  };

  useFocusEffect(useCallback(() => { load(); }, []));

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  return (
    <View style={styles.container}>
      {user?.role === 'seller' && (
        <Pressable style={styles.sellerBanner} onPress={() => navigation.navigate('SellerOffers')}>
          <Ionicons name="chatbubbles-outline" size={20} color={colors.primary} />
          <Text style={styles.sellerLinkText}>View incoming offers</Text>
          <Ionicons name="chevron-forward" size={18} color={colors.primary} />
        </Pressable>
      )}
      <FlatList
        data={orders}
        keyExtractor={(item) => String(item.id)}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} />}
        ListEmptyComponent={
          <EmptyState icon="cube-outline" title="No orders yet" message="Your order history will appear here." />
        }
        renderItem={({ item }) => {
          const cfg = STATUS_CONFIG[item.status] || STATUS_CONFIG.placed;
          return (
            <Pressable
              style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
              onPress={() => navigation.navigate('OrderDetail', { orderId: item.id })}
            >
              <View style={styles.cardHeader}>
                <Text style={styles.orderId}>Order #{item.id}</Text>
                <View style={[styles.statusPill, { backgroundColor: cfg.bg }]}>
                  <Ionicons name={cfg.icon} size={12} color={cfg.color} />
                  <Text style={[styles.status, { color: cfg.color }]}>{item.status.toUpperCase()}</Text>
                </View>
              </View>
              <Text style={styles.total}>{item.total} ETB</Text>
              <Text style={styles.date}>{new Date(item.created_at).toLocaleDateString()}</Text>
              <Text style={styles.items} numberOfLines={2}>{item.items.map((i) => i.product_title).join(', ')}</Text>
            </Pressable>
          );
        }}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  sellerBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    backgroundColor: colors.goldSoft,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  sellerLinkText: { fontFamily: fonts.bodyBold, color: colors.primary, flex: 1 },
  list: { padding: spacing.md, paddingBottom: spacing.xl },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.soft,
  },
  cardPressed: { opacity: 0.92 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
  orderId: { fontFamily: fonts.heading, fontSize: typeScale.base, color: colors.primary },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.full,
  },
  status: { fontFamily: fonts.bodyBold, fontSize: 10 },
  total: { fontFamily: fonts.headingBold, fontSize: typeScale.lg, color: colors.accent },
  date: { fontFamily: fonts.body, fontSize: typeScale.xs, color: colors.textSecondary, marginTop: 2 },
  items: { fontFamily: fonts.body, fontSize: typeScale.sm, color: colors.text, marginTop: spacing.sm, lineHeight: 20 },
});
