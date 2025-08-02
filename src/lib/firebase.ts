// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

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

export { db };
