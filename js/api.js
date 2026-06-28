// api.js
// functions to call the GitHub API

import { getCached, setCached } from "./storage.js";
import { readRateLimitHeaders } from "./rateLimit.js";

const API_BASE = "https://api.github.com";

// fetches user info + their repos at the same time
// throws an error object like { type: "notfound" } or { type: "ratelimit", resetTime }
export async function getUserProfile(username) {

  // check cache first so we don't waste API calls
  const cached = getCached(username);
  if (cached) {
    return cached;
  }

  const userRes = await fetch(`${API_BASE}/users/${username}`);
  const reposRes = await fetch(`${API_BASE}/users/${username}/repos?per_page=100&sort=updated`);

  const rateInfo = readRateLimitHeaders(userRes);

  if (userRes.status === 403) {
    throw {
      type: "ratelimit",
      resetTime: rateInfo.resetUnix
    };
  }

  if (userRes.status === 404) {
    throw { type: "notfound" };
  }

  if (!userRes.ok) {
    throw { type: "error", message: "GitHub returned status " + userRes.status };
  }

  const userData = await userRes.json();
  const reposData = await reposRes.json();

  const result = {
    user: userData,
    repos: reposData
  };

  setCached(username, result);

  return result;
}
