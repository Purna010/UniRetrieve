# UniRetrieve Mobile App Store & EAS Release Guide

This document outlines the build and release pipeline for the **UniRetrieve React Native Expo Mobile Application** on Android and iOS.

---

## 🛠️ Prerequisites

1. **Install EAS CLI** globally:
   ```bash
   npm install -g eas-cli
   ```

2. **Login to Expo Account**:
   ```bash
   eas login
   ```

3. **Link EAS Project**:
   ```bash
   cd mobile
   eas init --id uniretrieve-campus-asset-recovery
   ```

---

## 📦 Build Profiles (`eas.json`)

| Profile | Target | Artifact | Use Case |
| :--- | :--- | :--- | :--- |
| **`preview`** | Android | Standalone `.apk` | Internal testing, campus sideloading, immediate test distribution |
| **`production`** | Android | App Bundle `.aab` | Google Play Store production release |
| **`production`** | iOS | Archive `.ipa` | Apple TestFlight & App Store release |

---

## 🚀 Running Builds

### 1. Build Standalone Android APK (for Direct Sideloading & Testing)
```bash
cd mobile
eas build --platform android --profile preview
```
* Once completed, EAS provides a direct QR code and download link for the `.apk` file.
* Students can install and run it immediately on any Android device without Google Play.

### 2. Build Production Android App Bundle (`.aab` for Google Play)
```bash
cd mobile
eas build --platform android --profile production
```

### 3. Build Production iOS Archive (`.ipa` for TestFlight / App Store)
```bash
cd mobile
eas build --platform ios --profile production
```

---

## 🔔 Native Push Notifications

* The app registers device push tokens with the UniRetrieve backend endpoint:
  `POST /api/push/register-expo-token`
* The backend dispatches notifications directly via Expo Push Notification service (`https://exp.host/--/api/v2/push/send`).
* Real-time alerts for proximity matches, claim files, and chat messages arrive directly in the Android/iOS notification tray.

---

## ⚙️ Configuration Variables

Set production backend URL before initiating EAS build:
```bash
eas secret:create --name EXPO_PUBLIC_API_URL --value https://uniretrieve.univ/api --type string
```
