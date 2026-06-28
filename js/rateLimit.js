// rateLimit.js
// reads the rate limit headers GitHub sends back and shows it in the navbar

let remainingRequests = null;
let resetTime = null;

export function readRateLimitHeaders(response) {
  const remaining = response.headers.get("X-RateLimit-Remaining");
  const reset = response.headers.get("X-RateLimit-Reset");

  if (remaining !== null) {
    remainingRequests = parseInt(remaining);
  }
  if (reset !== null) {
    resetTime = parseInt(reset);
  }

  updateNavbarText();

  return {
    remaining: remainingRequests,
    resetUnix: resetTime
  };
}

export function getResetTimeFormatted() {
  if (!resetTime) return "soon";
  const d = new Date(resetTime * 1000);
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function updateNavbarText() {
  const el = document.getElementById("rateLimitText");
  if (!el) return;

  if (remainingRequests === null) {
    el.textContent = "60 requests left";
    return;
  }

  el.textContent = remainingRequests + " requests left";

  // turn red-ish when low
  if (remainingRequests <= 5) {
    el.style.color = "#ff6b6b";
  } else if (remainingRequests <= 15) {
    el.style.color = "#facc15";
  }
}

// try to restore last known value when page loads (so navbar isn't
// always stuck at 60 after navigating between pages)
const savedRemaining = sessionStorage.getItem("lastRemaining");
if (savedRemaining) {
  remainingRequests = parseInt(savedRemaining);
}
const savedReset = sessionStorage.getItem("lastReset");
if (savedReset) {
  resetTime = parseInt(savedReset);
}

document.addEventListener("DOMContentLoaded", updateNavbarText);

window.addEventListener("beforeunload", () => {
  if (remainingRequests !== null) {
    sessionStorage.setItem("lastRemaining", remainingRequests);
  }
  if (resetTime !== null) {
    sessionStorage.setItem("lastReset", resetTime);
  }
});
