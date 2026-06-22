import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useDispatch } from 'react-redux';
import { tokenStorage } from '../utils/tokenStorage';
import { authApi } from '../api/services';
import { Button, Input } from '../components/ui';
import { setUser } from '../store/authSlice';
import { colors, radii, spacing } from '../theme/colors';
import { fonts, typeScale } from '../theme/typography';
import type { AuthStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export default function LoginScreen({ navigation }: Props) {
  const dispatch = useDispatch();
  const [username, setUsername] = useState('buyer_sara');
  const [password, setPassword] = useState('buyer123');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    try {
      const { data } = await authApi.login(username.trim(), password);
      await tokenStorage.setTokens(data.access, data.refresh);
      dispatch(setUser(data.user));
    } catch {
      Alert.alert('Login failed', 'Invalid username or password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.hero}>
          <View style={styles.logoCircle}>
            <Ionicons name="shirt" size={40} color={colors.gold} />
          </View>
          <Text style={styles.brand}>Shiro Meda Connect</Text>
          <Text style={styles.subtitle}>Traditional Ethiopian clothing, delivered worldwide</Text>
        </View>

        <View style={styles.formCard}>
          <Text style={styles.formTitle}>Welcome back</Text>
          <Input label="Username" placeholder="Enter username" value={username} onChangeText={setUsername} autoCapitalize="none" />
          <Input label="Password" placeholder="Enter password" value={password} onChangeText={setPassword} secureTextEntry />
          <Button title="Sign In" onPress={handleLogin} loading={loading} icon="log-in-outline" />
          <Button title="Create Account" variant="outline" onPress={() => navigation.navigate('Register')} />
        </View>

        <View style={styles.demoBox}>
          <Ionicons name="information-circle-outline" size={18} color={colors.textSecondary} />
          <Text style={styles.hint}>Demo: buyer_sara / buyer123</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1, padding: spacing.lg },
  hero: { alignItems: 'center', paddingVertical: spacing.xl },
  logoCircle: {
    width: 88,
    height: 88,
    borderRadius: radii.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  brand: {
    fontFamily: fonts.headingBold,
    fontSize: typeScale.xxl,
    color: colors.primary,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: typeScale.sm,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.sm,
    lineHeight: 22,
    maxWidth: 280,
  },
  formCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.sm,
  },
  formTitle: {
    fontFamily: fonts.heading,
    fontSize: typeScale.lg,
    color: colors.primary,
    marginBottom: spacing.sm,
  },
  demoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    marginTop: spacing.lg,
  },
  hint: { fontFamily: fonts.body, fontSize: typeScale.xs, color: colors.textSecondary },
});
