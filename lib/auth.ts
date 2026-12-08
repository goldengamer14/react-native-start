export function validateEmail(value: string): string | undefined {
  const email = value.trim();
  if (!email) return "Enter your email address.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return "Enter a valid email address.";
  }
  return undefined;
}

export function validatePassword(value: string): string | undefined {
  if (!value) return "Enter your password.";
  if (value.length < 8) return "Use at least 8 characters.";
  return undefined;
}

export function getAuthErrorMessage(error: unknown): string {
  if (error && typeof error === "object") {
    const clerkError = error as {
      longMessage?: string;
      message?: string;
      errors?: { longMessage?: string; message?: string }[];
    };
    const firstError = clerkError.errors?.[0];
    return (
      firstError?.longMessage ??
      firstError?.message ??
      clerkError.longMessage ??
      clerkError.message ??
      "We couldn’t complete that request. Please try again."
    );
  }
  return "We couldn’t complete that request. Please try again.";
}
