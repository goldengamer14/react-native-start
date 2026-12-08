import { useAuth, useClerk } from "@clerk/expo";
import { Redirect, router } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";
import {
  AuthButton,
  AuthField,
  AuthNotice,
  AuthScreen,
  AuthTextButton,
} from "@/components/auth/AuthUI";
import { getAuthErrorMessage, validatePassword } from "@/lib/auth";

export default function SessionTaskScreen() {
  const { isLoaded, isSignedIn } = useAuth({ treatPendingAsSignedOut: false });
  const clerk = useClerk();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const isPasswordResetTask = clerk.session?.currentTask?.key === "reset-password";

  const handleUpdatePassword = async () => {
    const passwordError = validatePassword(password);
    if (passwordError) {
      setError(passwordError);
      return;
    }
    if (password !== confirmPassword) {
      setError("The passwords don’t match yet.");
      return;
    }
    if (!clerk.user) {
      setError("Your account is still loading. Please try again.");
      return;
    }
    setError("");
    setIsLoading(true);
    try {
      await clerk.user.updatePassword({
        newPassword: password,
        signOutOfOtherSessions: true,
      });
      router.replace("/(tabs)");
    } catch (requestError) {
      setError(getAuthErrorMessage(requestError));
    } finally {
      setIsLoading(false);
    }
  };

  if (!isLoaded) return null;
  if (!isSignedIn) return <Redirect href="/(auth)/sign-in" />;

  return (
    <AuthScreen
      eyebrow="ACCOUNT SECURITY"
      title={isPasswordResetTask ? "Choose a safer password" : "One more security step"}
      subtitle={
        isPasswordResetTask
          ? "Update your password to protect your account and continue."
          : "Your account needs an additional security step before you can continue."
      }
    >
      {error ? <AuthNotice>{error}</AuthNotice> : null}
      {isPasswordResetTask ? (
        <View className="auth-form">
          <AuthField
            label="New password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            textContentType="newPassword"
            autoComplete="new-password"
            placeholder="At least 8 characters"
          />
          <AuthField
            label="Confirm new password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
            textContentType="newPassword"
            autoComplete="new-password"
            placeholder="Enter it once more"
            returnKeyType="go"
            onSubmitEditing={handleUpdatePassword}
          />
          <Text className="auth-helper">
            Updating your password signs out other active sessions.
          </Text>
          <AuthButton
            title="Update password"
            onPress={handleUpdatePassword}
            loading={isLoading}
          />
        </View>
      ) : (
        <View className="auth-form">
          <Text className="auth-helper">
            This account requirement is not available in this sign-in flow. Please contact support.
          </Text>
          <AuthTextButton
            label="Return to sign in"
            onPress={async () => {
              await clerk.signOut();
              router.replace("/(auth)/sign-in");
            }}
          />
        </View>
      )}
    </AuthScreen>
  );
}
