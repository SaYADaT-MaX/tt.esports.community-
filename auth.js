/* ========================================
   TT ESPORTS COMMUNITY
   File: auth.js
   Firebase SDK: 13.5.1
======================================== */

import {
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

import {
  auth,
  googleProvider
} from "./firebase.js";

// Admin Emails
const ADMIN_EMAILS = [
  "dxttamim420@gmail.com",
  "mdsayadathossain2007@gmail.com"
];

// Google Login
export async function loginWithGoogle() {
  try {
    const result = await signInWithPopup(
      auth,
      googleProvider
    );

    return result.user;
  } catch (error) {
    console.error("Google Login Error:", error);
    throw error;
  }
}

// Google Sign Up
export async function signupWithGoogle() {
  try {
    const result = await signInWithPopup(
      auth,
      googleProvider
    );

    return result.user;
  } catch (error) {
    console.error("Google Signup Error:", error);
    throw error;
  }
}

// Logout
export async function logoutUser() {
  try {
    await signOut(auth);
    window.location.href = "index.html";
  } catch (error) {
    console.error("Logout Error:", error);
    throw error;
  }
}

// Check Login Status
export function watchAuthState(callback) {
  return onAuthStateChanged(auth, callback);
}

// Check Admin Email
export function isAdmin(user) {
  if (!user || !user.email) {
    return false;
  }

  return ADMIN_EMAILS.includes(
    user.email.toLowerCase()
  );
}

// Get Current User
export function getCurrentUser() {
  return auth.currentUser;
}