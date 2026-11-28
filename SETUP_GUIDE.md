# 🌾 Farmer Calculator — Mana Rythu (మన రైతు)
## Development Environment & Flutter Setup Guide

> [!IMPORTANT]
> Your IDE log showed that Flutter was not found on your system (`SDK path undefined for flutter.bat`). Follow these exact steps to complete the setup.

---

## Step 1: Download & Install Flutter SDK

1. **Download Flutter SDK for Windows**:
   - Visit: [https://docs.flutter.dev/get-started/install/windows/mobile](https://docs.flutter.dev/get-started/install/windows/mobile)
   - Download the official stable zip bundle.
2. **Extract to `C:\flutter`**:
   - Extract the downloaded zip directly into `C:\flutter` (so `flutter.bat` is located at `C:\flutter\bin\flutter.bat`).
   - *Note: Avoid paths with spaces or special characters.*

---

## Step 2: Add Flutter to Windows Environment Variables (PATH)

1. Open Windows **Start Menu** → search **"Environment Variables"** → select **"Edit the system environment variables"**.
2. Click the **"Environment Variables..."** button at the bottom.
3. Under **User variables for Dell**, select **`Path`** and click **Edit**.
4. Click **New** and add:
   ```text
   C:\flutter\bin
   ```
5. Click **OK** on all dialog boxes to save.

---

## Step 3: IDE Configuration (Already Added)

To ensure VS Code / Antigravity IDE immediately recognizes Flutter, the workspace settings file has been configured at [.vscode/settings.json](file:///c:/Users/Dell/OneDrive/Desktop/farmer/.vscode/settings.json):
```json
{
  "dart.flutterSdkPath": "C:\\flutter"
}
```

---

## Step 4: Install Android Studio & Command-Line Tools

1. Download Android Studio from [developer.android.com/studio](https://developer.android.com/studio).
2. Run the installer with default settings.
3. Open Android Studio → **More Actions** (or Tools) → **SDK Manager**:
   - Under **SDK Platforms**: Check **Android 14 (API 34)**.
   - Under **SDK Tools**: Check:
     - **Android SDK Command-line Tools (latest)**
     - **Android SDK Build-Tools**
     - **Android SDK Platform-Tools**
4. Click **Apply** and wait for the download to finish.

---

## Step 5: Accept Android Licenses & Verify

Close and reopen your terminal / PowerShell window (so the updated PATH is loaded), then run:

```powershell
flutter doctor --android-licenses
```
*(Type `y` and press Enter for each license prompt).*

Next, verify the entire environment:

```powershell
flutter doctor
```

You should see checkmarks (✓) for:
- [✓] Flutter
- [✓] Android toolchain
- [✓] Android Studio
- [✓] Connected device or Chrome

---

## Step 6: Run Your Project

All source files for **Farmer Calculator — Mana Rythu** are already generated and ready in this folder.

Run the following commands inside PowerShell:

```powershell
cd C:\Users\Dell\OneDrive\Desktop\farmer


# 1. Fetch all dependencies
flutter pub get

# 2. Run unit tests
flutter test

# 3. Launch the app (with an Android phone connected via USB or emulator open)
flutter run
```
