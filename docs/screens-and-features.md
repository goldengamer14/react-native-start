# Screens and features

Route groups such as `(tabs)` and `(auth)` are organizational and do not form
part of the route URL.

## Main tabs

| Screen | Source | Current behavior |
| --- | --- | --- |
| Home | [`src/app/(tabs)/index.tsx`](<../src/app/(tabs)/index.tsx>) | Uses a vertical `FlatList` as the page container. Its header shows the signed-in Clerk user's profile image and name (email fallback), balance and date, and a horizontal upcoming-renewal carousel; subscription cards are the vertical list rows. A card can be expanded to display payment, category, start date, renewal date, and status. Subscription data comes from constants. |
| Subscriptions | [`src/app/(tabs)/subscriptions.tsx`](<../src/app/(tabs)/subscriptions.tsx>) | Shows links for Spotify and Claude examples. |
| Insights | [`src/app/(tabs)/insights.tsx`](<../src/app/(tabs)/insights.tsx>) | Placeholder text; no calculations or reports are shown. |
| Settings | [`src/app/(tabs)/settings.tsx`](<../src/app/(tabs)/settings.tsx>) | Shows the signed-in user's name and email and provides a sign-out action. |

The custom tab bar is configured in
[`src/app/(tabs)/_layout.tsx`](<../src/app/(tabs)/_layout.tsx>). Its screen names
and icons are listed in [`constants/data.ts`](../constants/data.ts).
Opening the root path `/` redirects to the Home tab through
[`src/app/index.tsx`](../src/app/index.tsx).

## Other routes

| Screen | Source | Current behavior |
| --- | --- | --- |
| Onboarding | [`src/app/onboarding.tsx`](../src/app/onboarding.tsx) | Placeholder content and a link back to Home. |
| Sign in | [`src/app/(auth)/sign-in.tsx`](<../src/app/(auth)/sign-in.tsx>) | Email/password sign-in, error feedback, MFA and device-trust challenges (email, phone, TOTP, and backup code), and email-code password recovery. |
| Sign up | [`src/app/(auth)/sign-up.tsx`](<../src/app/(auth)/sign-up.tsx>) | Email/password account creation, email verification and resend cooldown, completion of required name, username, phone, or legal acceptance fields, phone verification when required, then session activation. Email verification is not repeated after Clerk marks the address verified. |
| Security task | [`src/app/(auth)/session-task.tsx`](<../src/app/(auth)/session-task.tsx>) | Handles Clerk's forced password-reset session task with password validation and signs out other sessions. |
| Subscription detail | [`src/app/subscriptions/[id].tsx`](../src/app/subscriptions/[id].tsx) | Displays the route's `id` parameter and a link back to the Subscriptions tab. It does not look up or edit subscription data. |

## Not yet implemented

- Creating, editing, deleting, or persisting subscriptions.
- User-specific subscription data or persistence. Clerk authenticates users, but
  the dashboard still displays hardcoded sample data.
- Social sign-in and user-managed profile/security settings.
- Custom setup flows for optional organization-selection or MFA-enrollment
  session tasks; MFA challenges during sign-in are supported.
- Computing aggregate costs from subscription records.
- Live status, payment, or renewal synchronization.
- Working actions for the list headings' “View all” controls.
- Insights or configurable settings.

These are gaps relative to the product goal, not promises about future scope.
