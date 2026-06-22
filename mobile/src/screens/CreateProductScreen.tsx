import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { productsApi } from '../api/services';
import { Button, Input, SectionHeader } from '../components/ui';
import { colors, spacing } from '../theme/colors';

export default function CreateProductScreen() {
  const navigation = useNavigation();
  const [form, setForm] = useState({
    title: '',
    description: '',
    price: '',
    stock: '5',
    fabric: '',
    negotiable: true,
    is_preorder_only: false,
  });
  const [loading, setLoading] = useState(false);

  const update = (key: string, value: string | boolean) => setForm((f) => ({ ...f, [key]: value }));

  const submit = async () => {
    setLoading(true);
    try {
      await productsApi.create({
        title: form.title,
        description: form.description,
        price: form.price,
        stock: parseInt(form.stock, 10),
        fabric: form.fabric,
        negotiable: form.negotiable,
        is_preorder_only: form.is_preorder_only,
        sizes: ['S', 'M', 'L'],
      });
      Alert.alert('Created', 'Product listed successfully.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch {
      Alert.alert('Error', 'Could not create product.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <SectionHeader title="Add product" subtitle="List a new item in your Shiro Meda shop" />
      <Input label="Title" placeholder="e.g. Classic White Habesha Kemis" value={form.title} onChangeText={(v) => update('title', v)} />
      <Input label="Description" placeholder="Describe the garment" value={form.description} onChangeText={(v) => update('description', v)} multiline style={styles.textarea} />
      <Input label="Price (ETB)" value={form.price} onChangeText={(v) => update('price', v)} keyboardType="numeric" />
      <Input label="Stock" value={form.stock} onChangeText={(v) => update('stock', v)} keyboardType="numeric" />
      <Input label="Fabric" placeholder="Cotton, silk, etc." value={form.fabric} onChangeText={(v) => update('fabric', v)} />
      <Button title={form.negotiable ? 'Negotiable: ON' : 'Negotiable: OFF'} variant="outline" onPress={() => update('negotiable', !form.negotiable)} />
      <Button title={form.is_preorder_only ? 'Pre-order only: ON' : 'Pre-order only: OFF'} variant="outline" onPress={() => update('is_preorder_only', !form.is_preorder_only)} />
      <Button title="List Product" icon="add-circle-outline" onPress={submit} loading={loading} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md, paddingBottom: spacing.xxl },
  textarea: { minHeight: 100, textAlignVertical: 'top' },
});
