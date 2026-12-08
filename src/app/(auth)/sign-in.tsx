import { useSignIn } from "@clerk/expo";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";
import {
  AuthButton,
  AuthField,
  AuthLinkRow,
  AuthNotice,
  AuthScreen,
  AuthTextButton,
} from "@/components/auth/AuthUI";
import { getAuthErrorMessage, validateEmail, validatePassword } from "@/lib/auth";

type Step = "credentials" | "verification" | "reset-code" | "new-password";
type SecondFactor = "email_code" | "phone_code" | "totp" | "backup_code";

export default function SignInScreen() {
  const { signIn, fetchStatus } = useSignIn();
  const [step, setStep] = useState<Step>("credentials");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [secondFactor, setSecondFactor] = useState<SecondFactor | null>(null);
  const [isPasswordReset, setIsPasswordReset] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [secondsUntilResend, setSecondsUntilResend] = useState(0);
  const [error, setError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  useEffect(() => {
    if (secondsUntilResend <= 0) return;
    const timeout = setTimeout(() => setSecondsUntilResend((seconds) => seconds - 1), 1000);
    return () => clearTimeout(timeout);
  }, [secondsUntilResend]);

  const finishSignIn = async () => {
    if (signIn.status !== "complete") {
      setError("There are more steps to complete. Please try again or contact support.");
      return;
    }
    const { error: finalizeError } = await signIn.finalize({
      navigate: ({ session }) => {
        if (session?.currentTask) {
          setError("One more account security step is required. Contact support to continue.");
          return;
        }
        router.replace("/(tabs)");
      },
    });
    if (finalizeError) setError(getAuthErrorMessage(finalizeError));
  };

  const requestSecondFactor = async () => {
    const available = signIn.supportedSecondFactors;
    const strategies =
      signIn.status === "needs_client_trust"
        ? (["email_code", "phone_code"] as const)
        : (["email_code", "totp", "phone_code", "backup_code"] as const);
    const strategy = strategies.find(
      (candidate) => available.some((factor) => factor.strategy === candidate),
    );
    if (!strategy) {
      setError("This account requires a verification method that isn’t available in this app. Contact support for help signing in.");
      return;
    }
    setSecondFactor(strategy);
    setCode("");
    setStep("verification");
    if (strategy === "email_code") {
      const { error: factorError } = await signIn.mfa.sendEmailCode();
      if (factorError) setError(getAuthErrorMessage(factorError));
      else setSecondsUntilResend(30);
    } else if (strategy === "phone_code") {
      const { error: factorError } = await signIn.mfa.sendPhoneCode();
      if (factorError) setError(getAuthErrorMessage(factorError));
      else setSecondsUntilResend(30);
    }
  };

  const handleSignIn = async () => {
    const nextEmailError = validateEmail(email);
    const nextPasswordError = password ? undefined : "Enter your password.";
    setEmailError(nextEmailError ?? "");
    setPasswordError(nextPasswordError ?? "");
    setError("");
    if (nextEmailError || nextPasswordError) return;
    setIsLoading(true);
    try {
      const { error: signInError } = await signIn.password({
        emailAddress: email.trim().toLowerCase(),
        password,
      });
      if (signInError) {
        setError("Email or password didn’t match. Try again, or reset your password.");
        return;
      }
      if (signIn.status === "complete") {
        await finishSignIn();
      } else if (
        signIn.status === "needs_second_factor" ||
        signIn.status === "needs_client_trust"
      ) {
        await requestSecondFactor();
      } else if (signIn.status === "needs_new_password") {
        const { error: codeError } = await signIn.resetPasswordEmailCode.sendCode();
        if (codeError) {
          setError(getAuthErrorMessage(codeError));
          return;
        }
        setIsPasswordReset(true);
        setStep("reset-code");
      } else {
        setError("We couldn’t finish signing you in. Check your details and try again.");
      }
    } catch (requestError) {
      setError(getAuthErrorMessage(requestError));
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerify = async () => {
    setError("");
    const submittedCode = code.trim();
    if (!submittedCode || (secondFactor !== "backup_code" && !/^\d{6}$/.test(submittedCode))) {
      setError(secondFactor === "backup_code" ? "Enter your backup code." : "Enter the 6-digit code.");
      return;
    }
    setIsLoading(true);
    try {
      let verifyError: unknown;
      if (secondFactor === "email_code") {
        ({ error: verifyError } = await signIn.mfa.verifyEmailCode({ code: submittedCode }));
      } else if (secondFactor === "phone_code") {
        ({ error: verifyError } = await signIn.mfa.verifyPhoneCode({ code: submittedCode }));
      } else if (secondFactor === "totp") {
        ({ error: verifyError } = await signIn.mfa.verifyTOTP({ code: submittedCode }));
      } else if (secondFactor === "backup_code") {
        ({ error: verifyError } = await signIn.mfa.verifyBackupCode({ code: submittedCode }));
      }
      if (verifyError) {
        setError(getAuthErrorMessage(verifyError));
        return;
      }
      await finishSignIn();
    } catch (requestError) {
      setError(getAuthErrorMessage(requestError));
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartPasswordReset = async () => {
    const nextEmailError = validateEmail(email);
    setEmailError(nextEmailError ?? "");
    setError("");
    if (nextEmailError) return;
    setIsLoading(true);
    try {
      const { error: createError } = await signIn.create({
        identifier: email.trim().toLowerCase(),
      });
      if (createError) {
        setError(getAuthErrorMessage(createError));
        return;
      }
      const { error: sendError } = await signIn.resetPasswordEmailCode.sendCode();
      if (sendError) {
        setError(getAuthErrorMessage(sendError));
        return;
      }
      setIsPasswordReset(true);
      setCode("");
      setStep("reset-code");
      setSecondsUntilResend(30);
    } catch (requestError) {
      setError(getAuthErrorMessage(requestError));
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetCode = async () => {
    setError("");
    if (!/^\d{6}$/.test(code.trim())) {
      setError("Enter the 6-digit code from your email.");
      return;
    }
    setIsLoading(true);
    try {
      const { error: verifyError } = await signIn.resetPasswordEmailCode.verifyCode({
        code: code.trim(),
      });
      if (verifyError) {
        setError(getAuthErrorMessage(verifyError));
        return;
      }
      setStep("new-password");
    } catch (requestError) {
      setError(getAuthErrorMessage(requestError));
    } finally {
      setIsLoading(false);
    }
  };

  const handleSetNewPassword = async () => {
    const nextPasswordError = validatePassword(newPassword);
    if (nextPasswordError) {
      setError(nextPasswordError);
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("The passwords don’t match yet.");
      return;
    }
    setError("");
    setIsLoading(true);
    try {
      const { error: updateError } = await signIn.resetPasswordEmailCode.submitPassword({
        password: newPassword,
      });
      if (updateError) {
        setError(getAuthErrorMessage(updateError));
        return;
      }
      if (signIn.status === "needs_second_factor") {
        await requestSecondFactor();
      } else {
        await finishSignIn();
      }
    } catch (requestError) {
      setError(getAuthErrorMessage(requestError));
    } finally {
      setIsLoading(false);
    }
  };

  const returnToCredentials = async () => {
    await signIn.reset();
    setStep("credentials");
    setIsPasswordReset(false);
    setSecondFactor(null);
    setCode("");
    setError("");
  };

  const isBusy = isLoading || fetchStatus === "fetching";
  const title =
    step === "verification"
      ? "A quick security check"
      : step === "reset-code"
        ? isPasswordReset
          ? "Check your inbox"
          : "Reset your password"
        : step === "new-password"
          ? "Choose a new password"
          : "Welcome back";
  const subtitle =
    step === "verification"
      ? secondFactor === "totp"
        ? "Enter the code from your authenticator app."
        : secondFactor === "backup_code"
          ? "Enter one of your saved backup codes."
          : `Enter the code sent to ${email.trim()}.`
      : step === "reset-code"
        ? isPasswordReset
          ? `If there’s an account for ${email.trim()}, we’ve sent a password reset code.`
          : "Enter the email address on your account and we’ll send a reset code."
        : step === "new-password"
          ? "Use a new password you haven’t used for this account."
          : "Pick up where you left off with your subscriptions.";

  return (
    <AuthScreen
      title={title}
      subtitle={subtitle}
      footer={
        <AuthLinkRow
          copy="New here?"
          label="Create an account"
          href="/(auth)/sign-up"
        />
      }
    >
      {error ? <AuthNotice>{error}</AuthNotice> : null}
      {step === "credentials" ? (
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
            textContentType="password"
            autoComplete="current-password"
            placeholder="Your password"
            returnKeyType="go"
            onSubmitEditing={handleSignIn}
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
          <AuthTextButton
            label="Forgot password?"
            onPress={() => {
              setError("");
              setStep("reset-code");
              setIsPasswordReset(false);
            }}
          />
          <AuthButton
            title="Sign in"
            onPress={handleSignIn}
            loading={isBusy}
          />
          <Text className="text-center text-xs font-sans-medium text-muted-foreground">
            Your details stay private and are only used to secure your account.
          </Text>
        </View>
      ) : step === "verification" ? (
        <View className="auth-form">
          <AuthField
            label={secondFactor === "backup_code" ? "Backup code" : "Verification code"}
            value={code}
            onChangeText={(value) =>
              setCode(
                secondFactor === "backup_code"
                  ? value.slice(0, 24)
                  : value.replace(/[^0-9]/g, "").slice(0, 6),
              )
            }
            keyboardType={secondFactor === "backup_code" ? "default" : "number-pad"}
            autoCapitalize={secondFactor === "backup_code" ? "characters" : "none"}
            textContentType="oneTimeCode"
            autoComplete="one-time-code"
            maxLength={secondFactor === "backup_code" ? 24 : 6}
            placeholder={secondFactor === "backup_code" ? "Enter a backup code" : "Enter 6-digit code"}
            returnKeyType="done"
            onSubmitEditing={handleVerify}
          />
          <AuthButton title="Verify and continue" onPress={handleVerify} loading={isBusy} />
          {secondFactor === "email_code" || secondFactor === "phone_code" ? (
            <AuthTextButton
              label={secondsUntilResend > 0 ? `Send another code in ${secondsUntilResend}s` : "Send another code"}
              onPress={async () => {
                if (secondsUntilResend > 0 || isBusy) return;
                setError("");
                setIsLoading(true);
                try {
                  const { error: resendError } =
                    secondFactor === "email_code"
                      ? await signIn.mfa.sendEmailCode()
                      : await signIn.mfa.sendPhoneCode();
                  if (resendError) setError(getAuthErrorMessage(resendError));
                  else setSecondsUntilResend(30);
                } catch (requestError) {
                  setError(getAuthErrorMessage(requestError));
                } finally {
                  setIsLoading(false);
                }
              }}
              disabled={isBusy || secondsUntilResend > 0}
            />
          ) : null}
          <AuthTextButton label="Use a different account" onPress={returnToCredentials} />
        </View>
      ) : step === "reset-code" ? (
        <View className="auth-form">
          {!isPasswordReset ? (
            <>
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
              />
              <AuthButton
                title="Send reset code"
                onPress={handleStartPasswordReset}
                loading={isBusy}
              />
            </>
          ) : (
            <>
              <AuthField
                label="Password reset code"
                value={code}
                onChangeText={(value) => setCode(value.replace(/[^0-9]/g, "").slice(0, 6))}
                keyboardType="number-pad"
                textContentType="oneTimeCode"
                autoComplete="one-time-code"
                maxLength={6}
                placeholder="Enter 6-digit code"
                returnKeyType="done"
                onSubmitEditing={handleResetCode}
              />
              <AuthButton title="Continue" onPress={handleResetCode} loading={isBusy} />
              <AuthTextButton
                label={secondsUntilResend > 0 ? `Send another code in ${secondsUntilResend}s` : "Send another code"}
                onPress={async () => {
                  if (secondsUntilResend > 0 || isBusy) return;
                  setError("");
                  setIsLoading(true);
                  try {
                    const { error: resendError } = await signIn.resetPasswordEmailCode.sendCode();
                    if (resendError) setError(getAuthErrorMessage(resendError));
                    else setSecondsUntilResend(30);
                  } catch (requestError) {
                    setError(getAuthErrorMessage(requestError));
                  } finally {
                    setIsLoading(false);
                  }
                }}
                disabled={isBusy || secondsUntilResend > 0}
              />
            </>
          )}
          <AuthTextButton label="Back to sign in" onPress={returnToCredentials} />
        </View>
      ) : (
        <View className="auth-form">
          <AuthField
            label="New password"
            value={newPassword}
            onChangeText={setNewPassword}
            secureTextEntry={!isPasswordVisible}
            textContentType="newPassword"
            autoComplete="new-password"
            placeholder="At least 8 characters"
          />
          <AuthField
            label="Confirm new password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry={!isPasswordVisible}
            textContentType="newPassword"
            autoComplete="new-password"
            placeholder="Enter it once more"
            returnKeyType="go"
            onSubmitEditing={handleSetNewPassword}
          />
          <AuthButton title="Update password" onPress={handleSetNewPassword} loading={isBusy} />
          <AuthTextButton label="Back to sign in" onPress={returnToCredentials} />
        </View>
      )}
    </AuthScreen>
  );
}
