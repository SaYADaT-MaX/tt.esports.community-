// ========================================
// TT ESPORTS COMMUNITY
// File: firebase.js
// Firebase SDK: 13.5.1
// ========================================

// Firebase App
import {
  initializeApp
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";

// Firebase Authentication
import {
  getAuth,
  GoogleAuthProvider
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

// Firebase Firestore
import {
  getFirestore
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

// Firebase Analytics
import {
  getAnalytics,
  isSupported
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-analytics.js";

// ========================================
// FIREBASE CONFIGURATION
// ========================================

const firebaseConfig = {
  apiKey: "AIzaSyD1YxHuXw_GpkMc0Gxu8n_mco1MA9LhjwE",
  authDomain: "tt-esports-community.firebaseapp.com",
  projectId: "tt-esports-community",
  storageBucket: "tt-esports-community.firebasestorage.app",
  messagingSenderId: "450312611069",
  appId: "1:450312611069:web:f74d8054703e4790b74a94",
  measurementId: "G-FKP47KYNNG"
};

// ========================================
// INITIALIZE FIREBASE
// ========================================

const app = initializeApp(firebaseConfig);

// ========================================
// AUTHENTICATION
// ========================================

const auth = getAuth(app);

// Google Provider
const googleProvider = new GoogleAuthProvider();

googleProvider.setCustomParameters({
  prompt: "select_account"
});

// ========================================
// FIRESTORE DATABASE
// ========================================

const db = getFirestore(app);

// ========================================
// GOOGLE ANALYTICS
// ========================================

let analytics = null;

isSupported()
  .then((supported) => {
    if (supported) {
      analytics = getAnalytics(app);
    }
  })
  .catch((error) => {
    console.warn("Analytics unavailable:", error);
  });

// ========================================
// EXPORT FIREBASE SERVICES
// ========================================

export {
  app,
  auth,
  db,
  googleProvider,
  analytics
};