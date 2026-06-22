import React, { useCallback, useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { productsApi, unwrapList } from '../api/services';
import { ProductCard } from '../components/ProductCard';
import { EmptyState } from '../components/EmptyState';
import { SearchBar } from '../components/SearchBar';
import type { Product } from '../types';
import { colors, radii, spacing } from '../theme/colors';
import { fonts, typeScale } from '../theme/typography';
import type { RootStackParamList } from '../navigation/types';

export default function HomeScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();
  const [featured, setFeatured] = useState<Product[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');

  const load = async () => {
    const { data } = await productsApi.list({ featured: 'true' });
    setFeatured(unwrapList(data));
  };

  useFocusEffect(useCallback(() => { load(); }, []));

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const trustItems = [
    { icon: 'shield-checkmark-outline' as const, label: 'Verified sellers' },
    { icon: 'chatbubbles-outline' as const, label: 'Negotiate prices' },
    { icon: 'airplane-outline' as const, label: 'Diaspora delivery' },
  ];

  return (
    <View style={styles.container}>
      <View style={[styles.hero, { paddingTop: insets.top + spacing.md }]}>
        <Text style={styles.brand}>Shiro Meda Connect</Text>
        <Text style={styles.tagline}>Authentic Habesha Kemis from Addis Ababa</Text>
        <SearchBar
          placeholder="Search kemis, fabric, sellers..."
          value={search}
          onChangeText={setSearch}
          onSearch={() => navigation.navigate('Catalog' as never)}
        />
        <View style={styles.trustRow}>
          {trustItems.map((item) => (
            <View key={item.label} style={styles.trustItem}>
              <Ionicons name={item.icon} size={16} color={colors.gold} />
              <Text style={styles.trustText}>{item.label}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.sectionBar}>
        <Text style={styles.sectionTitle}>Featured Collection</Text>
        <Pressable onPress={() => navigation.navigate('Catalog' as never)} hitSlop={8}>
          <Text style={styles.seeAll}>See all</Text>
        </Pressable>
      </View>

      <FlatList
        data={featured}
        keyExtractor={(item) => String(item.id)}
        numColumns={2}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} />}
        ListEmptyComponent={
          <EmptyState icon="shirt-outline" title="No featured products" message="Pull down to refresh or browse the catalog." />
        }
        renderItem={({ item }) => (
          <ProductCard product={item} onPress={() => navigation.navigate('ProductDetail', { productId: item.id })} />
        )}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  hero: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.lg,
    borderBottomLeftRadius: radii.xl,
    borderBottomRightRadius: radii.xl,
  },
  brand: {
    fontFamily: fonts.headingBold,
    fontSize: typeScale.xxl,
    color: colors.textOnPrimary,
    marginBottom: spacing.xs,
  },
  tagline: {
    fontFamily: fonts.body,
    fontSize: typeScale.sm,
    color: 'rgba(255,255,255,0.85)',
    marginBottom: spacing.md,
  },
  trustRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.md },
  trustItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radii.full,
  },
  trustText: { fontFamily: fonts.body, fontSize: 11, color: colors.textOnPrimary },
  sectionBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
  },
  sectionTitle: { fontFamily: fonts.headingBold, fontSize: typeScale.lg, color: colors.primary },
  seeAll: { fontFamily: fonts.bodyMedium, fontSize: typeScale.sm, color: colors.accent },
  list: { paddingHorizontal: spacing.sm, paddingBottom: spacing.xl },
});
