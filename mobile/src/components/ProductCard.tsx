import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { Product } from '../types';
import { colors, radii, shadows, spacing } from '../theme/colors';
import { fonts, typeScale } from '../theme/typography';
import { Badge } from './ui';

interface ProductCardProps {
  product: Product;
  onPress: () => void;
}

export function ProductCard({ product, onPress }: ProductCardProps) {
  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      onPress={onPress}
      accessibilityLabel={`${product.title}, ${product.price} birr`}
    >
      <View style={styles.imageWrap}>
        {product.primary_image ? (
          <Image
            source={{ uri: product.primary_image }}
            style={styles.image}
            accessibilityLabel={product.title}
          />
        ) : (
          <View style={[styles.image, styles.placeholder]}>
            <Ionicons name="shirt-outline" size={36} color={colors.accent} />
          </View>
        )}
        {product.negotiable && (
          <View style={styles.offerBadge}>
            <Badge label="Offer" variant="accent" icon="chatbubble-ellipses-outline" />
          </View>
        )}
        {product.is_featured && (
          <View style={styles.featuredBadge}>
            <Badge label="Featured" variant="gold" icon="star" />
          </View>
        )}
      </View>
      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={2}>{product.title}</Text>
        <Text style={styles.price}>{product.price} ETB</Text>
        <View style={styles.sellerRow}>
          <Ionicons name="storefront-outline" size={14} color={colors.textSecondary} />
          <Text style={styles.seller} numberOfLines={1}>{product.seller_name}</Text>
          {product.seller_verified && (
            <Ionicons name="checkmark-circle" size={14} color={colors.success} accessibilityLabel="Verified seller" />
          )}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    margin: spacing.xs,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  pressed: { opacity: 0.92, transform: [{ scale: 0.98 }] },
  imageWrap: { position: 'relative' },
  image: { width: '100%', height: 150, backgroundColor: colors.surfaceMuted },
  placeholder: { alignItems: 'center', justifyContent: 'center' },
  offerBadge: { position: 'absolute', top: spacing.sm, left: spacing.sm },
  featuredBadge: { position: 'absolute', top: spacing.sm, right: spacing.sm },
  body: { padding: spacing.sm, paddingTop: spacing.md },
  title: {
    fontFamily: fonts.bodyMedium,
    fontSize: typeScale.sm,
    color: colors.text,
    marginBottom: spacing.xs,
    lineHeight: 20,
    minHeight: 40,
  },
  price: {
    fontFamily: fonts.headingBold,
    fontSize: typeScale.lg,
    color: colors.accent,
    marginBottom: spacing.xs,
  },
  sellerRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  seller: {
    fontFamily: fonts.body,
    fontSize: typeScale.xs,
    color: colors.textSecondary,
    flex: 1,
  },
});
