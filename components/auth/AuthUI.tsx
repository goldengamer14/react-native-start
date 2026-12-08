import { Link } from "expo-router";
import type { Href } from "expo-router";
import type { ReactNode } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from "react-native";
import { SafeAreaView as NativeSafeAreaView } from "react-native-safe-area-context";
import { styled } from "nativewind";

const SafeAreaView = styled(NativeSafeAreaView);

export function AuthScreen({
  eyebrow = "SUBSCRIPTION TRACKER",
  title,
  subtitle,
  children,
  footer,
}: {
  eyebrow?: string;
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <SafeAreaView className="auth-safe-area">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          className="auth-scroll"
          contentContainerClassName="auth-content"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="auth-brand-block">
            <View className="auth-logo-wrap">
              <View className="auth-logo-mark">
                <Text className="auth-logo-mark-text">S</Text>
              </View>
              <View>
                <Text className="auth-wordmark">Subscript</Text>
                <Text className="auth-wordmark-sub">{eyebrow}</Text>
              </View>
            </View>
            <Text className="auth-title">{title}</Text>
            <Text className="auth-subtitle">{subtitle}</Text>
          </View>
          <View className="auth-card">{children}</View>
          {footer}
          <View className="mt-7 flex-row items-center justify-center gap-2">
            <View className="size-2 rounded-full bg-success" />
            <Text className="text-xs font-sans-medium text-muted-foreground">
              Your account details are protected
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export function AuthField({
  label,
  error,
  className,
  rightAction,
  ...inputProps
}: TextInputProps & {
  label: string;
  error?: string;
  className?: string;
  rightAction?: ReactNode;
}) {
  return (
    <View className="auth-field">
      <Text className="auth-label">{label}</Text>
      {rightAction ? (
        <View
          className={`auth-input min-h-14 flex-row items-center ${error ? "auth-input-error" : ""}`}
        >
          <TextInput
            {...inputProps}
            accessibilityLabel={label}
            className={`min-h-12 flex-1 py-0 text-base font-sans-medium text-primary ${className ?? ""}`}
            placeholderTextColor="#74736e"
            selectionColor="#ea7a53"
          />
          {rightAction}
        </View>
      ) : (
        <TextInput
          {...inputProps}
          accessibilityLabel={label}
          className={`auth-input min-h-14 ${error ? "auth-input-error" : ""} ${className ?? ""}`}
          placeholderTextColor="#74736e"
          selectionColor="#ea7a53"
        />
      )}
      {error ? <Text className="auth-error">{error}</Text> : null}
    </View>
  );
}

export function AuthNotice({ children }: { children: string }) {
  return (
    <View
      accessibilityRole="alert"
      className="rounded-2xl border border-destructive/20 bg-destructive/5 px-4 py-3"
    >
      <Text className="text-sm font-sans-medium text-destructive">{children}</Text>
    </View>
  );
}

export function AuthButton({
  title,
  onPress,
  loading = false,
  disabled = false,
}: {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
}) {
  const unavailable = loading || disabled;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: unavailable, busy: loading }}
      className={`auth-button min-h-14 justify-center ${unavailable ? "auth-button-disabled" : ""}`}
      disabled={unavailable}
      onPress={onPress}
    >
      {loading ? (
        <ActivityIndicator color="#081126" />
      ) : (
        <Text className="auth-button-text">{title}</Text>
      )}
    </Pressable>
  );
}

export function AuthLinkRow({
  copy,
  label,
  href,
}: {
  copy: string;
  label: string;
  href: Href;
}) {
  return (
    <View className="auth-link-row">
      <Text className="auth-link-copy">{copy}</Text>
      <Link href={href} className="auth-link">
        {label}
      </Link>
    </View>
  );
}

export function AuthTextButton({
  label,
  onPress,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      className="self-start py-2"
    >
      <Text className={`auth-link ${disabled ? "opacity-40" : ""}`}>
        {label}
      </Text>
    </Pressable>
  );
}
