import { useCallback, useRef, useState } from "react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import * as SplashScreen from "expo-splash-screen";
import { COLORS } from "../constants/colors";
import LaunchSplash from "../components/ui/LaunchSplash";

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [showSplash, setShowSplash] = useState(true);
  const splashHiddenRef = useRef(false);

  const handleReadyToReveal = useCallback(() => {
    if (splashHiddenRef.current) return;
    splashHiddenRef.current = true;
    SplashScreen.hideAsync().catch(() => {});
  }, []);

  const handleSplashFinish = useCallback(() => {
    setShowSplash(false);
  }, []);

  return (
    <SafeAreaProvider>
      <View style={{ flex: 1, backgroundColor: COLORS.background }}>
        <StatusBar style="light" />
        <Stack screenOptions={{ headerShown: false }} />
        {showSplash && (
          <LaunchSplash
            onReadyToReveal={handleReadyToReveal}
            onFinish={handleSplashFinish}
          />
        )}
      </View>
    </SafeAreaProvider>
  );
}

