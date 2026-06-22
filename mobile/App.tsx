import React, { useEffect } from 'react';
import { ActivityIndicator, View, StyleSheet } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { tokenStorage } from './src/utils/tokenStorage';
import { authApi } from './src/api/services';
import AppNavigator from './src/navigation/AppNavigator';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import { store, RootState } from './src/store';
import { setUser, setLoading } from './src/store/authSlice';
import { colors } from './src/theme/colors';
import { useAppFonts } from './src/hooks/useAppFonts';
import type { AuthStackParamList } from './src/navigation/types';

const AuthStack = createNativeStackNavigator<AuthStackParamList>();

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.primary,
    background: colors.background,
    card: colors.surface,
    text: colors.text,
    border: colors.border,
  },
};

function RootNavigator() {
  const dispatch = useDispatch();
  const { isAuthenticated, loading } = useSelector((s: RootState) => s.auth);

  useEffect(() => {
    const init = async () => {
      try {
        const token = await tokenStorage.getAccessToken();
        if (token) {
          const { data } = await authApi.profile();
          dispatch(setUser(data));
        } else {
          dispatch(setLoading(false));
        }
      } catch {
        await tokenStorage.clearTokens();
        dispatch(setLoading(false));
      }
    };
    init();
  }, [dispatch]);

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  if (!isAuthenticated) {
    return (
      <AuthStack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
        <AuthStack.Screen name="Login" component={LoginScreen} />
        <AuthStack.Screen
          name="Register"
          component={RegisterScreen}
          options={{
            headerShown: true,
            title: 'Create Account',
            headerStyle: { backgroundColor: colors.primary },
            headerTintColor: colors.textOnPrimary,
          }}
        />
      </AuthStack.Navigator>
    );
  }

  return <AppNavigator />;
}

export default function App() {
  const fontsLoaded = useAppFonts();

  if (!fontsLoaded) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <Provider store={store}>
        <NavigationContainer theme={navTheme}>
          <StatusBar style="light" />
          <RootNavigator />
        </NavigationContainer>
      </Provider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background },
});
