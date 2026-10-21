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
  const and = lang === "en" ? "and" : lang === "hi" ? "और" : "आणि";
  if (items.length <= 1) return items[0] ?? "";
  return `${items.slice(0, -1).join(", ")} ${and} ${items[items.length - 1]}`;
}

export function moodFor(stars: number): Mood {
  return stars >= 4 ? "pos" : stars === 3 ? "mid" : "neg";
}

type Bank = {
  open: Record<Mood, string[]>;
  body: Record<Mood, string[]>;
  bodyEmpty: Record<Mood, string[]>;
  detail: Record<Mood, string[]>;
  close: Record<Mood, string[]>;
};

// {shop} = shop name, {list} = joined chosen words
const BANKS: Record<Lang, Bank> = {
  en: {
    open: {
      pos: ["Really happy with my visit to {shop}.", "Had a great experience at {shop}.", "{shop} never disappoints.", "So glad I stopped by {shop}."],
      mid: ["My visit to {shop} was okay overall.", "Decent experience at {shop}.", "{shop} is a fair option.", "Mixed feelings about {shop} this time."],
      neg: ["My visit to {shop} wasn't what I hoped for.", "Honestly, I expected more from {shop}.", "Not the best experience at {shop} this time.", "I had some trouble at {shop}."],
    },
    body: {
      pos: ["What stood out most: {list}.", "Loved the {list}.", "{list} — exactly what you want from a local shop.", "I especially noticed the {list}.", "Big plus points for {list}."],
      mid: ["The {list} were fine.", "I liked the {list}, though a few things could be better.", "{list} were good, but the overall experience was average.", "Some positives like {list}, some room to improve.", "Credit where due for {list}."],
      neg: ["Even though {list} were okay, some things need work.", "{list} were fine, but the rest needs improvement.", "I'd note {list}, but I hope they work on the overall experience.", "There was {list}, but I left a bit disappointed.", "Apart from {list}, things fell short."],
    },
    bodyEmpty: {
      pos: ["Everything went smoothly.", "Overall a lovely experience."],
      mid: ["It met my basic needs.", "Nothing special, nothing bad."],
      neg: ["A few things need attention.", "I hope things improve."],
    },
    detail: {
      pos: ["The team made the whole thing easy and pleasant.", "I've already recommended it to friends and family.", "It's the kind of place you keep coming back to."],
      mid: ["With a little more attention it could easily be great.", "I may give it another try."],
      neg: ["I've shared this so they can improve.", "I hope the next visit is better."],
    },
    close: {
      pos: ["Highly recommended!", "Will definitely visit again.", "Thank you!", "Keep it up!"],
      mid: ["Worth a try.", "Hope to see improvements.", "Okay overall."],
      neg: ["Hoping for better next time.", "Please look into it.", "Thanks for listening."],
    },
  },
  hi: {
    open: {
      pos: ["{shop} पर आकर सच में बहुत अच्छा लगा।", "{shop} का अनुभव शानदार रहा।", "{shop} कभी निराश नहीं करता।", "{shop} पर जाकर दिल खुश हो गया।"],
      mid: ["{shop} पर अनुभव कुल मिलाकर ठीक-ठाक रहा।", "{shop} ठीक जगह है।", "इस बार {shop} पर अनुभव मिला-जुला रहा।", "{shop} पर सब कुछ औसत रहा।"],
      neg: ["{shop} पर इस बार उम्मीद के मुताबिक अनुभव नहीं रहा।", "सच कहूँ तो {shop} से ज़्यादा उम्मीद थी।", "{shop} पर इस बार थोड़ी परेशानी हुई।", "{shop} का अनुभव इस बार अच्छा नहीं रहा।"],
    },
    body: {
      pos: ["सबसे अच्छी बात लगी — {list}।", "{list} — यही चीज़ें इसे ख़ास बनाती हैं।", "यहाँ {list} देखकर बहुत ख़ुशी हुई।", "{list}, सब कुछ एकदम बढ़िया।", "मुझे यहाँ की {list} वाली बात बहुत पसंद आई।"],
      mid: ["{list} ठीक थे, पर कुछ चीज़ों में सुधार हो सकता है।", "{list} अच्छे लगे, बाकी अनुभव औसत रहा।", "{list} की तारीफ़ बनती है, लेकिन और बेहतर हो सकता है।", "कुछ अच्छी बातें जैसे {list}, पर कुछ कमियाँ भी थीं।", "{list} में कोई शिकायत नहीं, बाकी ठीक-ठाक।"],
      neg: ["{list} ठीक थे, पर बाकी चीज़ों पर ध्यान देने की ज़रूरत है।", "{list} को छोड़कर अनुभव अच्छा नहीं रहा।", "{list} तो ठीक था, लेकिन कुल मिलाकर निराशा हुई।", "{list} के बावजूद कई चीज़ों में सुधार चाहिए।", "{list} अच्छा था, पर बाकी अनुभव कमज़ोर रहा।"],
    },
    bodyEmpty: {
      pos: ["सब कुछ बहुत आराम से हो गया।", "कुल मिलाकर बढ़िया अनुभव रहा।"],
      mid: ["ज़रूरत का काम हो गया।", "न ज़्यादा अच्छा, न बुरा।"],
      neg: ["कुछ चीज़ों पर ध्यान देने की ज़रूरत है।", "उम्मीद है आगे सुधार होगा।"],
    },
    detail: {
      pos: ["स्टाफ ने पूरा काम आसान और अच्छा बना दिया।", "मैंने अपने दोस्तों और परिवार को भी बताया है।", "ऐसी जगह पर बार-बार आने का मन करता है।"],
      mid: ["थोड़ा और ध्यान दें तो यह जगह बहुत अच्छी हो सकती है।", "शायद एक बार फिर आकर देखूँगा।"],
      neg: ["यह इसलिए लिख रहा हूँ ताकि सुधार हो सके।", "उम्मीद है अगली बार अनुभव बेहतर होगा।"],
    },
    close: {
      pos: ["ज़रूर आइए!", "फिर से ज़रूर आऊँगा।", "धन्यवाद!", "ऐसे ही बढ़िया काम करते रहिए!"],
      mid: ["एक बार आज़मा सकते हैं।", "आगे सुधार की उम्मीद है।", "कुल मिलाकर ठीक है।"],
      neg: ["अगली बार बेहतर की उम्मीद है।", "कृपया इस पर ध्यान दें।", "सुनने के लिए धन्यवाद।"],
    },
  },
  mr: {
    open: {
      pos: ["{shop} मध्ये येऊन खरंच खूप छान वाटलं.", "{shop} चा अनुभव अप्रतिम होता.", "{shop} कधीच निराश करत नाही.", "{shop} ला भेट देऊन मन प्रसन्न झालं."],
      mid: ["{shop} चा अनुभव एकंदरीत ठीक होता.", "{shop} बऱ्यापैकी आहे.", "या वेळी {shop} चा अनुभव संमिश्र होता.", "{shop} मध्ये सगळं साधारण होतं."],
      neg: ["या वेळी {shop} चा अनुभव अपेक्षेप्रमाणे नव्हता.", "खरं सांगायचं तर {shop} कडून जास्त अपेक्षा होती.", "{shop} मध्ये या वेळी थोडा त्रास झाला.", "{shop} चा अनुभव या वेळी चांगला नव्हता."],
    },
    body: {
      pos: ["सगळ्यात आवडलेली गोष्ट म्हणजे {list}.", "{list} — याच गोष्टींमुळे हे दुकान खास वाटतं.", "इथे {list} पाहून खूप आनंद झाला.", "{list}, सगळं अगदी मस्त.", "मला इथली {list} ही गोष्ट विशेष आवडली."],
      mid: ["{list} ठीक होतं, पण काही गोष्टींमध्ये सुधारणा होऊ शकते.", "{list} आवडलं, बाकी अनुभव साधारण होता.", "{list} याचं कौतुक, पण अजून चांगलं होऊ शकतं.", "{list} सारख्या चांगल्या गोष्टी होत्या, पण काही उणिवाही होत्या.", "{list} बद्दल तक्रार नाही, बाकी ठीकठाक."],
      neg: ["{list} ठीक होतं, पण बाकी गोष्टींकडे लक्ष देण्याची गरज आहे.", "{list} सोडलं तर अनुभव चांगला नव्हता.", "{list} बरं होतं, पण एकूणच निराशा झाली.", "{list} असूनही बऱ्याच गोष्टींमध्ये सुधारणा हवी.", "{list} चांगलं होतं, पण बाकी अनुभव कमी पडला."],
    },
    bodyEmpty: {
      pos: ["सगळं अगदी सहज झालं.", "एकूणच छान अनुभव होता."],
      mid: ["गरजेपुरतं काम झालं.", "फार चांगलं नाही, वाईटही नाही."],
      neg: ["काही गोष्टींकडे लक्ष द्यायला हवं.", "पुढे सुधारणा होईल अशी आशा आहे."],
    },
    detail: {
      pos: ["कर्मचाऱ्यांनी सगळं काम सोपं आणि छान केलं.", "मी मित्रांना आणि घरच्यांनाही सांगितलं आहे.", "अशा ठिकाणी पुन्हा पुन्हा यावंसं वाटतं."],
      mid: ["थोडं अजून लक्ष दिलं तर हे ठिकाण खूप छान होईल.", "कदाचित पुन्हा एकदा येऊन बघेन."],
      neg: ["सुधारणा व्हावी म्हणून हे लिहीत आहे.", "पुढच्या वेळी अनुभव चांगला असेल अशी आशा आहे."],
    },
    close: {
      pos: ["नक्की भेट द्या!", "पुन्हा नक्की येईन.", "धन्यवाद!", "असंच छान काम करत राहा!"],
      mid: ["एकदा अनुभव घेऊन बघा.", "पुढे सुधारणा होईल अशी अपेक्षा.", "एकंदरीत ठीक आहे."],
      neg: ["पुढच्या वेळी चांगल्या अनुभवाची अपेक्षा.", "कृपया याकडे लक्ष द्या.", "ऐकून घेतल्याबद्दल धन्यवाद."],
    },
  },
};

export const TEMPLATE_COUNTS = (lang: Lang, mood: Mood) => BANKS[lang].body[mood].length;


export function generateReview(opts: {
  lang: Lang;
  shop: string;
  words: string[];
  stars: number;
  length: Length;
  seed: number;
}): string {
  // Combine the supplied seed with fresh randomness so repeated calls
  // can select different wording.
  const freshSeed =
    (opts.seed >>> 0) ^
    Math.floor(Math.random() * 0xffffffff);

  const r = rng(
    freshSeed * 9973 +
      opts.stars * 31 +
      opts.words.length
  );

  const pick = <T,>(arr: T[]): T =>
    arr[Math.floor(r() * arr.length)] as T;

  const bank = BANKS[opts.lang];
  const mood = moodFor(opts.stars);

  // Remove duplicate selected words without changing their order.
  const seenWords = new Set<string>();
  const words = opts.words.filter((word) => {
    const normalized = word.trim().toLocaleLowerCase();
    if (!normalized || seenWords.has(normalized)) return false;
    seenWords.add(normalized);
    return true;
  });

  const displayWords =
    opts.lang === "en"
      ? words.map((word) => word.toLowerCase())
      : words;

  const list = joinList(displayWords, opts.lang);

  const fill = (sentence: string) =>
    sentence
      .replaceAll("{shop}", opts.shop.trim())
      .replaceAll("{list}", list)
      .trim();

  const bodyTemplates = words.length
    ? bank.body[mood]
    : bank.bodyEmpty[mood];

  const candidates = [
    pick(bank.open[mood]),
    pick(bodyTemplates),
  ];

  if (opts.length === "detailed") {
    candidates.push(
      pick(bank.detail[mood]),
      pick(bank.close[mood])
    );
  }

  // Remove identical sentences while preserving their order.
  const seenSentences = new Set<string>();

  const sentences = candidates
    .map(fill)
    .map((sentence) =>
      sentence.replace(/\s+/g, " ").trim()
    )
    .filter((sentence) => {
      const normalized = sentence
        .replace(/[.!?।]+$/g, "")
        .toLocaleLowerCase();

      if (!normalized || seenSentences.has(normalized)) {
        return false;
      }

      seenSentences.add(normalized);
      return true;
    });

  return sentences.join(" ");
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
  return ["https://g.page/", "https://search.google.com/", "https://maps.app.goo.gl/"].some((p) => u.startsWith(p));
}
