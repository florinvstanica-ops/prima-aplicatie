import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { FereastraDialog } from '@/components/fereastra-dialog';
import { AutentificareProvider } from '@/hooks/use-auth';

SplashScreen.preventAutoHideAsync();

// Layout-ul principal: o „stivă” (Stack) de ecrane.
// La bază stau tab-urile; paginile deschise de acolo (ex. un anunț) se pun deasupra lor.
export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    // AutentificareProvider: toate ecranele pot afla cine e conectat (vezi src/hooks/use-auth.tsx).
    <AutentificareProvider>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <AnimatedSplashOverlay />
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="anunt/[id]" options={{ title: 'Anunț', headerBackTitle: 'Înapoi' }} />
          <Stack.Screen
            name="editeaza/[id]"
            options={{ title: 'Modifică anunțul', headerBackTitle: 'Înapoi' }}
          />
          <Stack.Screen
            name="confidentialitate"
            options={{ title: 'Confidențialitate', headerBackTitle: 'Înapoi' }}
          />
        </Stack>
        {/* Ferestrele de mesaj și confirmare ale aplicației, deasupra tuturor ecranelor. */}
        <FereastraDialog />
      </ThemeProvider>
    </AutentificareProvider>
  );
}
