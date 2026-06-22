import React, { useCallback, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { cartApi } from '../api/services';
import { loadCartCache } from '../utils/cartStorage';
import { Button, Card } from '../components/ui';
import { EmptyState } from '../components/EmptyState';
import { setCart } from '../store/cartSlice';
import type { RootState } from '../store';
import { colors, radii, spacing } from '../theme/colors';
import { fonts, typeScale } from '../theme/typography';

export default function CartScreen() {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const cart = useSelector((s: RootState) => s.cart.cart);
  const user = useSelector((s: RootState) => s.auth.user);
  const [loading, setLoading] = useState(false);

  const loadCart = async () => {
    if (user?.role !== 'buyer') return;
    try {
      const { data } = await cartApi.get();
      dispatch(setCart(data));
    } catch {
      const cached = await loadCartCache();
      dispatch(setCart(cached));
    }
  };

  useFocusEffect(useCallback(() => { loadCart(); }, [user]));

  const updateQty = async (productId: number, quantity: number) => {
    setLoading(true);
    try {
      const { data } = await cartApi.updateItem(productId, quantity);
      dispatch(setCart(data));
    } catch {
      Alert.alert('Error', 'Could not update cart.');
    } finally {
      setLoading(false);
    }
  };

  if (user?.role !== 'buyer') {
    return (
      <View style={styles.container}>
        <EmptyState icon="cart-outline" title="Buyer account required" message="Sign in as a buyer to use the cart." />
      </View>
    );
  }

  const items = cart?.items ?? [];

  return (
    <View style={styles.container}>
      <FlatList
        data={items}
        keyExtractor={(item) => String(item.id)}
        ListEmptyComponent={
          <EmptyState icon="cart-outline" title="Your cart is empty" message="Browse the catalog and add items to get started." />
        }
        renderItem={({ item }) => (
          <Card style={styles.item}>
            <Text style={styles.itemTitle}>{item.product.title}</Text>
            <Text style={styles.itemSeller}>{item.product.seller_name}</Text>
            <Text style={styles.itemPrice}>{item.unit_price} ETB each</Text>
            {item.negotiated_price && (
              <View style={styles.negotiatedRow}>
                <Ionicons name="checkmark-circle" size={14} color={colors.success} />
                <Text style={styles.negotiated}>Negotiated price applied</Text>
              </View>
            )}
            <View style={styles.itemFooter}>
              <View style={styles.qtyRow}>
                <Pressable
                  style={styles.qtyBtn}
                  onPress={() => updateQty(item.product.id, item.quantity - 1)}
                  accessibilityLabel="Decrease quantity"
                >
                  <Ionicons name="remove" size={20} color={colors.primary} />
                </Pressable>
                <Text style={styles.qty}>{item.quantity}</Text>
                <Pressable
                  style={styles.qtyBtn}
                  onPress={() => updateQty(item.product.id, item.quantity + 1)}
                  accessibilityLabel="Increase quantity"
                >
                  <Ionicons name="add" size={20} color={colors.primary} />
                </Pressable>
              </View>
              <Text style={styles.lineTotal}>{item.line_total} ETB</Text>
            </View>
          </Card>
        )}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />
      {items.length > 0 && (
        <View style={styles.footer}>
          <View style={styles.subtotalRow}>
            <Text style={styles.subtotalLabel}>Subtotal</Text>
            <Text style={styles.subtotal}>{cart?.subtotal} ETB</Text>
          </View>
          <Button title="Proceed to Checkout" icon="card-outline" onPress={() => navigation.navigate('Checkout' as never)} loading={loading} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  list: { padding: spacing.md, flexGrow: 1, paddingBottom: spacing.md },
  item: { marginBottom: spacing.sm },
  itemTitle: { fontFamily: fonts.bodyBold, fontSize: typeScale.base, color: colors.text },
  itemSeller: { fontFamily: fonts.body, fontSize: typeScale.sm, color: colors.textSecondary, marginTop: 2 },
  itemPrice: { fontFamily: fonts.bodyMedium, fontSize: typeScale.sm, color: colors.accent, marginTop: 4 },
  negotiatedRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  negotiated: { fontFamily: fonts.body, fontSize: typeScale.xs, color: colors.success },
  itemFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.md },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  qtyBtn: {
    width: 44,
    height: 44,
    borderRadius: radii.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  qty: { fontFamily: fonts.bodyBold, fontSize: typeScale.base, minWidth: 28, textAlign: 'center' },
  lineTotal: { fontFamily: fonts.headingBold, fontSize: typeScale.lg, color: colors.primary },
  footer: {
    padding: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
    gap: spacing.sm,
  },
  subtotalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  subtotalLabel: { fontFamily: fonts.body, fontSize: typeScale.base, color: colors.textSecondary },
  subtotal: { fontFamily: fonts.headingBold, fontSize: typeScale.xl, color: colors.primary },
});
