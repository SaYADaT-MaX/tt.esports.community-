// ========================================
// TT ESPORTS COMMUNITY
// File: app.js
// Version: 1.2
// Firebase SDK: 13.5.1
// ========================================

import {
  db,
  auth,
  googleProvider
} from "./firebase.js";

import {
  signInWithPopup
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

import {
  collection,
  getDocs,
  doc,
  getDoc,
  query,
  orderBy
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

// ========================================
// COMMON HELPERS
// ========================================

const $ = (id) => document.getElementById(id);

function setText(id, value) {
  const element = $(id);
  if (element) element.textContent = value;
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
  if (!value) return "Date not available";

  const date = value.toDate
    ? value.toDate()
    : new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date not available";
  }

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

function showStatus(id, message) {
  const element = $(id);
  if (element) element.textContent = message;
}

// ========================================
// GOOGLE AUTHENTICATION
// ========================================

function getPostLoginDestination() {
  const params = new URLSearchParams(window.location.search);
  const requestedPage = params.get("next");

  // Only allow a simple local HTML filename.
  if (
    requestedPage &&
    /^[a-z0-9-]+\.html$/i.test(requestedPage)
  ) {
    return requestedPage;
  }

  return "index.html";
}

function getAuthErrorMessage(error) {
  const errorCode = error?.code || "";

  const messages = {
    "auth/popup-closed-by-user":
      "Google sign-in window was closed. Please try again.",

    "auth/popup-blocked":
      "Your browser blocked the Google popup. Allow pop-ups and try again.",

    "auth/unauthorized-domain":
      "This website domain is not authorized in Firebase. Add your website domain in Firebase Authentication settings.",

    "auth/network-request-failed":
      "Network connection failed. Check your internet and try again.",

    "auth/cancelled-popup-request":
      "Another sign-in window is already open. Please try again.",

    "auth/operation-not-allowed":
      "Google Sign-In is not enabled in Firebase Authentication.",

    "auth/too-many-requests":
      "Too many attempts. Please wait a while and try again."
  };

  return messages[errorCode] ||
    error?.message ||
    "Google sign-in failed. Please try again.";
}

function setupGoogleAuthentication() {
  const authButtons = [
    {
      buttonId: "googleLoginBtn",
      statusId: "loginStatus",
      loadingText: "Connecting to Google..."
    },
    {
      buttonId: "googleSignupBtn",
      statusId: "signupStatus",
      loadingText: "Creating your account..."
    }
  ];

  authButtons.forEach((config) => {
    const button = $(config.buttonId);

    if (!button) return;

    // Prevent duplicate event listeners.
    if (button.dataset.authListenerAdded === "true") {
      return;
    }

    button.dataset.authListenerAdded = "true";

    const originalHTML = button.innerHTML;

    button.addEventListener("click", async () => {
      if (button.disabled) return;

      button.disabled = true;
      showStatus(config.statusId, config.loadingText);

      try {
        const result = await signInWithPopup(
          auth,
          googleProvider
        );

        const user = result.user;

        console.log("Google authentication successful:", {
          uid: user.uid,
          email: user.email
        });

        showStatus(
          config.statusId,
          "Google sign-in successful. Redirecting..."
        );

        const destination = getPostLoginDestination();

        window.location.replace(destination);

      } catch (error) {
        console.error("Google authentication error:", error);

        showStatus(
          config.statusId,
          getAuthErrorMessage(error)
        );

        button.disabled = false;
        button.innerHTML = originalHTML;
      }
    });
  });
}

// ========================================
// NAVIGATION
// ========================================

function setupNavigation() {
  const menuToggle = $("menuToggle");
  const navMenu = $("navMenu");

  if (menuToggle && navMenu) {
    menuToggle.addEventListener("click", () => {
      navMenu.classList.toggle("active");

      const expanded =
        navMenu.classList.contains("active");

      menuToggle.setAttribute(
        "aria-expanded",
        String(expanded)
      );
    });
  }

  document.querySelectorAll("#navMenu a").forEach((link) => {
    link.addEventListener("click", () => {
      navMenu?.classList.remove("active");
      menuToggle?.setAttribute("aria-expanded", "false");
    });
  });

  setText("currentYear", new Date().getFullYear());
}

// ========================================
// FIRESTORE DATA
// ========================================

async function getCollectionData(collectionName) {
  try {
    const snapshot = await getDocs(
      collection(db, collectionName)
    );

    return snapshot.docs.map((item) => ({
      id: item.id,
      ...item.data()
    }));

  } catch (error) {
    console.error(
      `Error loading ${collectionName}:`,
      error
    );

    return [];
  }
}

// ========================================
// TOURNAMENT CARD
// ========================================

function tournamentCard(tournament) {
  const title = escapeHTML(
    tournament.title ||
    tournament.name ||
    "Untitled Tournament"
  );

  const type = escapeHTML(
    tournament.type || "Tournament"
  );

  const status = escapeHTML(
    tournament.status || "Upcoming"
  );

  const date = escapeHTML(
    formatDate(tournament.date || tournament.startDate)
  );

  const entryFee =
    Number(tournament.entryFee || tournament.fee || 0);

  const feeText = entryFee > 0
    ? `৳${entryFee}`
    : "Free";

  return `
    <article class="tournament-card">
      <div class="tournament-card-content">

        <span class="tournament-type">${type}</span>

        <h3>${title}</h3>

        <p>
          <strong>Date:</strong> ${date}
        </p>

        <p>
          <strong>Entry:</strong> ${feeText}
        </p>

        <p>
          <strong>Status:</strong> ${status}
        </p>

        <a
          href="tournament-details.html?id=${encodeURIComponent(tournament.id)}"
          class="btn btn-primary"
        >
          View Details
        </a>

      </div>
    </article>
  `;
}

// ========================================
// NOTICE CARD
// ========================================

function noticeCard(notice) {
  return `
    <article class="notice-card">

      <div class="notice-card-content">

        <span class="notice-category">
          ${escapeHTML(notice.category || "General")}
        </span>

        <h3>
          ${escapeHTML(notice.title || "Notice")}
        </h3>

        <p>
          ${escapeHTML(
            notice.shortDescription ||
            notice.description ||
            ""
          )}
        </p>

        <small>
          ${escapeHTML(
            formatDate(notice.date || notice.createdAt)
          )}
        </small>

      </div>

    </article>
  `;
}

// ========================================
// RESULT CARD
// ========================================

function resultCard(result) {
  return `
    <article class="result-card">

      <h3>
        ${escapeHTML(
          result.title ||
          result.tournamentName ||
          "Tournament Result"
        )}
      </h3>

      <p>
        <strong>Champion:</strong>
        ${escapeHTML(
          result.championSquad ||
          result.champion ||
          "Not announced"
        )}
      </p>

      <p>
        <strong>Runner-up:</strong>
        ${escapeHTML(
          result.runnerUpSquad ||
          result.runnerUp ||
          "Not announced"
        )}
      </p>

      <p>
        ${escapeHTML(result.description || "")}
      </p>

    </article>
  `;
}

// ========================================
// HOME PAGE
// ========================================

async function loadHomePage() {
  const tournamentContainer = $("homeFeaturedTournaments");
  const upcomingContainer = $("homeUpcomingTournaments");
  const liveContainer = $("homeLiveTournaments");
  const noticeContainer = $("homeNoticeList");
  const resultContainer = $("homeLatestResults");

  if (
    !tournamentContainer &&
    !upcomingContainer &&
    !liveContainer &&
    !noticeContainer &&
    !resultContainer
  ) return;

  const [
    tournaments,
    notices,
    results,
    registrations
  ] = await Promise.all([
    getCollectionData("tournaments"),
    getCollectionData("notices"),
    getCollectionData("results"),
    getCollectionData("registrations")
  ]);

  const publishedTournaments = tournaments.filter(
    (item) =>
      String(item.status || "").toLowerCase() !== "draft" &&
      item.published !== false
  );

  const publishedNotices = notices.filter(
    (item) =>
      String(item.status || "").toLowerCase() === "published" ||
      item.published === true
  );

  const publishedResults = results.filter(
    (item) => item.published === true
  );

  if (tournamentContainer) {
    tournamentContainer.innerHTML =
      publishedTournaments
        .slice(0, 3)
        .map(tournamentCard)
        .join("") ||
      "<p>No tournaments available.</p>";
  }

  if (upcomingContainer) {
    const upcoming = publishedTournaments.filter(
      (item) =>
        String(item.status || "").toLowerCase() === "upcoming"
    );

    upcomingContainer.innerHTML =
      upcoming.slice(0, 4).map(tournamentCard).join("") ||
      "<p>No upcoming tournaments.</p>";
  }

  if (liveContainer) {
    const live = publishedTournaments.filter(
      (item) =>
        String(item.status || "").toLowerCase() === "live"
    );

    liveContainer.innerHTML =
      live.slice(0, 4).map(tournamentCard).join("") ||
      "<p>No live tournaments.</p>";
  }

  if (noticeContainer) {
    noticeContainer.innerHTML =
      publishedNotices
        .slice(0, 4)
        .map(noticeCard)
        .join("") ||
      "<p>No notices available.</p>";
  }

  if (resultContainer) {
    resultContainer.innerHTML =
      publishedResults
        .slice(0, 3)
        .map(resultCard)
        .join("") ||
      "<p>No results published yet.</p>";
  }

  setText("totalTournaments", tournaments.length);
  setText("totalRegistrations", registrations.length);

  setText(
    "completedTournaments",
    tournaments.filter(
      (item) =>
        String(item.status || "").toLowerCase() === "completed"
    ).length
  );

  setText("totalResults", publishedResults.length);
}

// ========================================
// ALL TOURNAMENTS PAGE
// ========================================

let allTournaments = [];

function renderTournamentList(list, containerId) {
  const container = $(containerId);

  if (!container) return;

  container.innerHTML =
    list.map(tournamentCard).join("") ||
    "<p>No tournaments found.</p>";
}

function filterTournaments() {
  const search = (
    $("tournamentSearch")?.value || ""
  ).toLowerCase();

  const type = (
    $("tournamentTypeFilter")?.value || "all"
  ).toLowerCase();

  const status = (
    $("tournamentStatusFilter")?.value || "all"
  ).toLowerCase();

  const filtered = allTournaments.filter((item) => {
    const title = String(
      item.title || item.name || ""
    ).toLowerCase();

    const itemType = String(
      item.type || ""
    ).toLowerCase();

    const itemStatus = String(
      item.status || ""
    ).toLowerCase();

    const matchesSearch = title.includes(search);

    const matchesType =
      type === "all" || itemType === type;

    const matchesStatus =
      status === "all" || itemStatus === status;

    return (
      matchesSearch &&
      matchesType &&
      matchesStatus
    );
  });

  renderTournamentList(filtered, "allTournamentList");

  setText("allTournamentCount", allTournaments.length);

  setText(
    "freeTournamentCount",
    allTournaments.filter(
      (item) =>
        String(item.type || "").toLowerCase() === "free"
    ).length
  );

  setText(
    "paidTournamentCount",
    allTournaments.filter(
      (item) =>
        String(item.type || "").toLowerCase() === "paid"
    ).length
  );

  const emptyState = $("tournamentEmptyState");

  if (emptyState) {
    emptyState.classList.toggle(
      "hidden",
      filtered.length !== 0
    );
  }
}

async function loadTournamentsPage() {
  if (!$("allTournamentList")) return;

  showStatus(
    "tournamentEmptyState",
    "Loading tournaments..."
  );

  allTournaments = await getCollectionData("tournaments");

  allTournaments = allTournaments.filter(
    (item) =>
      item.published !== false &&
      String(item.status || "").toLowerCase() !== "draft"
  );

  filterTournaments();

  $("tournamentSearch")?.addEventListener(
    "input",
    filterTournaments
  );

  $("tournamentTypeFilter")?.addEventListener(
    "change",
    filterTournaments
  );

  $("tournamentStatusFilter")?.addEventListener(
    "change",
    filterTournaments
  );

  $("resetTournamentFilters")?.addEventListener(
    "click",
    () => {
      if ($("tournamentSearch")) {
        $("tournamentSearch").value = "";
      }

      if ($("tournamentTypeFilter")) {
        $("tournamentTypeFilter").value = "all";
      }

      if ($("tournamentStatusFilter")) {
        $("tournamentStatusFilter").value = "all";
      }

      filterTournaments();
    }
  );
}

// ========================================
// FREE / PAID TOURNAMENT PAGE
// ========================================

async function loadCategoryTournamentPage() {
  const container =
    $("categoryTournamentList") ||
    $("freeTournamentList") ||
    $("paidTournamentList");

  if (!container) return;

  const isPaidPage = window.location.pathname
    .toLowerCase()
    .includes("paid-tournaments");

  const requiredType = isPaidPage ? "paid" : "free";

  const tournaments = await getCollectionData("tournaments");

  const filtered = tournaments.filter((item) => {
    const type = String(item.type || "").toLowerCase();

    return (
      type === requiredType &&
      item.published !== false &&
      String(item.status || "").toLowerCase() !== "draft"
    );
  });

  container.innerHTML =
    filtered.map(tournamentCard).join("") ||
    `<p>No ${requiredType} tournaments available.</p>`;
}

// ========================================
// TOURNAMENT DETAILS PAGE
// ========================================

async function loadTournamentDetails() {
  const container = $("tournamentDetails");

  if (!container) return;

  const params = new URLSearchParams(window.location.search);
  const tournamentId = params.get("id");

  if (!tournamentId) {
    container.textContent = "Tournament ID not found.";
    return;
  }

  try {
    const snapshot = await getDoc(
      doc(db, "tournaments", tournamentId)
    );

    if (!snapshot.exists()) {
      container.textContent = "Tournament not found.";
      return;
    }

    const tournament = {
      id: snapshot.id,
      ...snapshot.data()
    };

    container.innerHTML = `
      <h2>
        ${escapeHTML(
          tournament.title ||
          tournament.name ||
          "Tournament"
        )}
      </h2>

      <p>
        <strong>Type:</strong>
        ${escapeHTML(tournament.type || "N/A")}
      </p>

      <p>
        <strong>Status:</strong>
        ${escapeHTML(tournament.status || "N/A")}
      </p>

      <p>
        <strong>Date:</strong>
        ${escapeHTML(
          formatDate(tournament.date || tournament.startDate)
        )}
      </p>

      <p>
        <strong>Entry Fee:</strong>
        ${
          Number(tournament.entryFee || 0) > 0
            ? `৳${Number(tournament.entryFee)}`
            : "Free"
        }
      </p>

      <p>
        ${escapeHTML(tournament.description || "")}
      </p>
    `;

  } catch (error) {
    console.error(error);
    container.textContent =
      "Unable to load tournament details.";
  }
}

// ========================================
// NOTICES PAGE
// ========================================

async function loadNoticesPage() {
  const container = $("noticeList");

  if (!container) return;

  const notices = await getCollectionData("notices");

  const published = notices.filter(
    (item) =>
      item.published === true ||
      String(item.status || "").toLowerCase() === "published"
  );

  container.innerHTML =
    published.map(noticeCard).join("") ||
    "<p>No notices available.</p>";
}

// ========================================
// RESULTS PAGE
// ========================================

async function loadResultsPage() {
  const container = $("resultsList");

  if (!container) return;

  const results = await getCollectionData("results");

  const published = results.filter(
    (item) => item.published === true
  );

  container.innerHTML =
    published.map(resultCard).join("") ||
    "<p>No published results available.</p>";
}

// ========================================
// START APPLICATION
// ========================================

async function initializeAppPages() {
  setupNavigation();

  // Login and Signup buttons
  setupGoogleAuthentication();

  try {
    await Promise.all([
      loadHomePage(),
      loadTournamentsPage(),
      loadCategoryTournamentPage(),
      loadTournamentDetails(),
      loadNoticesPage(),
      loadResultsPage()
    ]);

  } catch (error) {
    console.error(
      "Application initialization error:",
      error
    );
  }
}

document.addEventListener(
  "DOMContentLoaded",
  initializeAppPages
);