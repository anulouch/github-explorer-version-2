// languages.js
// works out what % of repos use each language, and gives each one a color

// just a basic list of common language colors (similar to what GitHub uses)
const LANG_COLORS = {
  JavaScript: "#f1e05a",
  TypeScript: "#3178c6",
  Python: "#3572a5",
  Java: "#b07219",
  "C++": "#f34b7d",
  C: "#555555",
  "C#": "#178600",
  Go: "#00add8",
  Rust: "#dea584",
  Ruby: "#701516",
  PHP: "#4f5d95",
  Swift: "#f05138",
  Kotlin: "#a97bff",
  HTML: "#e34c26",
  CSS: "#563d7c",
  Shell: "#89e051",
  Dart: "#00b4ab",
  Vue: "#41b883",
};

function getColor(lang) {
  return LANG_COLORS[lang] || "#888888";
}

// counts how many repos use each language, returns sorted list with %
export function getLanguageBreakdown(repos) {
  const counts = {};

  for (let i = 0; i < repos.length; i++) {
    const lang = repos[i].language || "Other";
    if (counts[lang]) {
      counts[lang]++;
    } else {
      counts[lang] = 1;
    }
  }

  const total = repos.length;
  const result = [];

  for (const lang in counts) {
    result.push({
      name: lang,
      count: counts[lang],
      percent: Math.round((counts[lang] / total) * 100),
      color: getColor(lang)
    });
  }

  // sort highest first
  result.sort((a, b) => b.count - a.count);

  return result;
}

export function getLangColor(lang) {
  return getColor(lang);
}

// draws the bar + legend into the given elements
export function renderLanguageBar(barEl, listEl, langData) {
  barEl.innerHTML = "";
  listEl.innerHTML = "";

  // only show top 6, rest is just left out to keep it simple
  const top = langData.slice(0, 6);

  top.forEach(lang => {
    const segment = document.createElement("div");
    segment.style.width = lang.percent + "%";
    segment.style.backgroundColor = lang.color;
    segment.title = lang.name + " " + lang.percent + "%";
    barEl.appendChild(segment);

    const item = document.createElement("span");
    item.innerHTML = `<span class="dot" style="background:${lang.color}"></span>${lang.name} ${lang.percent}%`;
    listEl.appendChild(item);
  });
}
