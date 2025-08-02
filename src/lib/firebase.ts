// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

// Your web app's Firebase configuration
const firebaseConfig = {
  "projectId": "authflow-iwuq8",
  "appId": "1:64090214435:web:ca2465bcd9742042c0e196",
  "storageBucket": "authflow-iwuq8.firebasestorage.app",
  "apiKey": "AIzaSyDK2nHdhlRN8eskZ7VFQ-wz32xS9QFeVag",
  "authDomain": "authflow-iwuq8.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "64090214435"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);
const auth = getAuth(app, {
    persistence: undefined,
    // This is a workaround for a known issue with Firebase Auth and Next.js.
    // It ensures that the auth state is correctly retrieved on the client-side.
    // We are explicitly setting the auth domain to prevent the `auth/configuration-not-found` error.
    authDomain: "authflow-iwuq8.firebaseapp.com",
});

export { db, auth };
