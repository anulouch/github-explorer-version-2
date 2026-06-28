// profile.js
// runs on the profile page - gets the username from URL, fetches data, displays it

import { getUserProfile } from "./api.js";
import { addRecentSearch } from "./storage.js";
import { getLanguageBreakdown, renderLanguageBar } from "./languages.js";
import { buildRepoCard } from "./repoCard.js";

// grab all the elements we need up front
const loadingDiv = document.getElementById("loadingDiv");
const notFoundDiv = document.getElementById("notFoundDiv");
const rateLimitDiv = document.getElementById("rateLimitDiv");
const profileMain = document.getElementById("profileMain");

const loadingUsername = document.getElementById("loadingUsername");
const resetTimeText = document.getElementById("resetTimeText");

const avatarImg = document.getElementById("avatarImg");
const nameText = document.getElementById("nameText");
const loginText = document.getElementById("loginText");
const bioText = document.getElementById("bioText");
const locationText = document.getElementById("locationText");
const followersCount = document.getElementById("followersCount");
const followingCount = document.getElementById("followingCount");
const reposCount = document.getElementById("reposCount");
const githubLink = document.getElementById("githubLink");

const langBar = document.getElementById("langBar");
const langList = document.getElementById("langList");

const repoListDiv = document.getElementById("repoListDiv");
const repoCountText = document.getElementById("repoCountText");
const repoFilterInput = document.getElementById("repoFilterInput");
const sortSelect = document.getElementById("sortSelect");
const noReposText = document.getElementById("noReposText");

// keep the repo list in memory so we can re-sort/filter without refetching
let currentRepos = [];

function showOnly(divToShow) {
  loadingDiv.style.display = "none";
  notFoundDiv.style.display = "none";
  rateLimitDiv.style.display = "none";
  profileMain.style.display = "none";

  divToShow.style.display = "block";
}

function fillProfileHeader(user) {
  document.title = (user.name || user.login) + " - GitHub User Explorer";

  avatarImg.src = user.avatar_url;
  nameText.textContent = user.name || user.login;
  loginText.textContent = "@" + user.login;
  bioText.textContent = user.bio || "";

  if (user.location) {
    locationText.textContent = "📍 " + user.location;
  } else {
    locationText.textContent = "";
  }

  followersCount.textContent = user.followers;
  followingCount.textContent = user.following;
  reposCount.textContent = user.public_repos;

  githubLink.href = user.html_url;
}

function sortRepos(repos, sortBy) {
  // copy the array so we're not mutating the original
  const copy = repos.slice();

  if (sortBy === "stars") {
    copy.sort((a, b) => b.stargazers_count - a.stargazers_count);
  } else if (sortBy === "updated") {
    copy.sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
  } else if (sortBy === "name") {
    copy.sort((a, b) => a.name.localeCompare(b.name));
  }

  return copy;
}

function renderRepoList() {
  const filterText = repoFilterInput.value.toLowerCase();
  const sortBy = sortSelect.value;

  let repos = sortRepos(currentRepos, sortBy);

  if (filterText) {
    repos = repos.filter(r =>
      r.name.toLowerCase().includes(filterText) ||
      (r.description && r.description.toLowerCase().includes(filterText))
    );
  }

  repoListDiv.innerHTML = "";

  if (repos.length === 0) {
    noReposText.style.display = "block";
  } else {
    noReposText.style.display = "none";
    repos.forEach(repo => {
      repoListDiv.appendChild(buildRepoCard(repo));
    });
  }
}

repoFilterInput.addEventListener("input", renderRepoList);
sortSelect.addEventListener("change", renderRepoList);

async function init() {
  const params = new URLSearchParams(window.location.search);
  const username = params.get("u");

  if (!username) {
    // no username given, just send back home
    window.location.href = "../index.html";
    return;
  }

  loadingUsername.textContent = username;
  showOnly(loadingDiv);

  try {
    const data = await getUserProfile(username);

    addRecentSearch(username);

    fillProfileHeader(data.user);

    currentRepos = data.repos;
    repoCountText.textContent = data.repos.length;

    const langData = getLanguageBreakdown(data.repos);
    renderLanguageBar(langBar, langList, langData);

    renderRepoList();

    showOnly(profileMain);

  } catch (err) {
    if (err.type === "notfound") {
      showOnly(notFoundDiv);
    } else if (err.type === "ratelimit") {
      if (err.resetTime) {
        const d = new Date(err.resetTime * 1000);
        resetTimeText.textContent = d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      } else {
        resetTimeText.textContent = "in a bit";
      }
      showOnly(rateLimitDiv);
    } else {
      // generic fallback, just treat as not found for now
      console.error(err);
      showOnly(notFoundDiv);
    }
  }
}

init();
