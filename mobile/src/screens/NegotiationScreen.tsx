import React, { useEffect, useState } from 'react';
import { Alert, FlatList, KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSelector } from 'react-redux';
import { negotiationsApi, productsApi } from '../api/services';
import { Button, Card, Input } from '../components/ui';
import { EmptyState } from '../components/EmptyState';
import type { RootState } from '../store';
import type { NegotiationThread, Product } from '../types';
import { colors, radii, spacing } from '../theme/colors';
import { fonts, typeScale } from '../theme/typography';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Negotiation'>;

export default function NegotiationScreen({ route }: Props) {
  const { productId, threadId } = route.params;
  const user = useSelector((s: RootState) => s.auth.user);
  const [product, setProduct] = useState<Product | null>(null);
  const [thread, setThread] = useState<NegotiationThread | null>(null);
  const [offerAmount, setOfferAmount] = useState('');
  const [message, setMessage] = useState('');
  const [counterAmount, setCounterAmount] = useState('');
  const [loading, setLoading] = useState(false);

  const load = async () => {
    const prodRes = await productsApi.get(productId);
    setProduct(prodRes.data);
    const negRes = await negotiationsApi.list();
    const threads = Array.isArray(negRes.data) ? negRes.data : negRes.data.results ?? [];
    const existing = threadId
      ? threads.find((t) => t.id === threadId)
      : threads.find((t) => t.product.id === productId);
    if (existing) setThread(existing);
  };

  useEffect(() => { load(); }, [productId, threadId]);

  const submitOffer = async () => {
    if (!offerAmount) return;
    setLoading(true);
    try {
      const { data } = await negotiationsApi.create(productId, offerAmount, message);
      setThread(data);
      setOfferAmount('');
      setMessage('');
    } catch {
      Alert.alert('Error', 'Could not submit offer.');
    } finally {
      setLoading(false);
    }
  };

  const respond = async (action: string, amount?: string) => {
    if (!thread) return;
    setLoading(true);
    try {
      const { data } = await negotiationsApi.respond(thread.id, action, amount, message);
      setThread(data);
      if (action === 'accept') Alert.alert('Accepted', 'Price agreed! Item added to buyer cart.');
    } catch {
      Alert.alert('Error', 'Could not respond to offer.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Card style={styles.headerCard}>
        <Text style={styles.title}>{product?.title || 'Negotiation'}</Text>
        <View style={styles.priceRow}>
          <Text style={styles.listLabel}>List price</Text>
          <Text style={styles.listPrice}>{product?.price} ETB</Text>
        </View>
        <View style={styles.statusRow}>
          <Ionicons name="ellipse" size={8} color={colors.accent} />
          <Text style={styles.status}>{thread?.status || 'new'}</Text>
        </View>
      </Card>

      <FlatList
        data={thread?.offers ?? []}
        keyExtractor={(item) => String(item.id)}
        style={styles.thread}
        contentContainerStyle={styles.threadContent}
        ListEmptyComponent={
          <EmptyState icon="chatbubbles-outline" title="No offers yet" message="Start the negotiation with your first offer." />
        }
        renderItem={({ item }) => (
          <View style={[styles.bubble, item.is_buyer ? styles.buyerBubble : styles.sellerBubble]}>
            <Text style={styles.bubbleUser}>{item.offered_by_username}</Text>
            <Text style={styles.bubbleAmount}>{item.amount} ETB</Text>
            {item.message ? <Text style={styles.bubbleMsg}>{item.message}</Text> : null}
          </View>
        )}
      />

      {user?.role === 'buyer' && thread?.status !== 'accepted' && thread?.status !== 'rejected' && (
        <View style={styles.form}>
          <Input label="Your offer (ETB)" placeholder="e.g. 4000" value={offerAmount} onChangeText={setOfferAmount} keyboardType="numeric" />
          <Input label="Message" placeholder="Optional message to seller" value={message} onChangeText={setMessage} />
          <Button title="Submit Offer" icon="send-outline" onPress={submitOffer} loading={loading} />
        </View>
      )}

      {user?.role === 'seller' && thread && !['accepted', 'rejected'].includes(thread.status) && (
        <View style={styles.form}>
          <Input label="Counter amount (ETB)" placeholder="Your counter offer" value={counterAmount} onChangeText={setCounterAmount} keyboardType="numeric" />
          <View style={styles.actionRow}>
            <Button title="Accept" variant="accent" onPress={() => respond('accept')} loading={loading} style={styles.actionBtn} />
            <Button title="Counter" onPress={() => respond('counter', counterAmount)} loading={loading} style={styles.actionBtn} />
            <Button title="Reject" variant="outline" onPress={() => respond('reject')} loading={loading} style={styles.actionBtn} />
          </View>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.md },
  headerCard: { marginBottom: spacing.md },
  title: { fontFamily: fonts.headingBold, fontSize: typeScale.lg, color: colors.primary },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.sm },
  listLabel: { fontFamily: fonts.body, fontSize: typeScale.sm, color: colors.textSecondary },
  listPrice: { fontFamily: fonts.bodyBold, fontSize: typeScale.sm, color: colors.accent },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: spacing.sm },
  status: { fontFamily: fonts.bodyMedium, fontSize: typeScale.sm, color: colors.textSecondary, textTransform: 'capitalize' },
  thread: { flex: 1 },
  threadContent: { paddingVertical: spacing.sm, flexGrow: 1 },
  bubble: { borderRadius: radii.lg, padding: spacing.md, marginBottom: spacing.sm, maxWidth: '85%' },
  buyerBubble: { backgroundColor: colors.surface, alignSelf: 'flex-start', borderWidth: 1, borderColor: colors.border },
  sellerBubble: { backgroundColor: colors.goldSoft, alignSelf: 'flex-end' },
  bubbleUser: { fontFamily: fonts.body, fontSize: typeScale.xs, color: colors.textSecondary },
  bubbleAmount: { fontFamily: fonts.headingBold, fontSize: typeScale.lg, color: colors.primary, marginTop: 4 },
  bubbleMsg: { fontFamily: fonts.body, fontSize: typeScale.sm, color: colors.text, marginTop: 4, lineHeight: 20 },
  form: { borderTopWidth: 1, borderTopColor: colors.border, paddingTop: spacing.md, gap: spacing.sm },
  actionRow: { flexDirection: 'row', gap: spacing.sm },
  actionBtn: { flex: 1, minHeight: 48, paddingHorizontal: spacing.sm },
});
