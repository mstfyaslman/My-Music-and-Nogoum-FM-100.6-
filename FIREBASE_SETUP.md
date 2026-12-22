# Firebase setup — MyMusic Egypt

This repository is configured to use the existing Firebase project `mymusic-58b72`.

## Hosting configuration
- Firebase project alias: `default` → `mymusic-58b72`
- Hosting public directory: repository root (the current app is a static `index.html` site)
- GitHub Actions workflow: `.github/workflows/firebase-hosting.yml`
- Pull requests targeting `main` deploy a 7-day preview channel.
- Commits pushed to `main` deploy to the live Hosting channel.

## Required one-time setup in Firebase Console
1. Open https://console.firebase.google.com/project/mymusic-58b72/overview
2. Register a Web app from Project settings → General → Your apps → Add app → Web (`</>`). Suggested nickname: `MyMusic Web`.
3. Copy the Web SDK configuration values into the existing `firebaseConfig` object in `index.html`: `apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, and `appId`. Keep `projectId` as `mymusic-58b72`. Do not put service-account private keys in frontend code.
4. In Authentication → Sign-in method, enable Email/Password.
5. In Hosting, complete the initial setup and create/enable the default Hosting site for this project.
6. Create a narrowly scoped deployment service account with Firebase Hosting Admin access (and any minimum permissions required by the Hosting deploy action). Store its JSON key in the GitHub repository secret named `FIREBASE_SERVICE_ACCOUNT_MYMUSIC_58B72`. Never paste the private key into chat or commit it to the repository.

## Important backend readiness
The app already imports Firebase Authentication, Firestore, and Storage SDKs, but its Web config currently has empty `apiKey`, `storageBucket`, and `appId` values. Authentication and data features will remain unavailable until the registered Web app configuration is added.

Before public launch, configure and test Firestore and Storage security rules, authorized domains, upload limits, abuse/report handling, and moderation. Do not enable public writes or unrestricted file uploads. Any displayed creator revenue split in the current prototype is illustrative only and must not be treated as an approved payment or partner agreement.

## Deploy
After the one-time Console and GitHub secret setup, merge the reviewed pull request into `main`. GitHub Actions will deploy the live Hosting site automatically. Pull requests targeting `main` receive temporary preview channels.
