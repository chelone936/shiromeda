import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useDispatch, useSelector } from 'react-redux';
import { cartApi, productsApi } from '../api/services';
import { Badge, Button, Card } from '../components/ui';
import { setCart } from '../store/cartSlice';
import type { RootState } from '../store';
import type { Product } from '../types';
import { colors, radii, spacing } from '../theme/colors';
import { fonts, typeScale } from '../theme/typography';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'ProductDetail'>;

export default function ProductDetailScreen({ route, navigation }: Props) {
  const { productId } = route.params;
  const dispatch = useDispatch();
  const user = useSelector((s: RootState) => s.auth.user);
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    productsApi.get(productId).then(({ data }) => setProduct(data));
  }, [productId]);

  const addToCart = async () => {
    if (!user || user.role !== 'buyer') {
      Alert.alert('Sign in required', 'Please sign in as a buyer to add to cart.');
      return;
    }
    setLoading(true);
    try {
      const { data } = await cartApi.updateItem(productId, 1);
      dispatch(setCart(data));
      Alert.alert('Added to cart', 'Item added successfully.');
    } catch {
      Alert.alert('Error', 'Could not add to cart.');
    } finally {
      setLoading(false);
    }
  };

  if (!product) {
    return (
      <View style={styles.loadingWrap}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  const imageUri = product.primary_image || product.images?.[0]?.image;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.imageWrap}>
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.image} accessibilityLabel={product.title} />
        ) : (
          <View style={[styles.image, styles.placeholder]}>
            <Ionicons name="shirt-outline" size={64} color={colors.accent} />
          </View>
        )}
      </View>

      <View style={styles.body}>
        <Text style={styles.title}>{product.title}</Text>
        <Text style={styles.price}>{product.price} ETB</Text>

        <View style={styles.badges}>
          {product.seller_verified && <Badge label="Verified" variant="success" icon="checkmark-circle" />}
          {product.negotiable && <Badge label="Negotiable" variant="accent" icon="chatbubble-ellipses-outline" />}
          {product.is_preorder_only && <Badge label="Pre-order" variant="gold" icon="time-outline" />}
        </View>

        <Card style={styles.sellerCard}>
          <View style={styles.sellerRow}>
            <View style={styles.sellerIcon}>
              <Ionicons name="storefront" size={20} color={colors.primary} />
            </View>
            <View style={styles.sellerInfo}>
              <Text style={styles.sellerName}>{product.seller_profile?.shop_name || product.seller_name}</Text>
              {product.seller_profile?.stall_location ? (
                <Text style={styles.sellerMeta}>{product.seller_profile.stall_location}</Text>
              ) : null}
            </View>
            {product.seller_rating ? (
              <View style={styles.rating}>
                <Ionicons name="star" size={14} color={colors.gold} />
                <Text style={styles.ratingText}>{product.seller_rating}</Text>
              </View>
            ) : null}
          </View>
        </Card>

        {(product.fabric || product.sizes?.length) ? (
          <Card style={styles.detailsCard}>
            {product.fabric ? (
              <View style={styles.detailRow}>
                <Ionicons name="layers-outline" size={18} color={colors.accent} />
                <Text style={styles.detailText}>Fabric: {product.fabric}</Text>
              </View>
            ) : null}
            {product.sizes?.length ? (
              <View style={styles.detailRow}>
                <Ionicons name="resize-outline" size={18} color={colors.accent} />
                <Text style={styles.detailText}>Sizes: {product.sizes.join(', ')}</Text>
              </View>
            ) : null}
          </Card>
        ) : null}

        <Text style={styles.sectionLabel}>Description</Text>
        <Text style={styles.description}>{product.description}</Text>

        <View style={styles.policyBox}>
          <Ionicons name="shield-checkmark-outline" size={18} color={colors.success} />
          <Text style={styles.policy}>7-day return policy for damaged or mismatched items.</Text>
        </View>

        {user?.role === 'buyer' && (
          <View style={styles.actions}>
            {product.negotiable && (
              <Button
                title="Negotiate Price"
                variant="accent"
                icon="chatbubbles-outline"
                onPress={() => navigation.navigate('Negotiation', { productId: product.id })}
              />
            )}
            {product.is_preorder_only ? (
              <Button
                title="Request Pre-order"
                icon="calendar-outline"
                onPress={() => navigation.navigate('PreorderForm', { productId: product.id, sellerId: undefined })}
              />
            ) : (
              <>
                <Button title="Add to Cart" icon="cart-outline" onPress={addToCart} loading={loading} />
                <Button
                  title="Buy Now"
                  variant="secondary"
                  icon="flash-outline"
                  onPress={async () => {
                    await addToCart();
                    navigation.navigate('Checkout');
                  }}
                />
              </>
            )}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { paddingBottom: spacing.xxl },
  loadingWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background },
  imageWrap: { backgroundColor: colors.surfaceMuted },
  image: { width: '100%', height: 320 },
  placeholder: { alignItems: 'center', justifyContent: 'center' },
  body: { padding: spacing.md },
  title: { fontFamily: fonts.headingBold, fontSize: typeScale.xl, color: colors.primary, marginBottom: spacing.xs },
  price: { fontFamily: fonts.headingBold, fontSize: typeScale.xxl, color: colors.accent, marginBottom: spacing.md },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.md },
  sellerCard: { marginBottom: spacing.md },
  sellerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  sellerIcon: {
    width: 44,
    height: 44,
    borderRadius: radii.md,
    backgroundColor: colors.goldSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sellerInfo: { flex: 1 },
  sellerName: { fontFamily: fonts.bodyBold, fontSize: typeScale.base, color: colors.text },
  sellerMeta: { fontFamily: fonts.body, fontSize: typeScale.xs, color: colors.textSecondary, marginTop: 2 },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ratingText: { fontFamily: fonts.bodyBold, fontSize: typeScale.sm, color: colors.primary },
  detailsCard: { marginBottom: spacing.md, gap: spacing.sm },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  detailText: { fontFamily: fonts.body, fontSize: typeScale.sm, color: colors.text },
  sectionLabel: { fontFamily: fonts.heading, fontSize: typeScale.base, color: colors.primary, marginBottom: spacing.sm },
  description: { fontFamily: fonts.body, fontSize: typeScale.base, lineHeight: 24, color: colors.text, marginBottom: spacing.md },
  policyBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    backgroundColor: colors.successSoft,
    padding: spacing.md,
    borderRadius: radii.md,
    marginBottom: spacing.lg,
  },
  policy: { fontFamily: fonts.body, fontSize: typeScale.sm, color: colors.success, flex: 1, lineHeight: 20 },
  actions: { gap: spacing.sm },
});
