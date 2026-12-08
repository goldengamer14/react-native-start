# Subscription Tracker

An Expo and React Native application prototype for helping users track
subscriptions, their statuses and renewal dates, overall costs, and current
plans.

The app uses typed sample data and Clerk for email/password authentication.
Subscriptions are not connected to user accounts or persistent storage.

## What is implemented

- A Home dashboard with a sample balance and renewal date.
- A horizontal upcoming-subscriptions carousel.
- A vertically scrolling Home page implemented as a `FlatList`, with dashboard
  content in its header and subscription cards as list rows.
- Expandable subscription cards with plan, payment, status, and date details.
- A custom tab bar for Home, Subscriptions, Insights, and Settings.
- Root launch redirects to the Home tab.
- Clerk sign-up with email-code verification, completion of required profile
  details, and session activation, password sign-in and recovery,
  MFA/device-trust verification, forced password-reset handling, secure session
  caching, and sign-out.
- Auth guards protect the tab navigator and app detail routes.
- Expo splash-screen handling that keeps the splash visible until custom fonts
  are loaded, then falls back to system fonts if loading fails.
- Shared currency, date, and status formatting helpers.

The Subscriptions tab, Insights, onboarding, and subscription detail route are
still placeholders or examples; Settings now includes account details and
sign-out. See
[Current limitations](#current-limitations) and the [project documentation](./docs/README.md)
for details.

## Tech stack

- Expo SDK 58 and Expo Router
- React 19 and React Native 0.88
- TypeScript
- NativeWind 5 and Tailwind CSS 4
- Day.js for date formatting

## Getting started

Copy `.env.example` to `.env` and set the Clerk publishable key from your Clerk
Dashboard. Enable email sign-up, password sign-in, and email verification codes
in the Clerk instance. Never put a Clerk secret key in the client app.

Install dependencies and start the Expo development server:

```sh
npm install
npm run start
```

Use the Expo CLI commands to open a target:

```sh
npm run android
npm run ios
npm run web
```

Additional package scripts include `npm run start-clear` to clear the Expo
cache and `npm run lint` to invoke Expo lint. See
[Development notes](./docs/development.md#validation-notes) for validation
details. There is no test runner configured in this repository.

## Project structure

```text
src/app/            Expo Router layouts, tabs, auth, and detail routes
components/         Shared subscription cards and list heading
constants/          Typed sample data, icons, images, and theme values
lib/                Formatting helpers
assets/             Fonts, icons, and application images
docs/               Product, architecture, screen, data, and development docs
example/            Separate Expo starter example; not part of the app docs
```

## Current limitations

- Subscription data and the displayed balance are sample constants; the balance
  is not calculated from the subscription list.
- Changes are not persisted between launches.
- Subscription data remains sample content and is not associated with the
  signed-in user or persisted. Live synchronization and payment management are
  not implemented.
- Social sign-in and account profile management are not implemented.
- Insights is a placeholder screen.
- The subscription detail route currently displays its route ID rather than
  loading a subscription record.

## Documentation

Start with the [documentation index](./docs/README.md), then see:

- [Product overview](./docs/product-overview.md)
- [Architecture](./docs/architecture.md)
- [Screens and features](./docs/screens-and-features.md)
- [Data and design](./docs/data-and-design.md)
- [Development and configuration](./docs/development.md)
