# Firebase setup — MyMusic Egypt

The repository's Firebase Hosting files target the existing project `mymusic-58b72`.

## Repository configuration
- `.firebaserc` selects `mymusic-58b72` as the default Firebase project.
- `firebase.json` serves the static site from the repository root (where `index.html` is located).
- `.github/workflows/firebase-hosting.yml` deploys to the live Hosting channel on pushes to `main`, and supports manual dispatch.
- The existing workflow expects the GitHub Actions repository secret `FIREBASE_SERVICE_ACCOUNT`.

## Required one-time setup in Firebase Console
1. Open https://console.firebase.google.com/project/mymusic-58b72/overview
2. Register a Web app: Project settings → General → Your apps → Add app → Web (`</>`). Suggested nickname: `MyMusic Web`.
3. Copy the Web SDK configuration into the `firebaseConfig` object in `index.html`: `apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, and `appId`. Keep `projectId` as `mymusic-58b72`.
4. In Authentication → Sign-in method, enable Email/Password.
5. In Hosting, complete the initial setup and create/enable the default Hosting site for this project.
6. Configure a deployment service account with the minimum required Firebase Hosting deployment permissions. Add its JSON credential as the GitHub repository Actions secret named `FIREBASE_SERVICE_ACCOUNT`. Never paste the private key into chat or commit it to the repository.

## Current app readiness
The application imports Firebase Authentication, Firestore, and Storage SDKs, but the Web config currently has empty `apiKey`, `storageBucket`, and `appId` values. Authentication and data features will remain unavailable until the registered Web app configuration is added.

Before public launch, configure and test Firestore and Storage security rules, authorized domains, upload limits, abuse/report handling, and moderation. Do not enable public writes or unrestricted file uploads. Any displayed creator revenue split in the current prototype is illustrative only and is not an approved payment or partner agreement.

## Deployment
After the Console setup and GitHub secret are complete, merge the reviewed pull request into `main`. The existing GitHub Actions workflow will deploy the live Hosting site on the next push to `main`, or it can be started manually from the Actions tab.
