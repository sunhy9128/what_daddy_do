import { useState, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, KeyboardAvoidingView, ScrollView, Platform, Alert, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../src/context/AuthContext';

import { useColors } from '../src/context/ThemeContext';
import { spacing, radius, shadows, typography, MAX_FONT_SCALE } from '../src/styles/tokens';

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { signIn, signUp, session, loading: authLoading } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const colors = useColors();

  const styles = useMemo(() => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: spacing.xl },
  logoContainer: { alignItems: 'center', marginBottom: spacing.xxl },
  logo: { width: 80, height: 80, borderRadius: radius.lg, marginBottom: spacing.md },
  title: { ...typography.title1, color: colors.fg },
  subtitle: { ...typography.callout, color: colors.fgSecondary, marginTop: spacing.xs },

  form: { width: '100%' },
  input: {
    backgroundColor: colors.surface, borderRadius: radius.md,
    padding: spacing.md, fontSize: 16, color: colors.fg,
    marginBottom: spacing.md, borderWidth: 1, borderColor: colors.border,
    ...shadows.sm,
  },
  button: {
    backgroundColor: colors.accent, borderRadius: radius.md,
    padding: spacing.md, alignItems: 'center', marginTop: spacing.sm,
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { ...typography.headline, color: '#ffffff' },
  switchRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: spacing.md,
  },
  switchHint: { ...typography.callout, color: colors.fgSecondary },
  switchAction: { ...typography.callout, color: colors.accent, fontWeight: '600', marginLeft: spacing.xs },
}), [colors]);

  useEffect(() => {
    if (!authLoading && session) {
      router.replace('/(tabs)');
    }
  }, [session, authLoading, router]);

  if (authLoading) return null;

  const safeAlert = (title: string, msg?: string) => {
    if (Platform.OS === 'web') { window.alert(msg || title); }
    else { Alert.alert(title, msg || ''); }
  };

  const handleEmailSubmit = async () => {
    if (!email || !password) { safeAlert('请填写邮箱和密码'); return; }
    setLoading(true);
    try {
      if (isSignUp) {
        await signUp(email, password);
        safeAlert('注册成功', '请检查邮箱验证链接');
      } else {
        await signIn(email, password);
        router.replace('/(tabs)');
      }
    } catch (e) {
      safeAlert('错误', e instanceof Error ? e.message : '操作失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { paddingTop: insets.top }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.lg }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.logoContainer}>
          <Image source={require('../assets/icon.png')} style={styles.logo} resizeMode="contain" />
          <Text style={styles.title} maxFontSizeMultiplier={MAX_FONT_SCALE}>爸爸去哪了</Text>
          <Text style={styles.subtitle} maxFontSizeMultiplier={MAX_FONT_SCALE}>新手爸爸的育儿随军参谋</Text>
        </View>

        <View style={styles.form}>
          <>
            <TextInput
              style={styles.input}
              placeholder="邮箱"
              placeholderTextColor={colors.muted}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
            <TextInput
              style={styles.input}
              placeholder="密码"
              placeholderTextColor={colors.muted}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
            <TouchableOpacity
              style={[styles.button, loading && styles.buttonDisabled]}
              onPress={handleEmailSubmit}
              disabled={loading}
            >
              <Text style={styles.buttonText} maxFontSizeMultiplier={MAX_FONT_SCALE}>
                {loading ? '请稍候...' : isSignUp ? '注册' : '登录'}
              </Text>
            </TouchableOpacity>
          </>

          <View style={styles.switchRow}>
            <Text style={styles.switchHint} maxFontSizeMultiplier={MAX_FONT_SCALE}>{isSignUp ? '已有账号？' : '没有账号？'}</Text>
            <TouchableOpacity onPress={() => setIsSignUp(!isSignUp)}>
              <Text style={styles.switchAction} maxFontSizeMultiplier={MAX_FONT_SCALE}>{isSignUp ? '登录' : '注册'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

