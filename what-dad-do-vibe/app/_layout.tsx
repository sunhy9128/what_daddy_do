import { useEffect, useRef, Suspense } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from '../src/context/AuthContext';
import { AppProvider } from '../src/context/AppContext';
import { ThemeProvider, useTheme, useColors } from '../src/context/ThemeContext';
import { WebScrollbarStyle } from '../src/components/WebScrollbarStyle';
import { loadOnboardingCompleted } from '../src/lib/storage';
import { resolvePostLoginRoute } from '../src/lib/onboardingRouting';

/** 认证 + 引导的统一路由守卫：所有跳转只做一次 replace，避免闪首页 */
function AuthRedirector() {
  const { session, user, loading } = useAuth();
  const router = useRouter();
  const segments = useSegments();
  const checkingRef = useRef(false);

  useEffect(() => {
    if (loading) return;

    const inTabsGroup = segments[0] === '(tabs)';
    const inLogin = segments[0] === 'login';
    const inOnboarding = segments[0] === 'onboarding';

    if (!session) {
      if (inTabsGroup || inOnboarding) router.replace('/login');
      return;
    }

    if (!user) return;

    // 登录页与冷启动进入 tabs 时都需要异步读完成标志。
    // AsyncStorage 读取期间跳过后续 effect，避免重复 replace 互相打断。
    if (inLogin || inTabsGroup) {
      if (checkingRef.current) return;
      checkingRef.current = true;
      let alive = true;
      loadOnboardingCompleted(user.id)
        .then(done => {
          if (!alive) return;
          if (inLogin) {
            router.replace(resolvePostLoginRoute(done));
          } else if (!done) {
            router.replace('/onboarding');
          }
        })
        .catch(e => {
          console.error('Failed to load onboarding status', e);
        })
        .finally(() => {
          checkingRef.current = false;
          alive = false;
        });
    }
  }, [session, user, loading, segments, router]);

  return null;
}

function StatusBarManager() {
  const { isDark } = useTheme();
  return <StatusBar style={isDark ? 'light' : 'dark'} />;
}

function StackNavigator() {
  const colors = useColors();
  const { isDark } = useTheme();
  return (
    <>
      <WebScrollbarStyle isDark={isDark} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
        <Stack.Screen name="login" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="baby-info" />
        <Stack.Screen name="congratulations" />
        <Stack.Screen name="profile-edit" />
        <Stack.Screen name="tool-detail" />
        <Stack.Screen name="onboarding" />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthProvider>
          <AppProvider>
            <StatusBarManager />
            <Suspense fallback={null}>
              <AuthRedirector />
            </Suspense>
            <StackNavigator />
          </AppProvider>
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
