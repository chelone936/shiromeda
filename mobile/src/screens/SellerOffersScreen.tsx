import React, { useCallback, useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { negotiationsApi, unwrapList } from '../api/services';
import { EmptyState } from '../components/EmptyState';
import type { NegotiationThread } from '../types';
import { colors, radii, shadows, spacing } from '../theme/colors';
import { fonts, typeScale } from '../theme/typography';
import type { RootStackParamList } from '../navigation/types';

export default function SellerOffersScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [threads, setThreads] = useState<NegotiationThread[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    const { data } = await negotiationsApi.list();
    setThreads(unwrapList(data));
  };

  useFocusEffect(useCallback(() => { load(); }, []));

  return (
    <View style={styles.container}>
      <FlatList
        data={threads}
        keyExtractor={(item) => String(item.id)}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} tintColor={colors.accent} />}
        ListEmptyComponent={<EmptyState icon="chatbubbles-outline" title="No incoming offers" message="Negotiation requests from buyers will appear here." />}
        renderItem={({ item }) => (
          <Pressable
            style={({ pressed }) => [styles.card, pressed && styles.pressed]}
            onPress={() => navigation.navigate('Negotiation', { productId: item.product.id, threadId: item.id })}
          >
            <Text style={styles.product}>{item.product.title}</Text>
            <View style={styles.metaRow}>
              <Ionicons name="person-outline" size={14} color={colors.textSecondary} />
              <Text style={styles.buyer}>{item.buyer_username}</Text>
            </View>
            <Text style={styles.status}>{item.status.toUpperCase()}</Text>
            {item.offers.length > 0 && (
              <Text style={styles.latest}>Latest offer: {item.offers[item.offers.length - 1].amount} ETB</Text>
            )}
          </Pressable>
        )}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  list: { padding: spacing.md },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.soft,
  },
  pressed: { opacity: 0.92 },
  product: { fontFamily: fonts.bodyBold, fontSize: typeScale.base, color: colors.primary },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: spacing.sm },
  buyer: { fontFamily: fonts.body, fontSize: typeScale.sm, color: colors.textSecondary },
  status: { fontFamily: fonts.bodyBold, fontSize: typeScale.xs, color: colors.accent, marginTop: spacing.sm },
  latest: { fontFamily: fonts.bodyMedium, fontSize: typeScale.sm, color: colors.text, marginTop: 4 },
});
