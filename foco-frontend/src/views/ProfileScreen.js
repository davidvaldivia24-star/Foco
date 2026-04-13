import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  View, Text, TouchableOpacity,
  StyleSheet, Alert, Platform
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '../config/ThemeContext';
import { useAuthContext } from '../context/AuthContext';
import BackgroundView from '../components/BackgroundView';

const isWeb = Platform.OS === 'web';

export default function ProfileScreen({ navigation }) {
  const [user, setUser] = useState(null);
  const { theme, isDark, toggleTheme } = useTheme();
  const { signOut } = useAuthContext();
  const insets = useSafeAreaInsets();

  const s = useMemo(() => styles(theme), [theme]);

  useEffect(() => {
    const loadUser = async () => {
      const stored = await AsyncStorage.getItem('user');
      if (stored) setUser(JSON.parse(stored));
    };
    loadUser();
  }, []);

  const handleLogout = useCallback(() => {
    if (isWeb) {
      const confirmed = window.confirm('¿Seguro que quieres cerrar sesión?');
      if (confirmed) signOut();
    } else {
      Alert.alert('Cerrar sesión', '¿Seguro que quieres cerrar sesión?', [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Cerrar sesión', style: 'destructive', onPress: async () => await signOut() },
      ]);
    }
  }, [signOut]);

  const handleBack = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.reset({ index: 0, routes: [{ name: 'Home' }] });
    }
  }, [navigation]);

  return (
    <BackgroundView>
      <View style={s.container}>
        <View style={s.outer}>
          <View style={s.inner}>
            <View style={[s.header, { paddingTop: insets.top + 12 }]}>
              <TouchableOpacity onPress={handleBack} style={s.backBtn}>
                <Text style={s.back}>‹ Hoy</Text>
              </TouchableOpacity>
              <Text style={s.title}>Perfil</Text>
              <View style={{ width: 64 }}/>
            </View>
            <View style={s.profileCard}>
              <View style={s.avatar}>
                <Text style={s.avatarText}>{user?.name?.charAt(0).toUpperCase() || 'U'}</Text>
              </View>
              <Text style={s.name}>{user?.name || 'Usuario'}</Text>
              <Text style={s.email}>{user?.email || ''}</Text>
            </View>
            <View style={s.section}>
              <View style={s.settingRow}>
                <Text style={s.settingLabel}>Modo oscuro</Text>
                <TouchableOpacity style={[s.toggle, isDark && s.toggleActive]} onPress={toggleTheme}>
                  <View style={[s.toggleThumb, isDark && s.toggleThumbActive]}/>
                </TouchableOpacity>
              </View>
            </View>
            <View style={s.section}>
              <TouchableOpacity style={s.logoutBtn} onPress={handleLogout}>
                <Text style={s.logoutText}>Cerrar sesión</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </BackgroundView>
  );
}

const styles = (theme) => StyleSheet.create({
  container: { flex: 1, backgroundColor: 'transparent' },
  outer: { flex: 1, alignItems: 'center' },
  inner: { width: '100%', maxWidth: isWeb ? 600 : '100%' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 12, paddingBottom: 8 },
  backBtn: { padding: 12 },
  back: { fontSize: 16, color: theme.primary },
  title: { fontSize: 18, fontWeight: 'bold', color: theme.text },
  profileCard: { alignItems: 'center', paddingVertical: 40 },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: theme.primary, justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  avatarText: { color: '#fff', fontSize: 32, fontWeight: 'bold' },
  name: { fontSize: 22, fontWeight: 'bold', color: theme.text, marginBottom: 4 },
  email: { fontSize: 15, color: theme.textSecondary },
  section: { paddingHorizontal: 24, marginTop: 8 },
  settingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: theme.cardBackground, borderRadius: 14, padding: 16, borderWidth: 1, borderColor: theme.cardBorder },
  settingLabel: { fontSize: 15, color: theme.text, fontWeight: '500' },
  toggle: { width: 48, height: 28, borderRadius: 14, backgroundColor: theme.border, justifyContent: 'center', paddingHorizontal: 3 },
  toggleActive: { backgroundColor: theme.primary },
  toggleThumb: { width: 22, height: 22, borderRadius: 11, backgroundColor: '#fff' },
  toggleThumbActive: { alignSelf: 'flex-end' },
  logoutBtn: { padding: 16, borderRadius: 14, borderWidth: 1.5, borderColor: theme.danger, alignItems: 'center', marginTop: 16 },
  logoutText: { color: theme.danger, fontSize: 15, fontWeight: '600' },
});