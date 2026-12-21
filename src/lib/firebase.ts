"use client";

import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const missingConfig = Object.values(firebaseConfig).some((v) => !v);
const placeholderConfig = Object.values(firebaseConfig).some(
  (v) =>
    typeof v === "string" &&
    (v.includes("your-project") ||
      v.includes("1234567890") ||
      v.includes("abcdef123456")),
);

const app = !missingConfig && !placeholderConfig
  ? getApps().length
    ? getApp()
    : initializeApp(firebaseConfig)
  : null;

export const auth = app ? getAuth(app) : null;
export const googleProvider = new GoogleAuthProvider();
export const firebaseReady = !missingConfig && !placeholderConfig;
export const firebaseConfigError = missingConfig
  ? "Missing Firebase env values."
  : placeholderConfig
    ? "Firebase env still has placeholder values."
    : null;

