// ========================================
// TT ESPORTS COMMUNITY
// File: player.js
// Firebase SDK: 13.5.1
// ========================================

import { auth, db } from "./firebase.js";

import {
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

import {
  collection,
  getDocs,
  query,
  where,
  doc,
  getDoc
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

// ========================================
// COMMON HELPERS
// ========================================

const $ = (id) => document.getElementById(id);

function setText(id, value) {
  const element = $(id);
  if (element) element.textContent = value ?? "";
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function formatDate(value) {
  if (!value) return "Not available";

  const date = value.toDate
    ? value.toDate()
    : new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

function showMessage(id, message) {
  const element = $(id);
  if (element) element.textContent = message;
}

// ========================================
// PLAYER AUTHENTICATION
// ========================================

let currentPlayer = null;

function requirePlayer() {
  return new Promise((resolve) => {
    onAuthStateChanged(auth, (user) => {
      if (!user) {
        currentPlayer = null;

        window.location.href = "login.html";

        resolve(null);
        return;
      }

      currentPlayer = user;

      displayPlayerInfo(user);

      resolve(user);
    });
  });
}

// ========================================
// PLAYER INFORMATION
// ========================================

function displayPlayerInfo(user) {
  setText(
    "playerName",
    user.displayName || "Player"
  );

  setText(
    "playerEmail",
    user.email || ""
  );

  setText(
    "profileName",
    user.displayName || "Player"
  );

  setText(
    "profileEmail",
    user.email || ""
  );

  setText(
    "playerUID",
    user.uid || ""
  );

  const photoElements = document.querySelectorAll(
    "#playerPhoto, #profilePhoto"
  );

  photoElements.forEach((image) => {
    if (user.photoURL) {
      image.src = user.photoURL;
      image.alt = user.displayName || "Player";
    }
  });
}

// ========================================
// PLAYER REGISTRATIONS
// ========================================

async function loadMyTournaments() {
  const container =
    $("myTournamentList") ||
    $("playerTournamentList");

  if (!container || !currentPlayer) return;

  showMessage(
    "myTournamentStatus",
    "Loading your tournaments..."
  );

  try {
    const registrationQuery = query(
      collection(db, "registrations"),
      where("userId", "==", currentPlayer.uid)
    );

    const snapshot = await getDocs(registrationQuery);

    if (snapshot.empty) {
      container.innerHTML =
        "<p>You have not registered for any tournament yet.</p>";

      setText("myTournamentCount", "0");

      return;
    }

    const registrations = snapshot.docs.map((item) => ({
      id: item.id,
      ...item.data()
    }));

    const cards = await Promise.all(
      registrations.map(async (registration) => {
        let tournamentName =
          registration.tournamentName || "Tournament";

        if (registration.tournamentId) {
          try {
            const tournamentSnapshot = await getDoc(
              doc(
                db,
                "tournaments",
                registration.tournamentId
              )
            );

            if (tournamentSnapshot.exists()) {
              const tournamentData =
                tournamentSnapshot.data();

              tournamentName =
                tournamentData.title ||
                tournamentData.name ||
                tournamentName;
            }
          } catch (error) {
            console.error(
              "Tournament information error:",
              error
            );
          }
        }

        const status = String(
          registration.status || "Pending"
        );

        return `
          <article class="tournament-card">
            <div class="tournament-card-content">

              <h3>
                ${escapeHTML(tournamentName)}
              </h3>

              <p>
                <strong>Registration ID:</strong>
                ${escapeHTML(registration.id)}
              </p>

              <p>
                <strong>Status:</strong>
                ${escapeHTML(status)}
              </p>

              <p>
                <strong>Registered:</strong>
                ${escapeHTML(
                  formatDate(registration.createdAt)
                )}
              </p>

            </div>
          </article>
        `;
      })
    );

    container.innerHTML = cards.join("");

    setText(
      "myTournamentCount",
      registrations.length
    );

    showMessage(
      "myTournamentStatus",
      "Your tournaments loaded successfully."
    );

  } catch (error) {
    console.error(
      "My tournaments error:",
      error
    );

    showMessage(
      "myTournamentStatus",
      "Unable to load your tournaments."
    );
  }
}

// ========================================
// PLAYER PAYMENT STATUS
// ========================================

async function loadMyPayments() {
  const container = $("myPaymentList");

  if (!container || !currentPlayer) return;

  try {
    const paymentQuery = query(
      collection(db, "payments"),
      where("userId", "==", currentPlayer.uid)
    );

    const snapshot = await getDocs(paymentQuery);

    if (snapshot.empty) {
      container.innerHTML =
        "<p>No payment records found.</p>";

      return;
    }

    const payments = snapshot.docs.map((item) => ({
      id: item.id,
      ...item.data()
    }));

    container.innerHTML = payments.map((payment) => `
      <article class="payment-card">

        <h3>
          ${escapeHTML(
            payment.tournamentName || "Tournament Payment"
          )}
        </h3>

        <p>
          <strong>Amount:</strong>
          ৳${escapeHTML(payment.amount ?? "0")}
        </p>

        <p>
          <strong>Reference:</strong>
          ${escapeHTML(payment.reference || "Not available")}
        </p>

        <p>
          <strong>Status:</strong>
          ${escapeHTML(payment.status || "Pending")}
        </p>

        <p>
          <strong>Submitted:</strong>
          ${escapeHTML(formatDate(payment.submittedAt))}
        </p>

      </article>
    `).join("");

  } catch (error) {
    console.error("Payment status error:", error);

    container.innerHTML =
      "<p>Unable to load payment information.</p>";
  }
}

// ========================================
// PLAYER LOGOUT
// ========================================

async function playerLogout() {
  try {
    await signOut(auth);

    window.location.href = "login.html";

  } catch (error) {
    console.error("Logout error:", error);

    alert("Logout failed. Please try again.");
  }
}

// ========================================
// NAVIGATION
// ========================================

function setupPlayerNavigation() {
  const logoutButtons = [
    $("playerLogoutBtn"),
    $("logoutBtn")
  ];

  logoutButtons.forEach((button) => {
    if (button) {
      button.addEventListener(
        "click",
        playerLogout
      );
    }
  });
}

// ========================================
// INITIALIZE PLAYER SYSTEM
// ========================================

async function initializePlayerSystem() {
  setupPlayerNavigation();

  const user = await requirePlayer();

  if (!user) return;

  await Promise.all([
    loadMyTournaments(),
    loadMyPayments()
  ]);
}

document.addEventListener(
  "DOMContentLoaded",
  initializePlayerSystem
);