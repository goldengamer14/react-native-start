import { useSignUp } from "@clerk/expo";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Platform, Pressable, Text, View } from "react-native";
import {
  AuthButton,
  AuthField,
  AuthLinkRow,
  AuthNotice,
  AuthScreen,
  AuthTextButton,
} from "@/components/auth/AuthUI";
import { getAuthErrorMessage, validateEmail, validatePassword } from "@/lib/auth";

export default function SignUpScreen() {
  const { signUp, fetchStatus } = useSignUp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [code, setCode] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [isCompletingProfile, setIsCompletingProfile] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [legalAccepted, setLegalAccepted] = useState(false);
  const [username, setUsername] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [phoneCode, setPhoneCode] = useState("");
  const [isVerifyingPhone, setIsVerifyingPhone] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [secondsUntilResend, setSecondsUntilResend] = useState(0);

  useEffect(() => {
    if (secondsUntilResend <= 0) return;
    const timeout = setTimeout(() => setSecondsUntilResend((seconds) => seconds - 1), 1000);
    return () => clearTimeout(timeout);
  }, [secondsUntilResend]);

  const startResendCooldown = () => setSecondsUntilResend(30);

  const handleCreateAccount = async () => {
    const nextEmailError = validateEmail(email);
    const nextPasswordError = validatePassword(password);
    setEmailError(nextEmailError ?? "");
    setPasswordError(nextPasswordError ?? "");
    setError("");
    if (nextEmailError || nextPasswordError) return;

    setIsLoading(true);
    try {
      const { error: signUpError } = await signUp.password({
        emailAddress: email.trim().toLowerCase(),
        password,
      });
      if (signUpError) {
        setError(getAuthErrorMessage(signUpError));
        return;
      }

      const { error: codeError } = await signUp.verifications.sendEmailCode();
      if (codeError) {
        setError(getAuthErrorMessage(codeError));
        return;
      }
      setIsVerifying(true);
      startResendCooldown();
    } catch (requestError) {
      setError(getAuthErrorMessage(requestError));
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerify = async () => {
    setError("");
    const normalizedCode = code.replace(/\s/g, "");
    if (!/^\d{6}$/.test(normalizedCode)) {
      setError("Enter the 6-digit code from your email.");
      return;
    }
    setIsLoading(true);
    try {
      // Keep this step idempotent. Clerk may have accepted the code even if a
      // later profile/finalization step failed or the app was interrupted.
      const emailVerification = signUp.verifications.emailAddress;
      if (emailVerification?.status !== "verified") {
        const { error: verifyError } = await signUp.verifications.verifyEmailCode({
          code: normalizedCode,
        });
        if (verifyError) {
          setError(getAuthErrorMessage(verifyError));
          return;
        }
      }
      if (signUp.status === "complete") {
        const { error: finalizeError } = await signUp.finalize({
          navigate: () => router.replace("/(tabs)"),
        });
        if (finalizeError) setError(getAuthErrorMessage(finalizeError));
        return;
      }
      const missing = signUp.missingFields ?? [];
      if (missing.length) {
        setIsCompletingProfile(true);
        return;
      }
      setError(
        "Your email is verified, but your account is still being prepared. Please try again in a moment.",
      );
    } catch (requestError) {
      setError(getAuthErrorMessage(requestError));
    } finally {
      setIsLoading(false);
    }
  };

  const handleCompleteProfile = async () => {
    setError("");
    const missing = (signUp.missingFields ?? []).map(String);
    if (missing.includes("first_name") && !firstName.trim()) {
      setError("Enter your first name to continue.");
      return;
    }
    if (missing.includes("last_name") && !lastName.trim()) {
      setError("Enter your last name to continue.");
      return;
    }
    if (missing.includes("legal_accepted") && !legalAccepted) {
      setError("Please accept the terms to create your account.");
      return;
    }
    if (missing.includes("username") && !username.trim()) {
      setError("Choose a username to continue.");
      return;
    }
    if (missing.includes("phone_number") && !/^\+[1-9]\d{7,14}$/.test(phoneNumber.trim())) {
      setError("Enter a valid phone number with its country code, such as +14155552671.");
      return;
    }
    setIsLoading(true);
    try {
      const updates: Record<string, string | boolean> = {};
      if (missing.includes("first_name")) updates.firstName = firstName.trim();
      if (missing.includes("last_name")) updates.lastName = lastName.trim();
      if (missing.includes("legal_accepted")) updates.legalAccepted = true;
      if (missing.includes("username")) updates.username = username.trim();
      if (missing.includes("phone_number")) updates.phoneNumber = phoneNumber.trim();
      if (missing.includes("email_address_or_phone_number")) {
        updates.emailAddress = email.trim().toLowerCase();
      }
      const { error: updateError } = await signUp.update(updates);
      if (updateError) {
        setError(getAuthErrorMessage(updateError));
        return;
      }
      if (signUp.unverifiedFields?.includes("phone_number")) {
        const { error: phoneCodeError } = await signUp.verifications.sendPhoneCode();
        if (phoneCodeError) {
          setError(getAuthErrorMessage(phoneCodeError));
          return;
        }
        setIsVerifyingPhone(true);
        return;
      }
      await finalizeSignUp();
    } catch (requestError) {
      setError(getAuthErrorMessage(requestError));
    } finally {
      setIsLoading(false);
    }
  };

  const finalizeSignUp = async () => {
    if (signUp.status !== "complete") {
        setError("A required account detail is still missing. Review the fields and try again.");
        return;
    }

    try {
      const { error: finalizeError } = await signUp.finalize({
        navigate: () => router.replace("/(tabs)"),
      });
      if (finalizeError) setError(getAuthErrorMessage(finalizeError));
    } catch (requestError) {
      setError(getAuthErrorMessage(requestError));
    }
  };

  const handleVerifyPhone = async () => {
    const normalizedCode = phoneCode.replace(/\s/g, "");
    if (!/^\d{6}$/.test(normalizedCode)) {
      setError("Enter the 6-digit code from your text message.");
      return;
    }
    setError("");
    setIsLoading(true);
    try {
      const { error: verifyError } = await signUp.verifications.verifyPhoneCode({ code: normalizedCode });
      if (verifyError) {
        setError(getAuthErrorMessage(verifyError));
        return;
      }
      await finalizeSignUp();
    } catch (requestError) {
      setError(getAuthErrorMessage(requestError));
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (secondsUntilResend > 0 || isLoading) return;
    setError("");
    setIsLoading(true);
    try {
      const { error: resendError } = await signUp.verifications.sendEmailCode();
      if (resendError) setError(getAuthErrorMessage(resendError));
      else startResendCooldown();
    } catch (requestError) {
      setError(getAuthErrorMessage(requestError));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthScreen
      eyebrow="YOUR SUBSCRIPTIONS, IN ONE PLACE"
      title={isVerifyingPhone ? "Verify your phone" : isCompletingProfile ? "One last step" : isVerifying ? "Check your inbox" : "Make room for what matters"}
      subtitle={
        isVerifyingPhone
          ? `We sent a verification code to ${phoneNumber}.`
          : isCompletingProfile
          ? "Add the details needed to finish setting up your account."
          : isVerifying
          ? `We sent a 6-digit verification code to ${email.trim()}.`
          : "Create an account to bring your recurring bills into focus."
      }
      footer={
        <AuthLinkRow
          copy="Already tracking with us?"
          label="Sign in"
          href="/(auth)/sign-in"
        />
      }
    >
      {error ? <AuthNotice>{error}</AuthNotice> : null}
      {isVerifyingPhone ? (
        <View className="auth-form">
          <AuthField label="Text message code" value={phoneCode} onChangeText={(value) => setPhoneCode(value.replace(/[^0-9]/g, "").slice(0, 6))} keyboardType="number-pad" textContentType="oneTimeCode" maxLength={6} placeholder="Enter 6-digit code" onSubmitEditing={handleVerifyPhone} />
          <AuthButton title="Verify phone" onPress={handleVerifyPhone} loading={isLoading} />
        </View>
      ) : isCompletingProfile ? (
        <View className="auth-form">
          {(signUp.missingFields ?? []).some((field) => String(field) === "first_name") ? (
            <AuthField label="First name" value={firstName} onChangeText={setFirstName} autoComplete="given-name" textContentType="givenName" placeholder="Your first name" />
          ) : null}
          {(signUp.missingFields ?? []).some((field) => String(field) === "last_name") ? (
            <AuthField label="Last name" value={lastName} onChangeText={setLastName} autoComplete="family-name" textContentType="familyName" placeholder="Your last name" />
          ) : null}
          {(signUp.missingFields ?? []).some((field) => String(field) === "legal_accepted") ? (
            <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: legalAccepted }} onPress={() => setLegalAccepted((accepted) => !accepted)} className="flex-row items-center gap-3 rounded-2xl border border-border p-4">
              <View className={`size-5 rounded border ${legalAccepted ? "border-accent bg-accent" : "border-muted-foreground"}`} />
              <Text className="flex-1 text-sm leading-5 font-sans-medium text-primary">I agree to the terms and privacy policy.</Text>
            </Pressable>
          ) : null}
          {(signUp.missingFields ?? []).some((field) => String(field) === "username") ? (
            <AuthField label="Username" value={username} onChangeText={setUsername} autoCapitalize="none" autoCorrect={false} autoComplete="username" placeholder="Choose a username" />
          ) : null}
          {(signUp.missingFields ?? []).some((field) => String(field) === "phone_number") ? (
            <AuthField label="Phone number" value={phoneNumber} onChangeText={setPhoneNumber} keyboardType="phone-pad" textContentType="telephoneNumber" placeholder="+14155552671" />
          ) : null}
          {(signUp.missingFields ?? []).some((field) => ["email_address", "email_address_or_phone_number"].includes(String(field))) ? (
            <Text className="auth-helper">We’ll use the verified email address {email.trim()}.</Text>
          ) : null}
          {(signUp.missingFields ?? []).some((field) => !["first_name", "last_name", "legal_accepted", "username", "phone_number", "email_address", "email_address_or_phone_number"].includes(String(field))) ? (
            <AuthNotice>{`Your account needs an additional step (${(signUp.missingFields ?? []).filter((field) => !["first_name", "last_name", "legal_accepted", "username", "phone_number", "email_address", "email_address_or_phone_number"].includes(String(field))).map(String).join(", ")}). Contact support so we can help complete your account.`}</AuthNotice>
          ) : null}
          <AuthButton title="Finish creating account" onPress={handleCompleteProfile} loading={isLoading} />
        </View>
      ) : isVerifying ? (
        <View className="auth-form">
          <AuthField
            label="Verification code"
            value={code}
            onChangeText={(value) => setCode(value.replace(/[^0-9]/g, "").slice(0, 6))}
            keyboardType="number-pad"
            textContentType="oneTimeCode"
            autoComplete="one-time-code"
            maxLength={6}
            placeholder="Enter 6-digit code"
            returnKeyType="done"
            onSubmitEditing={handleVerify}
          />
          <AuthButton title="Verify email" onPress={handleVerify} loading={isLoading} />
          <View className="items-center">
            <Text className="auth-helper">Didn’t get the email?</Text>
            <AuthTextButton
              label={secondsUntilResend > 0 ? `Send a new code in ${secondsUntilResend}s` : "Send a new code"}
              onPress={handleResendCode}
              disabled={secondsUntilResend > 0 || isLoading}
            />
            <AuthTextButton
              label="Change email address"
              onPress={() => {
                setIsVerifying(false);
                setCode("");
                setError("");
              }}
            />
          </View>
        </View>
      ) : (
        <View className="auth-form">
          <AuthField
            label="Email address"
            value={email}
            onChangeText={(value) => {
              setEmail(value);
              if (emailError) setEmailError(validateEmail(value) ?? "");
            }}
            error={emailError}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            textContentType="emailAddress"
            autoComplete="email"
            placeholder="you@example.com"
            returnKeyType="next"
          />
          <AuthField
            label="Password"
            value={password}
            onChangeText={(value) => {
              setPassword(value);
              if (passwordError) setPasswordError(validatePassword(value) ?? "");
            }}
            error={passwordError}
            secureTextEntry={!isPasswordVisible}
            textContentType="newPassword"
            autoComplete="new-password"
            placeholder="At least 8 characters"
            returnKeyType="go"
            onSubmitEditing={handleCreateAccount}
            rightAction={
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={isPasswordVisible ? "Hide password" : "Show password"}
                onPress={() => setIsPasswordVisible((visible) => !visible)}
                className="px-2 py-3"
              >
                <Text className="text-xs font-sans-bold text-accent">
                  {isPasswordVisible ? "Hide" : "Show"}
                </Text>
              </Pressable>
            }
          />
          <Text className="auth-helper">Use 8 or more characters for a stronger password.</Text>
          <AuthButton
            title="Create my account"
            onPress={handleCreateAccount}
            loading={isLoading || fetchStatus === "fetching"}
          />
          {Platform.OS === "web" ? <View nativeID="clerk-captcha" /> : null}
          <Text className="px-1 text-center text-xs leading-5 font-sans-medium text-muted-foreground">
            By continuing, you agree to keep your account details accurate and secure.
          </Text>
        </View>
      )}
    </AuthScreen>
  );
}
