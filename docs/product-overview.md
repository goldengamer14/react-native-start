# Product overview

## Goal

The application is intended to help users track their subscriptions, monitor
subscription statuses and dates, understand their overall subscription cost,
and stay aware of the plans they currently have.

## Current state

The repository contains an Expo / React Native prototype. It presents a
subscription dashboard using local, hardcoded sample data and has a working
Clerk email/password authentication flow. The home screen
shows a sample balance, upcoming renewals, and subscription cards. The cards
can be expanded to show additional details. Its vertical page is a `FlatList`
whose header contains the dashboard and upcoming carousel, with subscriptions
rendered as list rows. The splash screen is held until the custom fonts load.

Several routes are placeholders. Subscription data has no persistence or
backend integration and is not connected to the authenticated account or a
live subscription provider.

## Scope and status

| Capability | Current status |
| --- | --- |
| Browse sample subscriptions and their details | Implemented with static data |
| Expand a subscription card | Implemented in the home screen |
| Show upcoming subscription examples | Implemented with static data |
| Track user-entered subscriptions across app launches | Not implemented |
| Authenticate users | Implemented with Clerk email/password, email verification and required profile completion, MFA/device trust, password recovery, and forced password-reset handling |
| Calculate overall subscription cost from subscription records | Not implemented; the home balance is a fixed sample value |
| Provide live billing or renewal information | Not implemented |
| Show subscription insights | Placeholder screen |

This table describes the repository's current implementation, not a feature
roadmap. Add planned behavior only when it has been confirmed.

Authentication establishes a Clerk session, but subscription data remains
sample content and is not scoped to the signed-in user. Social sign-in and
account profile management are not implemented.
