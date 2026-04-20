import AsyncStorage from "@react-native-async-storage/async-storage";
import { initializeApp, getApps, getApp } from "firebase/app";
import {
  getAuth,
  initializeAuth,
  getReactNativePersistence,
  type Auth
} from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCCaTBZ8hxGFilKz-0HrulxCUtZ6XhZ5PA",
  authDomain: "instabrasil-91039.firebaseapp.com",
  projectId: "instabrasil-91039",
  storageBucket: "instabrasil-91039.firebasestorage.app",
  messagingSenderId: "923323771134",
  appId: "1:923323771134:web:7c0cd5d705e5680190ddaf",
  measurementId: "G-FCGC93W9FQ"
} as const;

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

let authInstance: Auth;

try {
  authInstance = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage)
  });
} catch {
  authInstance = getAuth(app);
}

export const firebaseApp = app;
export const auth = authInstance;
export const db = getFirestore(app);
