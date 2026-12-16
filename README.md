# Fish in Sea

A dating app prototype. You name the people you already have a crush on, and Spark shows people you have never met who could be your crush.

This is a practice app. People, sightings, chats, and dates are sample data stored on the phone. Nothing is sent to a server until you finish the [Setup](#setup) and [Server contract](#server-contract) below. Every place that needs a server says so in the app.

## Tabs

**Spark.** People you have never met who could be your crush. Open a card to see prompts, taste, place, what they are good at, character, and when they are free. A radius slider limits distance.

**Crush.** Three lists:

- **Private crush.** People you know from Contacts, Meta (Facebook and Instagram), and X, with the source next to the name.
- **Public crush.** A public figure. Add a name, and optionally a company and a photo. Find searches Wikipedia.
- **Street Crush.** Someone you saw nearby. Note their gender and what they wore, then drop a pin where you saw them. **I saw** and **Saw me** are listed with a free map (OpenStreetMap tiles, no key needed).

Each list has a **Crushed** section for the ones you added, with swipe to **Remove**.

**Date.** Meetups from a mutual crush or a street crush, plus **Messages** with the people you matched. Confirm a time or leave it waiting.

**Me.** Profile photo (a selfie with its time), other photos you can reorder, About Me with prompts, when you are free, and Account: sign-in method, discovery (distance, age range, who to show), notifications, privacy, connections, blocked people, safety tips, help, terms, privacy policy, log out, and delete account.

Also in the app: onboarding on first sign-in, a bell with in-app alerts, a match moment, and unmatch, block, and report from every profile and chat.

### What is practice-only until a server exists

- **Chat.** Replies are automatic. Live messaging needs a server.
- **Push notifications.** Alerts appear inside the app only.
- **Report and block.** Saved on the phone. Moderation needs a server.
- **Matching real people and friend import.** Meta and X only give friend and follower lists to a server with approved access.
- **Terms, Privacy Policy, Safety tips.** Draft text. A lawyer must review it before launch.

## Run it

```bash
npm install
npx expo start
```

Open it in an iOS simulator or Expo Go for everything except real sign-in. Real Google, Apple, Meta, and X sign-in need a development build because they use native URL schemes:

```bash
npx expo run:ios      # or: npx expo run:android
```

With no keys set, every provider runs in practice mode: it signs you in as a sample person and tells you so on screen.

In development only, open `exp://<host>/--/(tabs)?autologin=1` to skip the sign-in screen with a sample profile.

## Setup

Copy `.env.example` to `.env` (it is git-ignored) and fill in the values below. Restart `npx expo start` after any change. Every key is optional and turns on one provider.

App identifiers used everywhere: **URL scheme** `fishinsea`, **iOS bundle ID** `app.fishinsea`, **Android package** `app.fishinsea`. `app.config.ts` adds the extra URL schemes Google and Meta need from your `.env` values.

### Google

1. Open [Google Cloud console](https://console.cloud.google.com/), create or pick a project, then **APIs & Services > OAuth consent screen**. Choose External, add the `openid`, `profile`, and `email` scopes, and add yourself as a test user.
2. **APIs & Services > Credentials > Create credentials > OAuth client ID**.
   - Type **iOS**, bundle ID `app.fishinsea`. Copy the Client ID into `EXPO_PUBLIC_GOOGLE_CLIENT_ID`.
   - Type **Android**, package `app.fishinsea`, and the SHA-1 of your signing key (`eas credentials`, or the debug keystore). Copy the Client ID into `EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID`.
   - Type **Web application** (used for web builds). Copy the Client ID into `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`.
3. Redirect URIs are derived for you: iOS `com.googleusercontent.apps.<your-ios-id-prefix>:/oauthredirect`, Android `app.fishinsea:/oauthredirect`. Nothing to type in the console for iOS or Android.

### Apple

1. [Apple Developer](https://developer.apple.com/account) > **Certificates, Identifiers & Profiles > Identifiers**. Open the App ID `app.fishinsea` (create it if needed) and turn on **Sign in with Apple**.
2. Build with a provisioning profile for that App ID (`eas build` creates one). `app.json` already has `usesAppleSignIn`. No `.env` value is needed. Apple sign-in works on real iOS 13+ devices and the simulator when signed in to an Apple ID.

### Meta (Facebook and Instagram)

1. [Meta for Developers](https://developers.facebook.com/apps) > **Create app**, use case **Authenticate and request data from users with Facebook Login**.
2. **App settings > Basic**: copy the **App ID** into `EXPO_PUBLIC_META_APP_ID`. Add platform **iOS** with bundle ID `app.fishinsea` and **Android** with package `app.fishinsea` and your key hash.
3. **Facebook Login > Settings > Valid OAuth Redirect URIs**: add `fb<your App ID>://authorize` (for example `fb1234567890://authorize`).
4. The app asks for `public_profile` and `email`. Friend lists need App Review and a server (see below).
5. Switch the app to **Live** when you are ready for people other than developers and testers.

### X

1. [X developer portal](https://developer.x.com/en/portal/dashboard) > your project > **Add App** (or open the existing one) > **User authentication settings > Set up**.
2. Type of app: **Native App** (public client with PKCE). Permissions: **Read**.
3. **Callback URI / Redirect URL**: `fishinsea://auth`. Website URL: your site.
4. **Keys and tokens > OAuth 2.0 Client ID**: copy it into `EXPO_PUBLIC_X_CLIENT_ID`. The Client Secret is not used on the phone; if you refresh tokens on a server, keep it there.
5. The app asks for `tweet.read users.read offline.access`. Follower lists need a paid API tier and a server.

### Phone contacts

No key. Contacts ask for permission when the person taps the button. If they say no, the app shows an **Open Settings** link.

### Support email

Set `EXPO_PUBLIC_SUPPORT_EMAIL` to a real address. Help > Email support opens it.

### Environment variables

| Variable | Where it comes from |
| --- | --- |
| `EXPO_PUBLIC_GOOGLE_CLIENT_ID` | Google Cloud console, iOS OAuth client |
| `EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID` | Google Cloud console, Android OAuth client |
| `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` | Google Cloud console, Web OAuth client |
| `EXPO_PUBLIC_META_APP_ID` | Meta for Developers, App settings > Basic |
| `EXPO_PUBLIC_X_CLIENT_ID` | X developer portal, OAuth 2.0 Client ID |
| `EXPO_PUBLIC_API_URL` | Your server (see below). Empty means practice backend |
| `EXPO_PUBLIC_TILE_URL` | Optional tile server URL template for the map |
| `EXPO_PUBLIC_SUPPORT_EMAIL` | A mailbox you read |

`EXPO_PUBLIC_` values are bundled into the app, so only put client IDs and public URLs here. Never put a client secret or an app secret in `.env`.

### How sign-in behaves

- Google and X use the authorization-code flow with PKCE. Meta uses the token flow. Apple uses the native sheet.
- Tokens are kept in the iOS Keychain or Android Keystore (`expo-secure-store`). The person stays signed in after a restart. Expired tokens refresh on launch. If Apple says the account was revoked, the app signs out.
- Cancel, errors, and a denied permission show a plain message and leave the person where they were.
- Disconnecting a connection revokes its token with the provider and tells the server to forget it.
- Log out clears the session. Delete account also resets everything stored on the phone.

## Server contract

All server-only steps sit behind one interface, `src/logic/backend.ts`. Set `EXPO_PUBLIC_API_URL` to a server that implements these `POST` routes with JSON bodies:

| Route | Body | Returns |
| --- | --- | --- |
| `/auth/meta/exchange` | `{ token }` | `{ accessToken, expiresAt? }` a 60-day token (needs the app secret) |
| `/auth/<provider>/refresh` | `{ refreshToken }` | `{ accessToken, refreshToken?, expiresAt? }` |
| `/connections/<meta or x>` | `{ token }` | `[{ id, name, source }]` friends or followers |
| `/connections/<provider>/forget` | `{}` | any 2xx |

Chat, push notifications, moderation, and real matching would be added as new routes beside these.

## Free map

Street Crush maps use the public OpenStreetMap raster tiles with the attribution shown on the map. No Google Maps key, no paid SDK. CARTO's free raster tiles now require an API key, so they are not used. OpenStreetMap's public tile server is for light use ([tile usage policy](https://operations.osmfoundation.org/policies/tiles/)); before a large launch, point `EXPO_PUBLIC_TILE_URL` at your own or a commercial tile server (a URL template with `{z}`, `{x}`, `{y}`).

## Checks

```bash
npx tsc --noEmit
npx expo lint
npx expo-doctor
```
