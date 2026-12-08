import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { SafeAreaView as RNSafeAreaView } from "react-native-safe-area-context";
import { styled } from "nativewind";
import { useClerk, useUser } from "@clerk/expo";
import { router } from "expo-router";
import { useState } from "react";
import { AuthNotice } from "@/components/auth/AuthUI";

export const SafeAreaView = styled(RNSafeAreaView);

const Settings = () => {
  const { user, isLoaded } = useUser();
  const { signOut } = useClerk();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState("");

  const handleSignOut = async () => {
    setIsSigningOut(true);
    setSignOutError("");
    try {
      await signOut();
      router.replace("/(auth)/sign-in");
    } catch {
      setSignOutError("We couldn’t sign you out. Please try again.");
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background p-5">
      <View className="mb-8 mt-4">
        <Text className="text-3xl font-sans-bold text-primary">Your account</Text>
        <Text className="mt-2 text-base font-sans-medium text-muted-foreground">
          Manage your sign-in and account details.
        </Text>
      </View>
      <View className="rounded-3xl border border-border bg-card p-5">
        {isLoaded ? (
          <>
            <Text className="text-lg font-sans-bold text-primary">
              {user?.fullName || "Subscription tracker"}
            </Text>
            <Text className="mt-1 text-sm font-sans-medium text-muted-foreground">
              {user?.primaryEmailAddress?.emailAddress}
            </Text>
          </>
        ) : (
          <ActivityIndicator color="#ea7a53" />
        )}
      </View>
      {signOutError ? <AuthNotice>{signOutError}</AuthNotice> : null}
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: isSigningOut, busy: isSigningOut }}
        className="mt-6 min-h-14 items-center justify-center rounded-2xl border border-accent/30 bg-accent/10 py-4"
        disabled={isSigningOut}
        onPress={handleSignOut}
      >
        {isSigningOut ? (
          <ActivityIndicator color="#ea7a53" />
        ) : (
          <Text className="text-base font-sans-bold text-accent">Sign out</Text>
        )}
      </Pressable>
    </SafeAreaView>
  );
};

export default Settings;
