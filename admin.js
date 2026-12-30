// ========================================
// TT ESPORTS COMMUNITY
// File: admin.js
// Firebase SDK: 13.5.1
// ========================================

import { auth, db } from "./firebase.js";

import {
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

import {
  collection,
  getDocs
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

import { isAdmin } from "./auth.js";

// ========================================
// COMMON HELPERS
// ========================================

const $ = (id) => document.getElementById(id);

function setText(id, value) {
  const element = $(id);
  if (element) element.textContent = value;
}

function showStatus(message, color = "") {
  const element = $("adminDashboardStatus");

  if (!element) return;

  element.textContent = message;

  if (color) {
    element.style.color = color;
  }
}

// ========================================
// ADMIN ACCESS CONTROL
// ========================================

function checkAdminAccess() {
  return new Promise((resolve) => {
    onAuthStateChanged(auth, (user) => {
      if (!user) {
        window.location.href = "login.html";
        resolve(false);
        return;
      }

      if (!isAdmin(user)) {
        window.location.href = "index.html";
        resolve(false);
        return;
      }

      setText(
        "adminName",
        user.displayName || "Administrator"
      );

      setText(
        "adminEmail",
        user.email || ""
      );

      resolve(true);
    });
  });
}

// ========================================
// LOAD COLLECTION COUNT
// ========================================

async function getCount(collectionName) {
  try {
    const snapshot = await getDocs(
      collection(db, collectionName)
    );

    return snapshot.size;
  } catch (error) {
    console.error(
      `Unable to load ${collectionName}:`,
      error
    );

    return 0;
  }
}

// ========================================
// DASHBOARD STATISTICS
// ========================================

async function loadDashboardStats() {
  showStatus("Loading dashboard...");

  try {
    const [
      tournaments,
      registrations,
      payments,
      results,
      notices
    ] = await Promise.all([
      getCount("tournaments"),
      getCount("registrations"),
      getCount("payments"),
      getCount("results"),
      getCount("notices")
    ]);

    setText("adminTotalTournaments", tournaments);
    setText("adminTotalRegistrations", registrations);
    setText("adminPendingRegistrations", "—");
    setText("adminPendingPayments", "—");
    setText("adminPublishedResults", results);
    setText("adminTotalNotices", notices);

    showStatus("Dashboard loaded successfully.");
  } catch (error) {
    console.error(error);
    showStatus("Dashboard could not be loaded.");
  }
}

// ========================================
// ADMIN LOGOUT
// ========================================

async function handleAdminLogout() {
  const confirmed = confirm(
    "Are you sure you want to logout?"
  );

  if (!confirmed) return;

  try {
    await signOut(auth);
    window.location.href = "login.html";
  } catch (error) {
    console.error("Logout error:", error);
    alert("Logout failed. Please try again.");
  }
}

// ========================================
// INITIALIZE ADMIN PANEL
// ========================================

async function initializeAdminPanel() {
  const allowed = await checkAdminAccess();

  if (!allowed) return;

  const logoutButton = $("adminLogoutBtn");

  if (logoutButton) {
    logoutButton.addEventListener(
      "click",
      handleAdminLogout
    );
  }

  await loadDashboardStats();
}

document.addEventListener(
  "DOMContentLoaded",
  initializeAdminPanel
);