import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../store/authSlice';
import type { RootState } from '../store';
import { Button, Card } from '../components/ui';
import { colors, radii, spacing } from '../theme/colors';
import { fonts, typeScale } from '../theme/typography';
import type { RootStackParamList } from '../navigation/types';

function MenuItem({
  icon,
  title,
  subtitle,
  onPress,
  accent,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle?: string;
  onPress: () => void;
  accent?: boolean;
}) {
  return (
    <Pressable style={({ pressed }) => [styles.menuItem, pressed && styles.menuPressed]} onPress={onPress}>
      <View style={[styles.menuIcon, accent && styles.menuIconAccent]}>
        <Ionicons name={icon} size={22} color={accent ? colors.accent : colors.primary} />
      </View>
      <View style={styles.menuText}>
        <Text style={styles.menuTitle}>{title}</Text>
        {subtitle ? <Text style={styles.menuSubtitle}>{subtitle}</Text> : null}
      </View>
      <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
    </Pressable>
  );
}

export default function AccountScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const dispatch = useDispatch();
  const user = useSelector((s: RootState) => s.auth.user);

  if (!user) return null;

  const initials = `${user.first_name?.[0] || ''}${user.last_name?.[0] || user.username[0]}`.toUpperCase();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Card style={styles.profile}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <Text style={styles.name}>{user.first_name} {user.last_name}</Text>
        <Text style={styles.username}>@{user.username}</Text>
        <View style={styles.rolePill}>
          <Text style={styles.role}>{user.role}</Text>
        </View>
        {user.role === 'seller' && user.seller_profile && (
          <View style={styles.sellerInfo}>
            <Text style={styles.shop}>{user.seller_profile.shop_name}</Text>
            <Text style={styles.stall}>{user.seller_profile.stall_location}</Text>
            {user.is_verified_seller && (
              <View style={styles.verifiedRow}>
                <Ionicons name="checkmark-circle" size={16} color={colors.success} />
                <Text style={styles.verified}>Verified Seller</Text>
              </View>
            )}
          </View>
        )}
      </Card>

      {user.role === 'seller' && (
        <View style={styles.menuSection}>
          <Text style={styles.menuSectionTitle}>Seller tools</Text>
          <MenuItem icon="grid-outline" title="My Listings" onPress={() => navigation.navigate('MyListings')} />
          <MenuItem icon="chatbubbles-outline" title="Incoming Offers" subtitle="Respond to price negotiations" accent onPress={() => navigation.navigate('SellerOffers')} />
          <MenuItem icon="add-circle-outline" title="Add Product" onPress={() => navigation.navigate('CreateProduct')} />
        </View>
      )}

      {user.role === 'buyer' && (
        <View style={styles.menuSection}>
          <Text style={styles.menuSectionTitle}>Buyer tools</Text>
          <MenuItem icon="calendar-outline" title="Request Custom Pre-order" subtitle="Custom garments from tailors" accent onPress={() => navigation.navigate('PreorderForm', {})} />
        </View>
      )}

      <Button title="Sign Out" variant="outline" icon="log-out-outline" onPress={() => dispatch(logout())} style={styles.logout} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md, paddingBottom: spacing.xxl },
  profile: { alignItems: 'center', marginBottom: spacing.lg },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: radii.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  avatarText: { fontFamily: fonts.headingBold, fontSize: typeScale.xl, color: colors.textOnPrimary },
  name: { fontFamily: fonts.headingBold, fontSize: typeScale.xl, color: colors.primary },
  username: { fontFamily: fonts.body, fontSize: typeScale.sm, color: colors.textSecondary, marginTop: 4 },
  rolePill: {
    backgroundColor: colors.goldSoft,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: radii.full,
    marginTop: spacing.sm,
  },
  role: { fontFamily: fonts.bodyBold, fontSize: typeScale.xs, color: colors.accent, textTransform: 'uppercase' },
  sellerInfo: { marginTop: spacing.md, paddingTop: spacing.md, borderTopWidth: 1, borderTopColor: colors.border, alignItems: 'center', width: '100%' },
  shop: { fontFamily: fonts.bodyBold, fontSize: typeScale.base },
  stall: { fontFamily: fonts.body, fontSize: typeScale.sm, color: colors.textSecondary, marginTop: 2 },
  verifiedRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: spacing.sm },
  verified: { fontFamily: fonts.bodyMedium, color: colors.success },
  menuSection: { marginBottom: spacing.lg },
  menuSectionTitle: { fontFamily: fonts.heading, fontSize: typeScale.sm, color: colors.textSecondary, marginBottom: spacing.sm, textTransform: 'uppercase', letterSpacing: 0.5 },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: radii.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.md,
  },
  menuPressed: { opacity: 0.9 },
  menuIcon: {
    width: 44,
    height: 44,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuIconAccent: { backgroundColor: '#FDEEE6' },
  menuText: { flex: 1 },
  menuTitle: { fontFamily: fonts.bodyBold, fontSize: typeScale.base, color: colors.text },
  menuSubtitle: { fontFamily: fonts.body, fontSize: typeScale.xs, color: colors.textSecondary, marginTop: 2 },
  logout: { marginTop: spacing.md },
});
