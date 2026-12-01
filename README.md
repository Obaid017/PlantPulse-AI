# Groundnut Guard

**Groundnut Disease Detection, Severity Estimation and Early Crop Care**

Final Year Project (FYP) | BS Software Engineering  
**Project status:** Active development

**Repository:** https://github.com/Obaid017/PlantPulse-AI

Groundnut Guard is a farmer-focused mobile application for **groundnut (peanut) leaf disease detection**. Farmers take or select a photo of a groundnut leaf, and the app uses a locally hosted FastAPI service and a trained YOLO11m-Seg model to provide a possible disease class, prediction confidence, an estimated affected-leaf percentage, and visualizations. Successful checks can be saved to Supabase and opened again later.

The project supports early disease screening and crop care. The **PlantPulse-AI** repository name and the existing Android package, Expo slug and recovery scheme are retained for compatibility.

## Current development status

| Feature | Current status |
| --- | --- |
| Real Supabase email/password authentication | Implemented |
| Password recovery through Supabase reset links | Implemented |
| React Native mobile screens and navigation | Implemented |
| App language | English screens. Password reset supports English and Urdu via an existing saved preference. |
| Camera and gallery photo selection | Implemented |
| Automatic photo resizing / JPEG preparation | Implemented; further device testing ongoing |
| FastAPI `POST /predict` with YOLO11m-Seg | Implemented; runs locally on laptop |
| Five groundnut classification classes | Implemented |
| Prediction confidence and uncertainty handling | Implemented; validation still needed |
| OpenCV affected-area percentage and four severity levels | Implemented; estimates are not ground-truth lesion measurements |
| Affected-area red overlay and concentration heatmap | Implemented |
| Save real scans and images to Supabase | Implemented |
| Recent checks, History and complete saved reports | Implemented |
| Disease care and severity-specific advice in English | 16 Supabase combinations with bundled care fallback |
| Medicine reference catalog | Shows source examples and restrictions. Local label verification is pending. |
| Learn | Dedicated bottom tab with disease guides and a video placeholder |
| Community Hub posting and comments | **Not implemented — Coming Soon** |
| Dedicated groundnut / non-leaf image validator | **Not implemented** |
| Full model evaluation, field testing and deployment | In progress / planned |

**No fake scan results are used in the real application.** The app needs a running backend for predictions. Some older project documentation and milestones may still refer to initial setup work; this README reflects the current implementation.

## Groundnut classes and severity

The trained model currently predicts one of five classes:

1. Alternaria Leaf Spot
2. Early Leaf Spot
3. Late Leaf Spot
4. Rust
5. Healthy Leaf

For a non-healthy result, the backend estimates the fraction of the **segmented image region** identified as potentially affected using an OpenCV color-based method:

| Estimated affected area on the photographed leaf | App level |
| --- | --- |
| Above 0% to 25% | Low |
| Above 25% to 50% | Mild |
| Above 50% to 75% | Moderate |
| Above 75% to 100% | Severe |

A diseased-class prediction with **0% estimated affected area** is currently treated as **uncertain**, not a valid disease diagnosis. Healthy leaves do not receive a disease severity level.

**These levels are project-defined categories for one photograph, not field-wide severity or scientifically validated spray thresholds.** The red overlay and heatmap are derived from segmentation/color heuristics; the heatmap is **not Grad-CAM**. The severity method still needs comparison with expert-annotated lesion masks.

## Farmer workflow

1. Sign up or sign in.
2. Open **Check Leaf** and take or choose a clear groundnut-leaf photo.
3. The mobile app prepares the photo and sends it to FastAPI on the local network.
4. YOLO11m-Seg predicts the leaf class and mask. OpenCV estimates affected area for diseased predictions.
5. The app displays the **Plant Health Report**, including confidence, severity and visualizations when appropriate.
6. Farmers can select **View treatment & recommendations** to read treatment, prevention and follow-up advice in English.
7. Successful healthy/diseased reports and images are saved to Supabase and appear under **Home → Recent Leaf Checks** and **History**.
8. **Share to Community** currently displays a **Coming Soon** message; it does not publish anything.

When a result is uncertain, the app asks for another groundnut-leaf photo and does **not** offer disease-specific treatment. A high model confidence alone does not prove the image contains a groundnut leaf. More non-leaf testing and an independent validator are still required.

## Technology stack

| Layer | Technology |
| --- | --- |
| Mobile application | React Native, Expo SDK 58, JavaScript |
| Navigation and UI | React Navigation, React Native, Expo Vector Icons |
| Backend API | Python, FastAPI, Uvicorn |
| Disease prediction | Ultralytics YOLO11m-Seg (`best.pt`) |
| Image processing | OpenCV, NumPy, Pillow |
| Mobile image preparation | Expo Image Picker and Expo Image Manipulator |
| Authentication | Supabase Auth |
| Database | Supabase PostgreSQL with Row Level Security (RLS) |
| Image storage | Private Supabase Storage bucket (`plant-scans`) |
| Source control | Git and GitHub |

**Current architecture:** Expo app → local FastAPI/`/predict` for ML inference; Expo app → Supabase for authentication, saved reports, image storage and recommendation data. The backend is **not** a public production service yet.

## Repository layout

```text
PlantPulse-AI/
├── mobile/
│   ├── App.js
│   ├── app.json and .env.example
│   ├── package.json and package-lock.json
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── constants/
│       ├── context/             # authentication and shared fonts
│       ├── data/                # bundled care and severity lookup
│       ├── locales/
│       ├── navigation/RootNavigator.js
│       ├── screens/             # authentication, tabs, reports and treatment
│       └── services/            # photos, prediction, recovery, history and catalog
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   ├── test_visualizations.py  # manual test client
│   ├── routes/
│   ├── services/
│   │   ├── predictor.py
│   │   ├── severity.py
│   │   └── visualization.py
│   └── models/best.pt          # local only; ignored by Git
├── database/
│   ├── README.md
│   └── migrations/             # scan history, image paths and recommendation catalog
├── docs/
│   ├── DEVELOPMENT_PLAN.md
│   ├── MODULE2_TREATMENT_SETUP.md
│   └── recommendations/        # four source drafts
├── .gitignore
└── README.md
```

Git excludes model weights, datasets, local `.env` files, the Python virtual environment, installed `node_modules`, Expo caches and the generated `mobile/android/` directory. Expo resolves the launcher assets from `mobile/src/assets/`.

## Run locally on Windows

### 1. Requirements

- Windows 11, VS Code, Git
- Node.js and npm
- Python (the development environment has used Python 3.10)
- Expo Go on an Android phone compatible with the project's Expo SDK
- An existing Supabase project
- Laptop and phone on the same Wi-Fi or hotspot, with device-to-device access

Use separate terminals for Expo and FastAPI.

### 2. Supabase and mobile environment

From the project root, copy `mobile/.env.example` to `mobile/.env` and fill in:

```env
EXPO_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR-PUBLISHABLE-KEY
EXPO_PUBLIC_API_URL=http://YOUR-LAPTOP-WIFI-IP:8000
```

Use the **publishable key only** in the mobile app. Never put Supabase secret/service-role credentials into `EXPO_PUBLIC_` values.

Find the current laptop Wi-Fi IPv4 address with:

```powershell
ipconfig
```

Use the IPv4 address under the **active Wi-Fi adapter**, not VMware, WSL or disconnected adapters. A laptop's local IP may change after reconnecting or switching networks. Do not use `127.0.0.1` or `localhost` as the API host on a physical phone.

### 3. Set up the database and storage

For a fresh Supabase project, follow the [database setup](database/README.md) for all four migrations and the private `plant-scans` bucket. Use the existing configuration when running against an already configured project. The app scopes saved images to the farmer's folder and opens them with temporary signed URLs.

### 4. Start the FastAPI backend

In a terminal:

```powershell
cd C:\Users\Obaid\PlantPulse-AI\backend
py -3.10 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn main:app --host 0.0.0.0 --port 8000
```

**Important:** `backend/requirements.txt` now lists the FastAPI, YOLO, OpenCV, NumPy, Pillow and local test dependencies. A fresh install can be large because Ultralytics requires PyTorch. If the virtual environment already exists, skip `py -3.10 -m venv .venv`; install missing packages with the requirements command only.

Place the separately backed-up trained model here:

```text
backend/models/best.pt
```

Test on the laptop:

- `http://127.0.0.1:8000/health` — service status
- `http://127.0.0.1:8000/docs` — FastAPI Swagger interface

Then test from the phone using `http://YOUR-LAPTOP-WIFI-IP:8000/docs`. If the phone cannot open it, check the IP, Wi-Fi/hotspot isolation, firewall and whether the backend is running.

### 5. Start Expo

In a second terminal:

```powershell
cd C:\Users\Obaid\PlantPulse-AI\mobile
npm install
npx expo start --go --clear
```

Scan the Expo QR code with Expo Go for general testing. Use the Android development build below for password recovery. If you edit `mobile/.env`, restart Expo so the application receives the updated API address.

The app needs a **running laptop backend** for ML inference. Supabase services require internet connectivity.

### Password recovery on Android

#### Install and launch the development build

1. In Android Studio’s **SDK Manager**, install **Android SDK Platform 37.0**, **Android SDK Build-Tools 37.0.0**, and **Android SDK Platform-Tools**. Set `ANDROID_HOME` to the SDK location, add its `platform-tools` directory to `PATH`, and make a JDK available through `JAVA_HOME`. [Expo SDK 58 requirements](https://docs.expo.dev/versions/v58.0.0/) · [Expo local Android setup](https://docs.expo.dev/get-started/set-up-your-environment/?buildEnv=local&mode=development-build&platform=android)
2. Enable **Developer options → USB debugging** on the phone. Connect it with a USB data cable, accept the debugging prompt, and confirm `adb devices` lists it as `device`.
3. In PowerShell, run the following from the repository root and select the physical phone. Expo generates the native Android project if needed, builds and installs the debug app, and starts Metro with the existing `mobile/.env`. The Gradle environment setting keeps generated CMake object paths within the limit of the Windows SDK's Ninja version. Set it in the terminal where you run the native build. [Expo local development builds](https://docs.expo.dev/guides/local-app-development/) · [Expo CMake options](https://github.com/expo/expo/blob/main/packages/expo-modules-autolinking/android/expo-gradle-plugin/README.md) · [Expo guidance on Windows file paths](https://docs.expo.dev/troubleshooting/windows-long-paths/)

   ```powershell
   cd mobile
   npm.cmd ci
   Set-Item -LiteralPath 'Env:ORG_GRADLE_PROJECT_expo.android.cmakeObjectPathMax' -Value '240'
   npx.cmd expo run:android --device
   ```

4. Open **Groundnut Guard** on the phone and load the project once before testing a cold launch. An older development build may still use the former **PlantPulse AI** launcher name. Keep Metro running while you test. On later sessions, run `npx.cmd expo start --dev-client` from `mobile`, then open the recent server in the development build or scan Metro’s QR code with the phone. Use the same Wi-Fi network for the QR code.

The installed development build registers the existing `plantpulse-ai` scheme. To check the link locally after the app loads, run this from PowerShell with the phone connected. The app should show **Reset link unavailable** because the command supplies no recovery code. [Expo custom link schemes](https://docs.expo.dev/linking/into-your-app/)

```powershell
adb -d shell am start -W -a android.intent.action.VIEW -c android.intent.category.BROWSABLE -d "plantpulse-ai://reset-password" com.plantpulse.ai
```

#### Test the recovery email on the phone

1. Use the installed development build and an existing test account whose inbox you can open. If the project uses Supabase’s built-in mail service, use a project team member’s email address. The redirect allowlist already contains `plantpulse-ai://reset-password`. Keep the phone connected to Metro and the internet. [Supabase native mobile redirect guide](https://supabase.com/docs/guides/auth/native-mobile-deep-linking) · [Supabase email delivery limits](https://supabase.com/docs/guides/auth/auth-smtp)
2. Start signed out in the development build. Choose **Sign In → Forgot password?**, enter the test account email, and tap **Send Reset Link**. Open the newest reset email on the same phone and tap its link. Approve opening the app if Android or the browser prompts you. Expect **Choose a new password**. To test delivery and deep linking only, stop here and tap **Cancel**.
3. To test the full flow on an account approved for a password change, enter and confirm a new password with at least eight characters, a letter, and a number. Tap **Save new password**. After **Password updated**, return to Sign In, verify the new password works, and check that **History** still shows the account’s scans. Saving the form changes the account’s password.
4. For a cold-launch check, request a fresh email, run `adb -d shell am force-stop com.plantpulse.ai`, then open the email on the same phone while Metro stays running. If Expo opens its development launcher, tap the recent Metro project and close the developer menu if it appears. The app then handles the pending callback. Use a fresh link for each attempt. The recovery request stores its PKCE verifier on that phone.

## Prediction and image handling

- `POST /predict` accepts JPEG, PNG or WebP uploads (maximum **8 MB**, maximum **12 megapixels** at the backend).
- The mobile app prepares camera/gallery images, resizes their longest side to at most **1920 pixels**, and saves them as JPEG before upload.
- The YOLO confidence acceptance threshold is **0.75**.
- An empty detection, low confidence, missing/empty mask, or diseased-class result with no measured affected area returns `uncertain`.
- Only healthy/diseased accepted predictions are stored in scan history.
- Disease red overlays and concentration heatmaps are produced by the Python backend. Healthy results have no severity or lesion visualization.

**Limitations:** A mask and a 75% confidence score are not an independent groundnut-species check. Non-leaf photos can still be misclassified, especially if they resemble the model's learned textures or colors. We need a proper validation dataset and likely negative-image training or a separate groundnut leaf validator.

## Treatment and prevention module

**What to do** opens from accepted new and saved reports. It shows today's actions, disease symptoms and causes, prevention, and follow-up. The app reads the disease and severity match from Supabase, with bundled care available offline.

For a supported disease, the medicine section displays source examples with their conditions, water quantity and additional ingredient when documented. Product Details keeps the source link and essential restrictions. Local approval is unverified, and the photographed leaf's severity never determines a spray rate. Healthy reports show care and prevention only. See the [treatment module guide](docs/MODULE2_TREATMENT_SETUP.md).

## Community Hub

The report's **Share to Community** action shows **Coming Soon**. The Community screen draft remains in the source for future work. The current bottom tabs are Home, Check Leaf, History, Learn and Profile.

## Testing checklist

- [ ] Sign up, verify email (when enabled), sign in and restore session
- [ ] Test recovery links on a physical Android development build, including English and an existing saved Urdu preference
- [ ] Take a photo and choose one from the gallery
- [ ] Automatically prepare a large photo without exceeding the upload limit
- [ ] Run a real healthy groundnut sample
- [ ] Run real samples for all four disease classes
- [ ] Verify severity percentage, level, red overlay and heatmap
- [ ] Check an unrelated object; it should not trigger a treatment recommendation
- [ ] Confirm disease + 0% affected area is treated as uncertain
- [ ] Confirm uncertain results hide treatment and Community actions
- [ ] Verify accepted scans save in Supabase and open with images from History
- [ ] Test all 16 disease/severity advice combinations in English
- [ ] Verify Community shows Coming Soon and does not publish anything
- [ ] Open each tab and verify the Learn guides and video placeholder
- [ ] Test with different phones, camera resolutions and network conditions

These are **manual test cases**, not claims that they have all passed.

## Work still required

1. **Non-leaf and wrong-crop rejection:** collect representative positive and negative images; evaluate false acceptance/rejection; improve the validator.
2. **ML validation:** verify disease classification on independent images and compare lesion estimates against annotated regions.
3. **Medicine verification:** confirm up-to-date Pakistan-registered groundnut labels, suitable diseases, dose, timing and safety restrictions before offering actual spray prescriptions.
4. **Historical advice:** consider saving the recommendation version with scan history.
5. **Community module:** implement posts, comments, photo uploads and suitable moderation/privacy controls.
6. **Production readiness:** improve the backend dependency manifest, authentication/authorization between services, testing, Docker and deployment to a stable HTTPS endpoint.

## GitHub and backups

This repository is already connected to GitHub. To publish additional local changes:

```powershell
git status
git add <paths-you-want-to-commit>
git diff --cached --name-only
git commit -m "Describe the update"
git push origin main
```

Never commit `mobile/.env`, backend secrets, datasets or trained model weights. Back up `backend/models/best.pt` separately (for example, in a private cloud drive).

---

**Groundnut Guard is a working FYP prototype under active development.** Its prediction and treatment information need further validation before field deployment.
