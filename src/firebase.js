// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDpvE-7i24X1mCkpK1P6t1eQBQ2fYonsaI",
  authDomain: "waw8-37883.firebaseapp.com",
  projectId: "waw8-37883",
  storageBucket: "waw8-37883.firebasestorage.app",
  messagingSenderId: "991664266600",
  appId: "1:991664266600:web:b50bbc0e58446dbd728add"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;
