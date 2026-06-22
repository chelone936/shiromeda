import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { authApi } from '../api/services';
import { Button, Input, SectionHeader } from '../components/ui';
import { colors, spacing } from '../theme/colors';
import { fonts, typeScale } from '../theme/typography';
import type { AuthStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export default function RegisterScreen({ navigation }: Props) {
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    password_confirm: '',
    first_name: '',
    last_name: '',
    phone: '',
    role: 'buyer',
    shop_name: '',
    stall_location: '',
  });
  const [loading, setLoading] = useState(false);

  const update = (key: string, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const handleRegister = async () => {
    setLoading(true);
    try {
      await authApi.register(form);
      Alert.alert('Success', 'Account created. Please sign in.', [
        { text: 'OK', onPress: () => navigation.navigate('Login') },
      ]);
    } catch {
      Alert.alert('Registration failed', 'Please check your details and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <SectionHeader title="Create account" subtitle="Join Shiro Meda Connect as a buyer or seller" />
      <Input label="Username" placeholder="Choose a username" value={form.username} onChangeText={(v) => update('username', v)} autoCapitalize="none" />
      <Input label="Email" placeholder="you@example.com" value={form.email} onChangeText={(v) => update('email', v)} keyboardType="email-address" autoCapitalize="none" />
      <Input label="First name" value={form.first_name} onChangeText={(v) => update('first_name', v)} />
      <Input label="Last name" value={form.last_name} onChangeText={(v) => update('last_name', v)} />
      <Input label="Phone" value={form.phone} onChangeText={(v) => update('phone', v)} keyboardType="phone-pad" />
      <Input label="Password" value={form.password} onChangeText={(v) => update('password', v)} secureTextEntry />
      <Input label="Confirm password" value={form.password_confirm} onChangeText={(v) => update('password_confirm', v)} secureTextEntry />
      <Text style={styles.roleLabel}>I am a</Text>
      <View style={styles.roleRow}>
        <Button title="Buyer" variant={form.role === 'buyer' ? 'primary' : 'outline'} onPress={() => update('role', 'buyer')} style={styles.roleBtn} />
        <Button title="Seller" variant={form.role === 'seller' ? 'primary' : 'outline'} onPress={() => update('role', 'seller')} style={styles.roleBtn} />
      </View>
      {form.role === 'seller' && (
        <>
          <Input label="Shop name" placeholder="Your stall or shop name" value={form.shop_name} onChangeText={(v) => update('shop_name', v)} />
          <Input label="Stall location" placeholder="e.g. Stall 12, Shiro Meda" value={form.stall_location} onChangeText={(v) => update('stall_location', v)} />
        </>
      )}
      <Button title="Create Account" icon="person-add-outline" onPress={handleRegister} loading={loading} />
      <Button title="Back to Login" variant="outline" onPress={() => navigation.goBack()} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  roleLabel: { fontFamily: fonts.bodyMedium, fontSize: typeScale.sm, color: colors.text, marginBottom: spacing.sm },
  roleRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  roleBtn: { flex: 1 },
});
