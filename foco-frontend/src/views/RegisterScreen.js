import React, { useState, useMemo, useCallback } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ActivityIndicator, KeyboardAvoidingView, Platform
} from 'react-native';
import { useAuth } from '../viewmodels/useAuth';
import { useTheme } from '../config/ThemeContext';
import { useAuthContext } from '../context/AuthContext';
import { Svg as SvgView, Rect, Path, Circle } from 'react-native-svg';
import BackgroundView from '../components/BackgroundView';

const isWeb = Platform.OS === 'web';

const EyeIcon = React.memo(({ visible, color }) => (
  <SvgView width="20" height="20" viewBox="0 0 24 24" fill="none">
    {visible ? (
      <>
        <Path d="M1 12C1 12 5 4 12 4C19 4 23 12 23 12C23 12 19 20 12 20C5 20 1 12 1 12Z" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
        <Path d="M12 15C13.6569 15 15 13.6569 15 12C15 10.3431 13.6569 9 12 9C10.3431 9 9 10.3431 9 12C9 13.6569 10.3431 15 12 15Z" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
      </>
    ) : (
      <Path d="M17.94 17.94C16.2306 19.243 14.1491 19.9649 12 20C5 20 1 12 1 12C2.24389 9.68192 3.96914 7.65663 6.06 6.06M9.9 4.24C10.5883 4.07888 11.2931 3.99834 12 4C19 4 23 12 23 12C22.393 13.1356 21.6691 14.2047 20.84 15.19M14.12 14.12C13.8454 14.4148 13.5141 14.6512 13.1462 14.8151C12.7782 14.9791 12.3809 15.0673 11.9781 15.0744C11.5753 15.0815 11.1752 15.0074 10.8016 14.8565C10.4281 14.7056 10.0887 14.4811 9.80385 14.1962C9.51897 13.9113 9.29439 13.5719 9.14351 13.1984C8.99262 12.8248 8.91853 12.4247 8.92563 12.0219C8.93274 11.6191 9.02091 11.2218 9.18488 10.8538C9.34884 10.4859 9.58525 10.1546 9.88 9.88M1 1L23 23" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    )}
  </SvgView>
));

export default function RegisterScreen({ navigation }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nameFocused, setNameFocused] = useState(false);
  const [emailFocused, setEmailFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { register, loading, error } = useAuth();
  const { theme, isDark, toggleTheme } = useTheme();
  const { signIn } = useAuthContext();

  const s = useMemo(() => styles(theme), [theme]);

  const handleRegister = useCallback(async () => {
    if (!name || !email || !password) return;
    const result = await register(name, email, password);
    if (result.success) signIn();
  }, [name, email, password, register, signIn]);

  const togglePassword = useCallback(() => setShowPassword(v => !v), []);

  return (
    <BackgroundView>
      <KeyboardAvoidingView style={s.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <TouchableOpacity style={s.themeToggle} onPress={toggleTheme}>
          <Text style={s.themeToggleText}>{isDark ? '☀️' : '🌙'}</Text>
        </TouchableOpacity>
        <View style={s.outer}>
          <View style={s.card}>
            <View style={s.logoWrap}>
              <SvgView width="72" height="72" viewBox="0 0 100 100">
                <Rect width="100" height="100" rx="22" fill="#3D7EBF"/>
                <Path d="M18 38 Q18 20 50 20 Q82 20 82 38" fill="none" stroke={theme.background} strokeWidth="9" strokeLinecap="round"/>
                <Circle cx="50" cy="62" r="14" fill={theme.background}/>
              </SvgView>
              <Text style={s.logoText}>Foco</Text>
              <Text style={s.subtitle}>Crea tu cuenta</Text>
            </View>
            {error && <Text style={s.error}>{error}</Text>}
            <View style={[s.inputWrap, nameFocused && s.inputWrapFocused]}>
              <Text style={s.inputLabel}>Nombre</Text>
              <TextInput style={s.input} placeholder="Tu nombre" placeholderTextColor={theme.textTertiary} value={name} onChangeText={setName} onFocus={() => setNameFocused(true)} onBlur={() => setNameFocused(false)}/>
            </View>
            <View style={[s.inputWrap, emailFocused && s.inputWrapFocused]}>
              <Text style={s.inputLabel}>Email</Text>
              <TextInput style={s.input} placeholder="tu@email.com" placeholderTextColor={theme.textTertiary} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" onFocus={() => setEmailFocused(true)} onBlur={() => setEmailFocused(false)}/>
            </View>
            <View style={[s.inputWrap, passwordFocused && s.inputWrapFocused]}>
              <Text style={s.inputLabel}>Contraseña</Text>
              <View style={s.passwordRow}>
                <TextInput style={[s.input, { flex: 1 }]} placeholder="mínimo 6 caracteres" placeholderTextColor={theme.textTertiary} value={password} onChangeText={setPassword} secureTextEntry={!showPassword} onFocus={() => setPasswordFocused(true)} onBlur={() => setPasswordFocused(false)}/>
                <TouchableOpacity onPress={togglePassword} style={s.eyeBtn}>
                  <EyeIcon visible={showPassword} color={theme.textTertiary}/>
                </TouchableOpacity>
              </View>
            </View>
            <TouchableOpacity style={s.button} onPress={handleRegister} disabled={loading}>
              {loading ? <ActivityIndicator color={theme.primaryText}/> : <Text style={s.buttonText}>Crear cuenta</Text>}
            </TouchableOpacity>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Text style={s.link}>¿Ya tienes cuenta? <Text style={s.linkBold}>Inicia sesión</Text></Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </BackgroundView>
  );
}

const styles = (theme) => StyleSheet.create({
  container: { flex: 1, backgroundColor: 'transparent' },
  themeToggle: { position: 'absolute', top: 56, right: 24, zIndex: 10, padding: 8 },
  themeToggleText: { fontSize: 22 },
  outer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 16 },
  card: { width: '100%', maxWidth: isWeb ? 460 : '100%', paddingHorizontal: 32, paddingVertical: isWeb ? 40 : 0, backgroundColor: isWeb ? theme.cardBackground + 'DD' : 'transparent', borderRadius: isWeb ? 24 : 0, borderWidth: isWeb ? 1 : 0, borderColor: theme.cardBorder },
  logoWrap: { alignItems: 'center', marginBottom: 40 },
  logoText: { fontSize: 40, fontWeight: '700', color: theme.text, marginTop: 16, letterSpacing: -1 },
  subtitle: { fontSize: 15, color: theme.textSecondary, marginTop: 4 },
  error: { color: theme.danger, textAlign: 'center', marginBottom: 16, fontSize: 14, backgroundColor: theme.surface, padding: 12, borderRadius: 10 },
  inputWrap: { backgroundColor: theme.inputBackground, borderRadius: 14, borderWidth: 1.5, borderColor: theme.inputBorder, marginBottom: 16, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 10 },
  inputWrapFocused: { borderColor: theme.inputBorderFocus },
  inputLabel: { fontSize: 11, fontWeight: '600', color: theme.textTertiary, letterSpacing: 0.5, marginBottom: 4 },
  input: { fontSize: 16, color: theme.text, padding: 0 },
  passwordRow: { flexDirection: 'row', alignItems: 'center' },
  eyeBtn: { paddingLeft: 10, paddingVertical: 4 },
  button: { backgroundColor: theme.primary, borderRadius: 14, padding: 18, alignItems: 'center', marginBottom: 20, marginTop: 8 },
  buttonText: { color: theme.primaryText, fontSize: 16, fontWeight: '700' },
  link: { color: theme.textSecondary, textAlign: 'center', fontSize: 14 },
  linkBold: { color: theme.primary, fontWeight: '600' },
});