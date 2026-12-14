import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold } from "@expo-google-fonts/inter";
import { JetBrainsMono_500Medium } from "@expo-google-fonts/jetbrains-mono";
import {
  Manrope_600SemiBold,
  Manrope_700Bold,
  Manrope_800ExtraBold,
} from "@expo-google-fonts/manrope";
import { useFonts } from "expo-font";
import { Stack, useRouter, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { AnimatedSplashOverlay } from "@/components/animated-icon";
import { AuthProvider, useAuth } from "@/features/auth/session";
import { DraftsProvider } from "@/features/capture";
import { DrawerProvider } from "@/features/drawer";
import { FieldCaptureProvider } from "@/features/field-capture";
import { FormsProvider } from "@/features/forms";
import { OrgMissionsProvider } from "@/features/missions";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { useTheme } from "@/hooks/use-theme";
import { I18nProvider } from "@/i18n";
import { ThemePreferenceProvider } from "@/lib/theme-preference";

SplashScreen.preventAutoHideAsync();

/** Splash nativo fica visível enquanto carregam fontes e a sessão guardada. */
function RootNavigator() {
  const { ready, session, onboarded } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const theme = useTheme();
  const scheme = useColorScheme();

  useEffect(() => {
    if (!ready) return;
    const group = segments[0];
    const inAuth = group === "(auth)";
    const inOnboarding = group === "onboarding";

    if (!onboarded) {
      if (!inOnboarding) router.replace("/onboarding");
      return;
    }
    if (!session) {
      if (!inAuth && !inOnboarding) router.replace("/(auth)/login");
      return;
    }
    if (inAuth || inOnboarding) router.replace("/");
  }, [ready, session, onboarded, segments, router]);

  if (!ready) return null;

  return (
    <>
      <StatusBar style={scheme === "dark" ? "light" : "dark"} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: theme.background },
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="(auth)" options={{ animation: "fade" }} />
        <Stack.Screen name="onboarding" options={{ animation: "fade" }} />
        <Stack.Screen
          name="capture/[id]"
          options={{
            presentation: "fullScreenModal",
            animation: "slide_from_bottom",
            gestureEnabled: false,
          }}
        />
        <Stack.Screen name="d/[id]" options={{ animation: "slide_from_right" }} />
        <Stack.Screen name="m/[id]" options={{ animation: "slide_from_right" }} />
        <Stack.Screen name="mission/new" options={{ animation: "slide_from_bottom" }} />
        <Stack.Screen name="mission/edit/[id]" options={{ animation: "slide_from_right" }} />
        <Stack.Screen name="mission/[id]" options={{ animation: "slide_from_right" }} />
        <Stack.Screen name="a/[id]" options={{ animation: "slide_from_right" }} />
        <Stack.Screen name="u/[slug]" options={{ animation: "slide_from_right" }} />
        <Stack.Screen name="notifications" options={{ presentation: "modal" }} />
        <Stack.Screen name="earnings" options={{ animation: "slide_from_right" }} />
        <Stack.Screen name="history" options={{ animation: "slide_from_right" }} />
        <Stack.Screen name="purchases" options={{ animation: "slide_from_right" }} />
        <Stack.Screen name="forms" options={{ animation: "slide_from_right" }} />
        <Stack.Screen name="form/[id]" options={{ animation: "slide_from_right" }} />
        <Stack.Screen name="form/edit/[id]" options={{ animation: "slide_from_right" }} />
        <Stack.Screen name="form/publish/[id]" options={{ animation: "slide_from_right" }} />
        <Stack.Screen
          name="f/[id]"
          options={{ presentation: "fullScreenModal", animation: "slide_from_bottom" }}
        />
        <Stack.Screen name="verify" options={{ animation: "slide_from_right" }} />
        <Stack.Screen name="results" options={{ animation: "slide_from_right" }} />
        <Stack.Screen name="assistant" options={{ presentation: "modal" }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Manrope_600SemiBold,
    Manrope_700Bold,
    Manrope_800ExtraBold,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    JetBrainsMono_500Medium,
  });

  if (!fontsLoaded && !fontError) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemePreferenceProvider>
        <I18nProvider>
          <AuthProvider>
            <DraftsProvider>
              <FieldCaptureProvider>
                <FormsProvider>
                  <OrgMissionsProvider>
                    <DrawerProvider>
                      <RootNavigator />
                    </DrawerProvider>
                  </OrgMissionsProvider>
                </FormsProvider>
                <AnimatedSplashOverlay />
              </FieldCaptureProvider>
            </DraftsProvider>
          </AuthProvider>
        </I18nProvider>
      </ThemePreferenceProvider>
    </GestureHandlerRootView>
  );
}
