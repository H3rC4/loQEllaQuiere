import { Stack, useRouter, useSegments } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as SplashScreen from 'expo-splash-screen';
import { storage } from '../services/storage';
import { notificationService } from '../services/notifications';

// SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [appIsReady, setAppIsReady] = useState(false);
  const [isComplete, setIsComplete] = useState<boolean | null>(null);
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    async function prepare() {
      try {
        await notificationService.registerForPushNotificationsAsync();
        const complete = await storage.isOnboardingComplete();
        setIsComplete(complete);
      } catch (e) {
        console.warn(e);
      } finally {
        setAppIsReady(true);
        await SplashScreen.hideAsync().catch(() => {});
      }
    }
    prepare();
  }, []);

  useEffect(() => {
    if (!appIsReady || isComplete === null) return;

    const inTabsGroup = segments[0] === '(tabs)';

    if (!isComplete && inTabsGroup) {
      router.replace('/onboarding');
    } else if (isComplete && !inTabsGroup) {
      router.replace('/(tabs)');
    }
  }, [appIsReady, isComplete, segments]);

  if (!appIsReady) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="relational" />
      </Stack>
    </SafeAreaProvider>
  );
}
