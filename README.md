# Neon Arrow Escape

A procedural, tap-based arrow puzzle game built with React Native and Expo.

## Running Locally

1. Install dependencies: `npm install`
2. Start the Metro bundler: `npx expo start`
3. Press `a` to run on an Android emulator, or scan the QR code with Expo Go on your physical device.

## EAS Build & Submit to Google Play

This project is configured for EAS Build and Submit. Follow these steps to build the Android App Bundle (AAB) and submit it to the Play Store.

### Prerequisites
1. Create an Expo account at [expo.dev](https://expo.dev) if you haven't already.
2. Install the EAS CLI: `npm install -g eas-cli`
3. Log in to EAS: `eas login`
4. Register the project with EAS: `eas build:configure` (if not already done).

### Building for Production
Run the following command to build the Android App Bundle (.aab) suitable for Play Store submission:

```bash
eas build --platform android --profile production
```

EAS will handle signing credentials automatically (it will generate a keystore for you if this is the first time).

### Submitting to Google Play Store

1. Ensure you have a Google Play Console developer account.
2. Create the app in the Google Play Console (must match the package name `com.neonarrowescape.game`).
3. Set up Google Service Account credentials. Save the JSON key to `./google-api-key.json` in the project root. (Do not commit this file to Git!).
4. Run the EAS submit command:

```bash
eas submit -p android --profile production
```

This will upload your AAB to the internal testing track (as configured in `eas.json`). From the Play Console, you can promote it to Beta or Production.
