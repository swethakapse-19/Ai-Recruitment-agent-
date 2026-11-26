
import { initializeApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
} from "firebase/auth";

// Firebase configuration
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: "ai-recruitment-agent-ffe5f.firebaseapp.com",
  projectId: "ai-recruitment-agent-ffe5f",
  storageBucket: "ai-recruitment-agent-ffe5f.firebasestorage.app",
  messagingSenderId: "531654371318",
  appId: "1:531654371318:web:7b5d5948558bc5304049d7",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Firebase Authentication
export const auth = getAuth(app);

// Google Authentication Provider
export const googleProvider = new GoogleAuthProvider();
