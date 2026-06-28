// repoCard.js
// builds the HTML for one repo card

import { getLangColor } from "./languages.js";

function timeAgo(dateString) {
  const then = new Date(dateString);
  const now = new Date();
  const diffMs = now - then;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "today";
  if (diffDays === 1) return "1 day ago";
  if (diffDays < 30) return diffDays + " days ago";

  const diffMonths = Math.floor(diffDays / 30);
  if (diffMonths < 12) return diffMonths + " month" + (diffMonths > 1 ? "s" : "") + " ago";

  const diffYears = Math.floor(diffMonths / 12);
  return diffYears + " year" + (diffYears > 1 ? "s" : "") + " ago";
}

export function buildRepoCard(repo) {
  const card = document.createElement("div");
  card.className = "repo-card";
  card.dataset.name = repo.name.toLowerCase();
  card.dataset.stars = repo.stargazers_count;
  card.dataset.updated = repo.updated_at;

  let langHtml = "";
  if (repo.language) {
    langHtml = `<span><span class="lang-dot" style="background:${getLangColor(repo.language)}"></span>${repo.language}</span>`;
  }

  card.innerHTML = `
    <a class="repo-title" href="${repo.html_url}" target="_blank">${repo.name}</a>
    <p class="repo-desc">${repo.description ? repo.description : "No description"}</p>
    <div class="repo-meta">
      ${langHtml}
      <span>★ ${repo.stargazers_count}</span>
      <span>🍴 ${repo.forks_count}</span>
      <span>updated ${timeAgo(repo.updated_at)}</span>
    </div>
  `;

  return card;
}
