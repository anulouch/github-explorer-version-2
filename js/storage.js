// storage.js
// handles saving recent searches to localStorage
// also has a simple cache so we don't call the API again for the same user in this tab

const RECENT_KEY = "recentSearches";
const MAX_RECENT = 6;

export function getRecentSearches() {
  let data = localStorage.getItem(RECENT_KEY);
  if (!data) return [];
  return JSON.parse(data);
}

export function addRecentSearch(username) {
  let list = getRecentSearches();

  // remove if already in list (case insensitive) so it moves to front
  list = list.filter(u => u.toLowerCase() !== username.toLowerCase());

  list.unshift(username);

  if (list.length > MAX_RECENT) {
    list = list.slice(0, MAX_RECENT);
  }

  localStorage.setItem(RECENT_KEY, JSON.stringify(list));
}

export function removeRecentSearch(username) {
  let list = getRecentSearches();
  list = list.filter(u => u.toLowerCase() !== username.toLowerCase());
  localStorage.setItem(RECENT_KEY, JSON.stringify(list));
}

// session cache - clears when tab closes, used to avoid hitting rate limit
// when going back to a profile we already loaded
export function getCached(username) {
  let raw = sessionStorage.getItem("cache_" + username.toLowerCase());
  if (!raw) return null;
  return JSON.parse(raw);
}

export function setCached(username, data) {
  sessionStorage.setItem("cache_" + username.toLowerCase(), JSON.stringify(data));
}
