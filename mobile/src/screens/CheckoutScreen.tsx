import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useDispatch, useSelector } from 'react-redux';
import { authApi, ordersApi } from '../api/services';
import { Button, Card, Input, SectionHeader } from '../components/ui';
import { clearCart } from '../store/cartSlice';
import type { RootState } from '../store';
import type { Address } from '../types';
import { colors, radii, spacing } from '../theme/colors';
import { fonts, typeScale } from '../theme/typography';
import type { RootStackParamList } from '../navigation/types';

const COMMISSION_RATE = 0.08;
const DELIVERY_FEE = 150;

export default function CheckoutScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const dispatch = useDispatch();
  const cart = useSelector((s: RootState) => s.cart.cart);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    authApi.addresses().then(({ data }) => {
      const list = Array.isArray(data) ? data : [];
      setAddresses(list);
      const defaultAddr = list.find((a) => a.is_default) || list[0];
      if (defaultAddr) setSelectedAddressId(defaultAddr.id);
    }).catch(() => {});
  }, []);

  const subtotal = parseFloat(cart?.subtotal || '0');
  const commission = Math.round(subtotal * COMMISSION_RATE * 100) / 100;
  const deliveryFee = DELIVERY_FEE;
  const total = subtotal + commission + deliveryFee;

  const placeOrder = async () => {
    if (!selectedAddressId) {
      Alert.alert('Address required', 'Please add a delivery address in your account.');
      return;
    }
    setLoading(true);
    try {
      const { data } = await ordersApi.create({ address_id: selectedAddressId, notes });
      dispatch(clearCart());
      navigation.replace('OrderDetail', { orderId: data.id });
    } catch {
      Alert.alert('Error', 'Could not place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <SectionHeader title="Checkout" subtitle="Review your order and delivery details" />

      <Text style={styles.sectionLabel}>Delivery address</Text>
      {addresses.map((addr) => {
        const selected = selectedAddressId === addr.id;
        return (
          <PressableAddress
            key={addr.id}
            selected={selected}
            label={addr.label}
            street={addr.street}
            city={addr.city}
            onPress={() => setSelectedAddressId(addr.id)}
          />
        );
      })}

      <Input label="Order notes" placeholder="Optional delivery instructions" value={notes} onChangeText={setNotes} />

      <Text style={styles.sectionLabel}>Fee breakdown</Text>
      <Card>
        <FeeRow label="Items subtotal" value={`${subtotal.toFixed(2)} ETB`} />
        <FeeRow label={`Commission (${COMMISSION_RATE * 100}%)`} value={`${commission.toFixed(2)} ETB`} />
        <FeeRow label="Delivery fee" value={`${deliveryFee.toFixed(2)} ETB`} />
        <View style={styles.divider} />
        <FeeRow label="Total" value={`${total.toFixed(2)} ETB`} bold />
      </Card>

      <View style={styles.paymentBox}>
        <Ionicons name="wallet-outline" size={20} color={colors.textSecondary} />
        <Text style={styles.paymentNote}>Pay on delivery — Chapa payments coming in Phase 2</Text>
      </View>

      <View style={styles.secure}>
        <Ionicons name="lock-closed" size={16} color={colors.success} />
        <Text style={styles.secureText}>Secure checkout</Text>
      </View>

      <Button title="Place Order" icon="checkmark-circle-outline" onPress={placeOrder} loading={loading} />
    </ScrollView>
  );
}

function PressableAddress({
  selected,
  label,
  street,
  city,
  onPress,
}: {
  selected: boolean;
  label: string;
  street: string;
  city: string;
  onPress: () => void;
}) {
  return (
    <Button
      title={`${label}: ${street}, ${city}`}
      variant={selected ? 'primary' : 'outline'}
      onPress={onPress}
      style={styles.addressBtn}
      icon={selected ? 'radio-button-on' : 'radio-button-off'}
    />
  );
}

function FeeRow({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <View style={styles.feeRow}>
      <Text style={[styles.feeLabel, bold && styles.bold]}>{label}</Text>
      <Text style={[styles.feeValue, bold && styles.bold]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md, paddingBottom: spacing.xxl },
  sectionLabel: {
    fontFamily: fonts.heading,
    fontSize: typeScale.base,
    color: colors.primary,
    marginBottom: spacing.sm,
    marginTop: spacing.md,
  },
  addressBtn: { marginBottom: spacing.sm },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.sm },
  feeRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
  feeLabel: { fontFamily: fonts.body, color: colors.textSecondary, fontSize: typeScale.sm },
  feeValue: { fontFamily: fonts.bodyMedium, color: colors.text, fontSize: typeScale.sm },
  bold: { fontFamily: fonts.headingBold, color: colors.primary, fontSize: typeScale.lg },
  paymentBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radii.md,
  },
  paymentNote: { fontFamily: fonts.body, fontSize: typeScale.sm, color: colors.textSecondary, flex: 1 },
  secure: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginVertical: spacing.md },
  secureText: { fontFamily: fonts.bodyMedium, color: colors.success },
});
