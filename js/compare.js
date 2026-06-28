// compare.js
// handles the compare two users page

import { getUserProfile } from "./api.js";
import { getLanguageBreakdown } from "./languages.js";

const userAInput = document.getElementById("userAInput");
const userBInput = document.getElementById("userBInput");
const compareBtn = document.getElementById("compareBtn");
const compareError = document.getElementById("compareError");
const resultsDiv = document.getElementById("resultsDiv");
const cardA = document.getElementById("cardA");
const cardB = document.getElementById("cardB");
const statsTable = document.getElementById("statsTable");

function totalStars(repos) {
  let sum = 0;
  for (let i = 0; i < repos.length; i++) {
    sum += repos[i].stargazers_count;
  }
  return sum;
}

function topLanguage(repos) {
  const breakdown = getLanguageBreakdown(repos);
  if (breakdown.length === 0) return "-";
  return breakdown[0].name;
}

function buildCardHtml(user, repos) {
  return `
    <div class="user-card-header">
      <img src="${user.avatar_url}" alt="avatar">
      <div>
        <h3>${user.name || user.login}</h3>
        <p>@${user.login}</p>
      </div>
    </div>
    <p class="bio">${user.bio || ""}</p>
    <div class="mini-stats">
      <div><strong>${user.followers}</strong>followers</div>
      <div><strong>${user.public_repos}</strong>repos</div>
      <div><strong>${totalStars(repos)}</strong>stars</div>
    </div>
    <a href="${user.html_url}" target="_blank">View on GitHub</a>
  `;
}

function buildStatsRow(label, valA, valB, higherIsBetter) {
  let aClass = "";
  let bClass = "";

  if (higherIsBetter === true) {
    if (valA > valB) aClass = "winner";
    if (valB > valA) bClass = "winner";
  } else if (higherIsBetter === false) {
    if (valA < valB) aClass = "winner";
    if (valB < valA) bClass = "winner";
  }

  return `<tr>
    <td class="${aClass}">${valA}</td>
    <td>${label}</td>
    <td class="${bClass}">${valB}</td>
  </tr>`;
}

async function runCompare() {
  compareError.style.display = "none";

  const nameA = userAInput.value.trim();
  const nameB = userBInput.value.trim();

  if (!nameA || !nameB) {
    compareError.textContent = "Enter both usernames";
    compareError.style.display = "block";
    return;
  }

  resultsDiv.style.display = "block";
  cardA.innerHTML = '<p class="loading-text">loading...</p>';
  cardB.innerHTML = '<p class="loading-text">loading...</p>';
  statsTable.style.display = "none";

  // fetch both at the same time, but don't let one failure break the other
  const resultA = await getUserProfile(nameA).catch(err => ({ error: err }));
  const resultB = await getUserProfile(nameB).catch(err => ({ error: err }));

  if (resultA.error) {
    cardA.innerHTML = "<p>User not found</p>";
  } else {
    cardA.innerHTML = buildCardHtml(resultA.user, resultA.repos);
  }

  if (resultB.error) {
    cardB.innerHTML = "<p>User not found</p>";
  } else {
    cardB.innerHTML = buildCardHtml(resultB.user, resultB.repos);
  }

  // only show the comparison table if both worked
  if (!resultA.error && !resultB.error) {
    const tbody = statsTable.querySelector("tbody");
    tbody.innerHTML =
      buildStatsRow("Followers", resultA.user.followers, resultB.user.followers, true) +
      buildStatsRow("Public repos", resultA.user.public_repos, resultB.user.public_repos, true) +
      buildStatsRow("Total stars", totalStars(resultA.repos), totalStars(resultB.repos), true) +
      buildStatsRow("Top language", topLanguage(resultA.repos), topLanguage(resultB.repos), null);

    statsTable.style.display = "table";
  }
}

compareBtn.addEventListener("click", runCompare);

// allow pressing enter in either box
userAInput.addEventListener("keydown", e => { if (e.key === "Enter") runCompare(); });
userBInput.addEventListener("keydown", e => { if (e.key === "Enter") runCompare(); });
