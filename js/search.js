// search.js
// handles the search form and recent searches on the home page

import { getRecentSearches, addRecentSearch, removeRecentSearch } from "./storage.js";

const form = document.getElementById("searchForm");
const input = document.getElementById("usernameInput");
const errorMsg = document.getElementById("searchErrorMsg");
const recentBox = document.getElementById("recentBox");
const recentList = document.getElementById("recentList");

form.addEventListener("submit", function (e) {
  e.preventDefault();

  const username = input.value.trim();

  if (username === "") {
    showError("Please enter a username");
    return;
  }

  if (/\s/.test(username)) {
    showError("Username can't have spaces");
    return;
  }

  errorMsg.style.display = "none";
  goToProfile(username);
});

function showError(msg) {
  errorMsg.textContent = msg;
  errorMsg.style.display = "block";
}

function goToProfile(username) {
  addRecentSearch(username);
  window.location.href = "pages/profile.html?u=" + encodeURIComponent(username);
}

// "try these" cards on the landing page
document.querySelectorAll(".try-card").forEach(function(card) {
  card.addEventListener("click", function() {
    const user = card.dataset.user;
    if (user) goToProfile(user);
  });
});

// recent search chips
function loadRecents() {
  const recents = getRecentSearches();

  if (recents.length === 0) {
    recentBox.style.display = "none";
    return;
  }

  recentBox.style.display = "block";
  recentList.innerHTML = "";

  recents.forEach(function(name) {
    const chip = document.createElement("div");
    chip.className = "recent-chip";
    chip.innerHTML = name + ' <span class="remove-x">✕</span>';

    chip.addEventListener("click", function(e) {
      if (e.target.classList.contains("remove-x")) {
        removeRecentSearch(name);
        loadRecents();
        e.stopPropagation();
        return;
      }
      goToProfile(name);
    });

    recentList.appendChild(chip);
  });
}

loadRecents();
input.focus();
