// Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";
import {
  getAuth,
  signInAnonymously,
  onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";
import {
  getDatabase,
  ref as dbRef,
  push,
  set,
  onChildAdded,
  remove,
  onChildRemoved,
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-database.js";
import { GoogleGenerativeAI } from "https://esm.run/@google/generative-ai";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "Firebase の API キーが必要です",
  authDomain: "Firebase の API キーが必要です",
  databaseURL: "Firebase の API キーが必要です",
  projectId: "Firebase の API キーが必要です",
  storageBucket: "Firebase の API キーが必要です",
  messagingSenderId: "Firebase の API キーが必要です",
  appId: "Firebase の API キーが必要です",
};

// Initialize
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getDatabase(app);
export const genAI = new GoogleGenerativeAI("Gemini AI の API キーが必要です");
export const model = genAI.getGenerativeModel({
  model: "gemini-2.0-flash-lite",
});
