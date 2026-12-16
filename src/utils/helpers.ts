export function getInitials(name: string) { return name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase() }
export function getCurrentPath() { return window.location.pathname.replace(/\/$/, '') || '/' }

export const INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana",
  "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur",
  "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana",
  "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal", "Andaman and Nicobar Islands", "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry",
];

const devanagariConsonants: Record<string, string> = {
  क: "k", ख: "kh", ग: "g", घ: "gh", ङ: "n", च: "ch", छ: "chh", ज: "j", झ: "jh", ञ: "ny",
  ट: "t", ठ: "th", ड: "d", ढ: "dh", ण: "n", त: "t", थ: "th", द: "d", ध: "dh", न: "n",
  प: "p", फ: "ph", ब: "b", भ: "bh", म: "m", य: "y", र: "r", ल: "l", व: "v", श: "sh",
  ष: "sh", स: "s", ह: "h", ळ: "l", क़: "q", ख़: "kh", ग़: "gh", ज़: "z", फ़: "f",
};
const devanagariVowels: Record<string, string> = {
  "अ": "a", "आ": "aa", "इ": "i", "ई": "ee", "उ": "u", "ऊ": "oo", "ऋ": "ri", "ए": "e", "ऐ": "ai", "ओ": "o", "औ": "au",
  "ा": "aa", "ि": "i", "ी": "ee", "ु": "u", "ू": "oo", "ृ": "ri", "े": "e", "ै": "ai", "ो": "o", "ौ": "au",
};
/** Render Devanagari location labels in Latin letters for consistent admin tables. */
export function formatLocation(value?: string | null) {
  if (!value?.trim()) return "—";
  const cleaned = value
    .normalize("NFC")
    .replace(/\s*(?:division|डिवीजन)\s*$/i, "")
    .trim();
  if (!/[\u0900-\u097f]/.test(cleaned)) return cleaned || "—";

  const words = cleaned.split(/(\s+)/).map((word) => {
    if (!word || /^\s+$/.test(word)) return word;

    let romanized = "";
    for (let index = 0; index < word.length; index += 1) {
      const character = word[index];
      if (devanagariConsonants[character]) {
        romanized += devanagariConsonants[character];
        const next = word[index + 1];
        if (devanagariVowels[next]) {
          romanized += devanagariVowels[next];
          index += 1;
        } else if (next === "्") {
          index += 1;
        } else {
          romanized += "a";
        }
      } else if (devanagariVowels[character]) {
        romanized += devanagariVowels[character];
      } else if (character === "ं" || character === "ँ") {
        romanized += "n";
      } else if (character === "ः") {
        romanized += "h";
      } else if (character !== "्" && character !== "़") {
        romanized += character;
      }
    }

    return romanized
      .replace(/aa/g, "a")
      .replace(/ee/g, "i")
      .replace(/oo/g, "u")
      .replace(/^dilli$/i, "Delhi")
      .replace(/^./, (first) => first.toUpperCase())
      .replace(/a(?=\s|$)/g, "");
  });
  return words
    .join("")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\bN(?:i|ai|ayi) Delhi\b/i, "New Delhi") || "—";
}

export function navigateTo(path: string) {
  if (`${getCurrentPath()}${window.location.search}` === path) return;
  window.history.pushState({}, "", path);
  window.dispatchEvent(new PopStateEvent("popstate"));
}
