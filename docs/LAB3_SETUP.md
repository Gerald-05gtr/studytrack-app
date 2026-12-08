# StudyTrack - Installation and Reproducibility

## Requirements

- Android Studio
- Android SDK 37.0
- Java 25
- Node.js 22 recommended
- Firebase CLI 15.37.0
- Git

## Install dependencies

    npm ci --prefix functions
    npm ci --prefix security-tests

## Start Firebase

    firebase emulators:start --project demo-studytrack-lab3 --only auth,firestore,functions

## Seed the database

Open another terminal:

    npm --prefix functions run seed

## Connect Android

    adb reverse tcp:9099 tcp:9099
    adb reverse tcp:8080 tcp:8080
    adb reverse tcp:5001 tcp:5001

Repeat forwarding after restarting the Android emulator.

## Build the application

    gradlew.bat :app:assembleDebug
    gradlew.bat :app:installDebug

## Demo Accounts

| Email | Password |
|---|---|
| student.a@example.com | StudyTrack123! |
| student.b@example.com | StudyTrack123! |

These accounts are for local emulator testing only.

## Firebase Services

| Service | Port |
|---|---|
| Authentication | 9099 |
| Firestore | 8080 |
| Cloud Functions | 5001 |
| Emulator UI | 4000 |

## Run unit tests

    gradlew.bat :app:testDebugUnitTest

## Run security tests

    firebase emulators:exec --config firebase.test.json --only firestore --project demo-studytrack-lab3-rules "node security-tests/tests/lab3.test.cjs"

Security testing runs on a separate Firestore port 8180.

No production Cloud Functions deployment is required.