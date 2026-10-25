
export type Lang = "en" | "hi" | "mr";
export type Length = "short" | "detailed";
type Mood = "pos" | "mid" | "neg";

function rng(seed: number) {
  let a = seed >>> 0;

  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function joinList(items: string[], lang: Lang): string {
  const conjunction =
    lang === "en" ? "and" : lang === "hi" ? "और" : "आणि";

  if (items.length <= 1) return items[0] ?? "";
  if (items.length === 2) {
    return `${items[0]} ${conjunction} ${items[1]}`;
  }

  return `${items.slice(0, -1).join(", ")} ${conjunction} ${items[items.length - 1]}`;
}

export function moodFor(stars: number): Mood {
  return stars >= 4 ? "pos" : stars === 3 ? "mid" : "neg";
}

// Number of distinct sentence templates available per language and mood.
// Templates are shared across moods, so this is the smallest bank section.
export function TEMPLATE_COUNTS(lang: Lang, _mood: Mood): number {
  const bank = BANKS[lang];
  return Math.min(
    bank.openings.length,
    bank.keywordSentences.length,
    bank.middleSentences.length,
    bank.endings.length,
    bank.noKeywordSentences.length,
  );
}

type ReviewBank = {
  openings: string[];
  keywordSentences: string[];
  middleSentences: string[];
  endings: string[];
  noKeywordSentences: string[];
};

const BANKS: Record<Lang, ReviewBank> = {
  en: {
    openings: [
      "I had a pleasant experience at {shop}.",
      "My visit to {shop} was a good experience.",
      "I recently visited {shop} and wanted to share my experience.",
      "Overall, I had a nice experience at {shop}.",
      "I am glad I visited {shop}.",
      "My experience at {shop} left me with a positive impression.",
      "I had a good visit to {shop}.",
      "I enjoyed my experience at {shop}.",
      "I wanted to share my experience at {shop}.",
      "My visit to {shop} was pleasant overall.",
      "I had a satisfactory experience at {shop}.",
      "Overall, I was happy with my visit to {shop}."
    ],
    keywordSentences: [
      "I particularly appreciated {list}.",
      "The things I liked most were {list}.",
      "What I appreciated during my visit was {list}.",
      "I was especially pleased with {list}.",
      "Some highlights of my experience were {list}.",
      "I especially liked {list}.",
      "The aspects that stood out to me were {list}.",
      "I was happy with {list}.",
      "My experience was especially good because of {list}.",
      "I found {list} worth appreciating.",
      "One of the best parts of my visit was {list}.",
      "I particularly liked {list} during my visit."
    ],
    middleSentences: [
      "These details made my visit more enjoyable.",
      "Those were the main things I noticed during my visit.",
      "They contributed to my overall impression.",
      "These were the highlights of my experience.",
      "That is what stood out to me most.",
      "Overall, these details made the visit worthwhile.",
      "I am glad I had the opportunity to visit.",
      "These points reflect my personal experience.",
      "They were the aspects I appreciated most.",
      "It was nice to have an experience worth sharing."
    ],
    endings: [
      "I would consider visiting again.",
      "I am happy to share my experience with others.",
      "I would recommend considering this place if it suits your needs.",
      "I hope my feedback helps others make their own decision.",
      "Overall, I am glad I stopped by.",
      "I would be happy to visit again when the need arises.",
      "This was a worthwhile visit for me.",
      "I am glad to share my honest experience."
    ],
    noKeywordSentences: [
      "Overall, it was a pleasant visit.",
      "I left with a good overall impression.",
      "It was a worthwhile experience for me.",
      "I am glad I stopped by.",
      "My overall experience was satisfactory.",
      "I would consider visiting again.",
      "It was nice to have a positive experience.",
      "I am happy to share my personal experience."
    ]
  },

  hi: {
    openings: [
      "मुझे {shop} में अच्छा अनुभव मिला।",
      "{shop} में मेरी मुलाकात सुखद रही।",
      "मैंने हाल ही में {shop} का दौरा किया और अपना अनुभव साझा करना चाहता हूँ।",
      "कुल मिलाकर {shop} में मेरा अनुभव अच्छा रहा।",
      "मुझे {shop} आकर अच्छा लगा।",
      "{shop} के बारे में मेरी अच्छी छाप बनी।",
      "{shop} में मेरा अनुभव संतोषजनक रहा।",
      "मुझे {shop} में आकर खुशी हुई।",
      "मैं {shop} में अपने अनुभव के बारे में बताना चाहता हूँ।",
      "{shop} में मेरी मुलाकात अच्छी रही।",
      "कुल मिलाकर मैं {shop} के अपने अनुभव से संतुष्ट हूँ।",
      "{shop} में मेरा अनुभव सुखद रहा।"
    ],
    keywordSentences: [
      "मुझे खास तौर पर {list} पसंद आया।",
      "मुझे सबसे अच्छी लगीं ये बातें: {list}।",
      "मेरे अनुभव में {list} खास रहा।",
      "मैंने खास तौर पर {list} की सराहना की।",
      "मेरे लिए अनुभव की अच्छी बातें थीं: {list}।",
      "मुझे {list} विशेष रूप से अच्छा लगा।",
      "मेरे अनुभव में {list} सबसे अलग रहे।",
      "मैं {list} से खास तौर पर खुश था।",
      "मेरे लिए {list} अनुभव के मुख्य आकर्षण रहे।",
      "मुझे {list} अच्छा लगा और यह बात याद रही।",
      "मेरे अनुभव की खास बातें थीं: {list}।",
      "मैंने अपने अनुभव में {list} को खास पाया।"
    ],
    middleSentences: [
      "इन बातों ने मेरे अनुभव को और अच्छा बनाया।",
      "मेरे अनुभव में ये बातें खास रहीं।",
      "इन बातों से मेरी अच्छी छाप बनी।",
      "ये मेरे अनुभव के मुख्य आकर्षण रहे।",
      "मुझे ये बातें खास तौर पर याद रहीं।",
      "कुल मिलाकर मेरा अनुभव अच्छा रहा।",
      "मैं अपना अनुभव साझा करके खुश हूँ।",
      "ये बातें मेरे व्यक्तिगत अनुभव को दर्शाती हैं।",
      "मेरे लिए ये अनुभव के सबसे अच्छे पहलू रहे।",
      "यह अनुभव साझा करना मुझे अच्छा लगा।"
    ],
    endings: [
      "मैं भविष्य में दोबारा आने पर विचार करूँगा।",
      "मैं अपना अनुभव दूसरों के साथ साझा करके खुश हूँ।",
      "उम्मीद है कि मेरा अनुभव दूसरों के लिए उपयोगी होगा।",
      "कुल मिलाकर यहाँ आकर अच्छा लगा।",
      "मुझे अपना अनुभव साझा करना अच्छा लगा।",
      "ज़रूरत होने पर मैं दोबारा आने पर विचार करूँगा।",
      "मेरे लिए यह एक अच्छा अनुभव रहा।",
      "मैं अपना सच्चा अनुभव साझा करना चाहता था।"
    ],
    noKeywordSentences: [
      "कुल मिलाकर मेरी मुलाकात अच्छी रही।",
      "मेरे मन में अच्छी छाप बनी।",
      "यह मेरे लिए एक सुखद अनुभव था।",
      "मुझे यहाँ आकर अच्छा लगा।",
      "मेरा कुल अनुभव संतोषजनक रहा।",
      "मैं भविष्य में दोबारा आने पर विचार करूँगा।",
      "मुझे अच्छा अनुभव मिला।",
      "मैं अपना व्यक्तिगत अनुभव साझा करके खुश हूँ।"
    ]
  },

  mr: {
    openings: [
      "मला {shop} येथे चांगला अनुभव आला.",
      "{shop} येथील माझी भेट सुखद झाली.",
      "मी अलीकडे {shop} येथे भेट दिली आणि माझा अनुभव शेअर करू इच्छितो.",
      "एकूणच {shop} येथील माझा अनुभव चांगला होता.",
      "मला {shop} येथे येऊन छान वाटले.",
      "{shop} बद्दल माझ्या मनात चांगली छाप राहिली.",
      "{shop} येथील माझा अनुभव समाधानकारक होता.",
      "मला {shop} येथे भेट देऊन आनंद झाला.",
      "मला {shop} येथील माझा अनुभव शेअर करायचा आहे.",
      "{shop} येथील माझी भेट चांगली झाली.",
      "एकूणच मी {shop} येथील माझ्या अनुभवाबद्दल समाधानी आहे.",
      "{shop} येथील माझा अनुभव सुखद होता."
    ],
    keywordSentences: [
      "मला विशेषतः {list} आवडले.",
      "मला सर्वात जास्त आवडलेल्या गोष्टी म्हणजे {list}.",
      "माझ्या अनुभवात {list} विशेष होते.",
      "मी विशेषतः {list} यांची प्रशंसा केली.",
      "माझ्यासाठी अनुभवातील चांगल्या गोष्टी म्हणजे {list}.",
      "मला {list} खास आवडले.",
      "माझ्या अनुभवात {list} विशेष लक्षात राहिले.",
      "मी {list} बाबत विशेष समाधानी होतो.",
      "माझ्यासाठी {list} हे अनुभवाचे मुख्य आकर्षण होते.",
      "मला {list} आवडले आणि ते लक्षात राहिले.",
      "माझ्या अनुभवातील खास गोष्टी म्हणजे {list}.",
      "माझ्या अनुभवात मला {list} विशेष वाटले."
    ],
    middleSentences: [
      "या गोष्टींमुळे माझा अनुभव आणखी चांगला झाला.",
      "माझ्या अनुभवात या गोष्टी खास ठरल्या.",
      "या गोष्टींमुळे चांगली छाप पडली.",
      "या माझ्या अनुभवातील मुख्य आकर्षणे होती.",
      "या गोष्टी माझ्या विशेष लक्षात राहिल्या.",
      "एकूणच माझा अनुभव चांगला होता.",
      "माझा अनुभव शेअर करताना आनंद होत आहे.",
      "या गोष्टी माझ्या वैयक्तिक अनुभवाचा भाग आहेत.",
      "माझ्यासाठी हे अनुभवातील चांगले पैलू होते.",
      "हा अनुभव शेअर करावासा वाटला."
    ],
    endings: [
      "मी भविष्यात पुन्हा भेट देण्याचा विचार करेन.",
      "माझा अनुभव इतरांसोबत शेअर करताना आनंद होत आहे.",
      "माझा अनुभव इतरांसाठी उपयोगी ठरेल अशी आशा आहे.",
      "एकूणच येथे येऊन छान वाटले.",
      "मला माझा अनुभव शेअर करायला आवडले.",
      "गरज पडल्यास पुन्हा भेट देण्याचा विचार करेन.",
      "माझ्यासाठी हा चांगला अनुभव होता.",
      "मला माझा प्रामाणिक अनुभव शेअर करायचा होता."
    ],
    noKeywordSentences: [
      "एकूणच माझी भेट चांगली झाली.",
      "माझ्या मनात चांगली छाप राहिली.",
      "माझ्यासाठी हा सुखद अनुभव होता.",
      "मला येथे येऊन छान वाटले.",
      "माझा एकूण अनुभव समाधानकारक होता.",
      "मी भविष्यात पुन्हा भेट देण्याचा विचार करेन.",
      "मला चांगला अनुभव आला.",
      "माझा वैयक्तिक अनुभव शेअर करताना आनंद होत आहे."
    ]
  }
};

function uniqueWords(words: string[]): string[] {
  const seen = new Set<string>();

  return words
    .map((word) => word.trim().replace(/\s+/g, " "))
    .filter((word) => {
      const key = word.toLocaleLowerCase();

      if (!word || seen.has(key)) return false;

      seen.add(key);
      return true;
    });
}

function cleanShopName(shop: string, lang: Lang): string {
  const fallback: Record<Lang, string> = {
    en: "this business",
    hi: "इस व्यवसाय",
    mr: "या व्यवसायात"
  };

  return shop.trim().replace(/\s+/g, " ").slice(0, 120) || fallback[lang];
}


const EMOJIS: Record<Lang, string[]> = {
  en: ["😊", "✨", "👍", "🙂", "🙌", "💯"],
  hi: ["😊", "✨", "👍", "🙂", "🙌", "💯"],
  mr: ["😊", "✨", "👍", "🙂", "🙌", "💯"]
};

function addEmojis(
  review: string,
  lang: Lang,
  random: () => number,
  length: Length
): string {
  // Keep most reviews clean and professional.
  if (random() > 0.65) return review;

  const emojis = EMOJIS[lang];
  const first = emojis[Math.floor(random() * emojis.length)] ?? "😊";

  if (length === "short" || random() > 0.5) {
    return `${review} ${first}`;
  }

  let second = emojis[Math.floor(random() * emojis.length)] ?? "✨";

  if (second === first) {
    second = "✨";
  }

  return `${first} ${review} ${second}`;
}


export function generateReview(opts: {
  lang: Lang;
  shop: string;
  words: string[];
  stars: number;
  length: Length;
  seed: number;
}): string {
  const random = rng(opts.seed);

  const pick = (items: string[]): string =>
    items[Math.floor(random() * items.length)] ?? items[0] ?? "";

  const bank = BANKS[opts.lang];
  const shop = cleanShopName(opts.shop, opts.lang);
  const words = uniqueWords(opts.words).slice(0, 8);
  const hasKeywords = words.length > 0;

  const fill = (text: string) =>
    text.replaceAll("{shop}", shop).replaceAll("{list}", joinList(words, opts.lang));

  const opening = fill(pick(bank.openings));

  if (!hasKeywords) {
    if (opts.length === "short") {
      return `${opening} ${fill(pick(bank.noKeywordSentences))}`;
    }

    return [
      opening,
      fill(pick(bank.noKeywordSentences)),
      fill(pick(bank.endings))
    ].join(" ");
  }

  const keywordSentence = fill(pick(bank.keywordSentences));

  if (opts.length === "short") {
return addEmojis(
  `${opening} ${keywordSentence}`,
  opts.lang,
  random,
  opts.length
);  }

  const middle = fill(pick(bank.middleSentences));
  const ending = fill(pick(bank.endings));

  return [opening, keywordSentence, middle, ending].join(" ");
}

export function slugify(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

export const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export function isValidGoogleUrl(url: string): boolean {
  const u = url.trim();

  return [
    "https://g.page/",
    "https://search.google.com/",
    "https://maps.app.goo.gl/"
  ].some((prefix) => u.startsWith(prefix));
}
