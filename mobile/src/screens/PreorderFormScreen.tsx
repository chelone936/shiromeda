import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { preordersApi } from '../api/services';
import { Button, Input, SectionHeader } from '../components/ui';
import { colors, spacing } from '../theme/colors';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'PreorderForm'>;

export default function PreorderFormScreen({ route, navigation }: Props) {
  const { productId, sellerId } = route.params;
  const [form, setForm] = useState({
    title: '',
    description: '',
    fabric_preference: '',
    size_preference: '',
  });
  const [loading, setLoading] = useState(false);

  const update = (key: string, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const submit = async () => {
    if (!form.title || !form.description) {
      Alert.alert('Required', 'Please fill in title and description.');
      return;
    }
    setLoading(true);
    try {
      await preordersApi.create({
        ...form,
        product_id: productId,
        seller_id: sellerId,
      });
      Alert.alert('Submitted', 'Your pre-order request has been sent to the seller.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch {
      Alert.alert('Error', 'Could not submit pre-order.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <SectionHeader title="Custom pre-order" subtitle="Describe your garment requirements for a Shiro Meda tailor" />
      <Input label="Title" placeholder="e.g. Wedding Kemis" value={form.title} onChangeText={(v) => update('title', v)} />
      <Input label="Description" placeholder="Details, occasion, timeline..." value={form.description} onChangeText={(v) => update('description', v)} multiline style={styles.textarea} />
      <Input label="Fabric preference" value={form.fabric_preference} onChangeText={(v) => update('fabric_preference', v)} />
      <Input label="Size preference" value={form.size_preference} onChangeText={(v) => update('size_preference', v)} />
      <Button title="Submit Pre-order" icon="send-outline" onPress={submit} loading={loading} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md, paddingBottom: spacing.xxl },
  textarea: { minHeight: 120, textAlignVertical: 'top' },
});
