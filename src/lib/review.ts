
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

type ReviewBank = {
  openings: string[];
  keywordSentences: string[];
  middleSentences: string[];
  endings: string[];
  noKeywordSentences: string[];
};

const BANKS: Record<Lang, ReviewBank> = {
  // --------------------------------------------------
  // ENGLISH
  // --------------------------------------------------
  en: {
    openings: [
      "I recently had the opportunity to visit {shop}, and I wanted to take a moment to share my personal experience.",
      "I visited {shop} recently, and I thought it would be helpful to share a few words about my experience.",
      "My recent visit to {shop} gave me an opportunity to form my own impression, and I would like to share my thoughts.",
      "I wanted to write a few words about my experience at {shop} and share my honest feedback with others.",
      "After visiting {shop}, I felt like sharing my experience so that others could also get an idea about the place.",
      "I recently spent some time at {shop}, and I would like to share a little about my visit and overall experience.",
      "I am sharing this review of {shop} based on my personal visit and the experience I had there.",
      "I had the opportunity to visit {shop} and wanted to share some thoughts based on my own experience.",
      "My experience at {shop} made me want to write a review and share a few things that stood out to me.",
      "Recently, I visited {shop} and thought I would take a moment to put my experience into words.",
      "I would like to share my experience at {shop}, as I believe genuine feedback can help other people make informed decisions.",
      "I recently came to know about {shop} and had the opportunity to visit. Here are a few thoughts about my experience.",
      "After my visit to {shop}, I wanted to share some feedback based on what I personally experienced.",
      "Every visit gives us something to remember, and I wanted to share a few thoughts about my experience at {shop}.",
      "I am writing this review to share my personal experience after visiting {shop} and to put my thoughts into words.",
      "I recently visited {shop} and wanted to share a little more than just a quick comment about my experience.",
      "I thought it would be useful to share my experience at {shop} in a little detail for anyone considering a visit.",
      "My visit to {shop} gave me a chance to experience the place firsthand, and I would like to share my feedback.",
      "I wanted to take a few moments to write about my visit to {shop} and share what I personally felt about the experience.",
      "Having visited {shop}, I would like to share my own perspective and a few thoughts about my overall experience.",
      "I recently had an experience at {shop} that I wanted to put into words through this review.",
      "I am sharing a review of {shop} to describe my personal experience and the things I noticed during my visit.",
      "I visited {shop} and decided to share my thoughts here because personal experiences can be useful to others.",
      "This review is based on my visit to {shop}, and I wanted to share my feedback in a simple and honest way.",
      "I wanted to share a few details about my visit to {shop}, along with my overall impression of the experience."
    ],

    keywordSentences: [
      "The things that stood out to me were {list}.",
      "I particularly appreciated {list} during my visit.",
      "Some of the aspects I liked most were {list}.",
      "What I found worth mentioning about my experience was {list}.",
      "The points I would especially like to highlight are {list}.",
      "One of the things I noticed and appreciated was {list}.",
      "My experience included some noteworthy aspects, especially {list}.",
      "I would like to mention {list} as important parts of my experience.",
      "Among the things I noticed, {list} deserve a special mention.",
      "The aspects that made an impression on me were {list}.",
      "I found {list} particularly worth mentioning in this review.",
      "A few things I would like to highlight from my visit are {list}.",
      "What I remember most about my experience is {list}.",
      "The points that mattered most to me during my visit were {list}.",
      "I especially liked having the opportunity to experience {list}.",
      "I would say that {list} were the main highlights of my visit.",
      "My feedback would not be complete without mentioning {list}.",
      "I noticed several things during my visit, including {list}.",
      "The details I would like others to know about are {list}.",
      "I particularly want to highlight {list} from my personal experience."
    ],

    middleSentences: [
      "These were the details that shaped my overall impression of the visit.",
      "They are the main points I wanted to include in my feedback.",
      "These aspects are an important part of how I remember the experience.",
      "I feel these points best describe what I personally noticed.",
      "These were the things that caught my attention during my visit.",
      "They helped me form my own opinion about the experience.",
      "I wanted to mention these details because they were meaningful to me.",
      "These points give a better idea of my personal experience.",
      "Looking back, these are the aspects I would most like to highlight.",
      "They are the parts of my visit that I felt were worth mentioning.",
      "I believe sharing these details makes my feedback more useful.",
      "These are simply my own observations from the visit.",
      "I wanted to include these points rather than give only a general comment.",
      "This is what I personally took away from the experience.",
      "These details explain the impression I formed during my visit."
    ],

    endings: [
      "I hope sharing my experience helps others make their own decision.",
      "Overall, I wanted to share an honest account of my personal experience.",
      "I appreciate the opportunity to share my feedback here.",
      "I hope this review gives others a useful idea about the place.",
      "These are my personal thoughts based on my visit.",
      "I believe genuine experiences are always worth sharing.",
      "Thank you for providing a place where customers can share their feedback.",
      "I am glad I could share my experience through this review.",
      "I hope my feedback is helpful to anyone considering a visit.",
      "This review reflects my own experience and personal opinion."
    ],

    noKeywordSentences: [
      "Overall, this is my personal feedback based on the visit.",
      "I wanted to share my experience in a simple and honest way.",
      "I hope my feedback gives others a little more information.",
      "These are my thoughts based on my own experience.",
      "I believe sharing genuine feedback can be helpful to others.",
      "I am sharing this review to describe my personal experience.",
      "I hope this review helps someone who is considering a visit.",
      "This is simply my honest opinion about my experience.",
      "I wanted to take the opportunity to share my feedback.",
      "My overall impression is based on what I personally experienced."
    ]
  },

  // --------------------------------------------------
  // HINDI
  // --------------------------------------------------
  hi: {
    openings: [
      "मैंने हाल ही में {shop} का दौरा किया और अपने व्यक्तिगत अनुभव के बारे में कुछ बातें साझा करना चाहता हूँ।",
      "मुझे हाल ही में {shop} जाने का अवसर मिला और मैंने सोचा कि अपना अनुभव दूसरों के साथ साझा करना अच्छा रहेगा।",
      "{shop} में मेरी हाल की यात्रा के बाद मैं अपने अनुभव और विचारों को कुछ शब्दों में व्यक्त करना चाहता हूँ।",
      "मैं {shop} में अपने अनुभव के बारे में यह समीक्षा लिख रहा हूँ ताकि दूसरे लोग भी मेरी राय जान सकें।",
      "हाल ही में {shop} जाने का मौका मिला और मैं अपनी इस यात्रा के बारे में कुछ बातें साझा करना चाहता हूँ।",
      "मैंने {shop} का दौरा किया और वहाँ के अपने अनुभव के आधार पर अपनी प्रतिक्रिया साझा करना चाहता हूँ।",
      "{shop} में अपनी यात्रा के बाद मुझे लगा कि अपना व्यक्तिगत अनुभव यहाँ साझा करना उपयोगी रहेगा।",
      "मैंने हाल ही में {shop} का अनुभव किया और अपने विचारों को एक समीक्षा के माध्यम से साझा करना चाहता हूँ।",
      "मेरी {shop} की यात्रा के दौरान कुछ बातें ध्यान में आईं, जिन्हें मैं इस समीक्षा के माध्यम से साझा करना चाहता हूँ।",
      "मैं {shop} के बारे में अपने अनुभव को विस्तार से बताना चाहता हूँ ताकि दूसरों को भी उपयोगी जानकारी मिल सके।",
      "यह समीक्षा {shop} में मेरी व्यक्तिगत यात्रा और वहाँ मिले अनुभव पर आधारित है।",
      "मुझे {shop} जाने का अवसर मिला और मैं अपने अनुभव के बारे में कुछ महत्वपूर्ण बातें लिखना चाहता हूँ।",
      "अपनी हाल की यात्रा के बाद मैंने सोचा कि {shop} के बारे में अपनी सच्ची राय साझा करनी चाहिए।",
      "मैंने {shop} में जो अनुभव किया, उसके बारे में कुछ बातें लिखना और दूसरों के साथ साझा करना चाहता हूँ।",
      "किसी भी जगह के बारे में व्यक्तिगत अनुभव साझा करना उपयोगी होता है, इसलिए मैं {shop} के बारे में अपनी प्रतिक्रिया लिख रहा हूँ।",
      "हाल ही में {shop} की मेरी यात्रा हुई और मैं अपने अनुभव को थोड़े विस्तार से बताना चाहता हूँ।",
      "मैंने {shop} का दौरा करने के बाद अपने विचारों को यहाँ साझा करने का निर्णय लिया।",
      "इस समीक्षा के माध्यम से मैं {shop} में अपनी यात्रा और अपने व्यक्तिगत अनुभव के बारे में बताना चाहता हूँ।",
      "मैं {shop} के अपने अनुभव के बारे में कुछ शब्द लिखना चाहता हूँ ताकि अन्य लोगों को भी एक अंदाजा मिल सके।",
      "मेरी हाल की यात्रा {shop} में हुई और मैं उस अनुभव के बारे में अपनी राय यहाँ साझा कर रहा हूँ।",
      "मैंने {shop} में समय बिताया और सोचा कि अपने अनुभव को एक समीक्षा के रूप में साझा करना अच्छा रहेगा।",
      "{shop} में मेरी यात्रा के दौरान जो बातें मुझे महसूस हुईं, उन्हें मैं यहाँ अपने शब्दों में बताना चाहता हूँ।",
      "मैं यह समीक्षा अपने व्यक्तिगत अनुभव के आधार पर लिख रहा हूँ और चाहता हूँ कि मेरी प्रतिक्रिया दूसरों के काम आए।",
      "हाल ही में {shop} जाने के बाद मुझे अपना अनुभव साझा करने का विचार आया, इसलिए यह समीक्षा लिख रहा हूँ।",
      "मैं {shop} के बारे में अपनी व्यक्तिगत राय और यात्रा से जुड़े अनुभव को यहाँ साझा करना चाहता हूँ।"
    ],

    keywordSentences: [
      "मुझे खास तौर पर {list} पसंद आया।",
      "मेरे अनुभव में {list} खास बातें रहीं।",
      "मैं यहाँ विशेष रूप से {list} का उल्लेख करना चाहूँगा।",
      "मेरे लिए अनुभव के मुख्य पहलू {list} रहे।",
      "मुझे अपनी यात्रा के दौरान {list} सबसे अधिक ध्यान देने योग्य लगा।",
      "मैं अपने अनुभव में {list} को खास तौर पर शामिल करना चाहता हूँ।",
      "मेरे विचार से {list} इस अनुभव के महत्वपूर्ण हिस्से रहे।",
      "कुछ ऐसी बातें थीं जो मुझे याद रहीं, जैसे {list}।",
      "मैं इस समीक्षा में {list} का उल्लेख करना जरूरी समझता हूँ।",
      "मेरी यात्रा के दौरान {list} ने मेरा ध्यान आकर्षित किया।",
      "मैंने अपने अनुभव में {list} को विशेष रूप से महसूस किया।",
      "मेरे लिए {list} इस यात्रा की उल्लेखनीय बातें रहीं।",
      "मैं अपनी प्रतिक्रिया में {list} को खास महत्व देना चाहूँगा।",
      "इस अनुभव के बारे में बात करते समय {list} का उल्लेख करना चाहूँगा।",
      "मेरी नजर में {list} मेरे अनुभव के खास पहलू रहे।",
      "मैंने जिन बातों पर ध्यान दिया, उनमें {list} शामिल हैं।",
      "मुझे {list} के बारे में अपनी राय साझा करना अच्छा लगेगा।",
      "इस यात्रा से जुड़ी कुछ खास बातें {list} थीं।",
      "मैं अपने अनुभव के मुख्य बिंदुओं में {list} को शामिल करना चाहूँगा।",
      "मेरे अनुभव को बताने में {list} महत्वपूर्ण बातें हैं।"
    ],

    middleSentences: [
      "ये बातें मेरे पूरे अनुभव का एक महत्वपूर्ण हिस्सा रहीं।",
      "मैंने इन्हीं बातों को अपने अनुभव में खास पाया।",
      "ये मेरे व्यक्तिगत अनुभव के कुछ मुख्य पहलू हैं।",
      "इन्हीं बातों के आधार पर मेरी यह प्रतिक्रिया है।",
      "मैं चाहता हूँ कि दूसरे लोग भी इन बातों के बारे में जान सकें।",
      "ये वे बातें हैं जिन्हें मैं अपने अनुभव के साथ जोड़कर देखता हूँ।",
      "मेरे विचार से इन बातों का उल्लेख करना जरूरी था।",
      "ये विवरण मेरे व्यक्तिगत अनुभव को बेहतर तरीके से समझाते हैं।",
      "मैंने अपनी प्रतिक्रिया में इन्हीं पहलुओं को शामिल करने की कोशिश की है।",
      "ये मेरे अपने अनुभव और विचारों पर आधारित बातें हैं।",
      "मैंने जो महसूस किया, उसे सरल शब्दों में बताने की कोशिश की है।",
      "इन बातों से मेरे अनुभव की एक स्पष्ट तस्वीर मिलती है।",
      "मैं अपने अनुभव को इन्हीं पहलुओं के माध्यम से व्यक्त करना चाहता हूँ।",
      "ये बातें मेरी यात्रा के दौरान मेरे ध्यान में आई थीं।",
      "मेरे लिए ये इस अनुभव को बताने के जरूरी हिस्से हैं।"
    ],

    endings: [
      "उम्मीद है कि मेरा अनुभव दूसरों के लिए उपयोगी साबित होगा।",
      "मैं अपना व्यक्तिगत अनुभव साझा करके अच्छा महसूस कर रहा हूँ।",
      "यह मेरी अपनी राय और अनुभव पर आधारित प्रतिक्रिया है।",
      "मुझे उम्मीद है कि यह समीक्षा दूसरों को निर्णय लेने में मदद करेगी।",
      "मैंने अपने अनुभव को ईमानदारी से साझा करने की कोशिश की है।",
      "मेरा उद्देश्य अपने अनुभव को सरल और स्पष्ट तरीके से बताना है।",
      "मुझे अपना अनुभव यहाँ साझा करने का अवसर मिला, इसके लिए धन्यवाद।",
      "आशा है कि मेरी प्रतिक्रिया किसी के लिए उपयोगी होगी।",
      "यह समीक्षा मेरे व्यक्तिगत अनुभव को दर्शाती है।",
      "मैं चाहता हूँ कि मेरी प्रतिक्रिया दूसरों के लिए जानकारीपूर्ण हो।"
    ],

    noKeywordSentences: [
      "कुल मिलाकर यह मेरी व्यक्तिगत यात्रा पर आधारित प्रतिक्रिया है।",
      "मैंने अपना अनुभव सरल और ईमानदार तरीके से साझा करने की कोशिश की है।",
      "उम्मीद है कि मेरी प्रतिक्रिया दूसरों के लिए उपयोगी होगी।",
      "यह मेरी अपनी राय और अनुभव पर आधारित है।",
      "मैं अपना अनुभव साझा करना जरूरी समझता हूँ।",
      "मैंने इस समीक्षा में अपने विचारों को शब्दों में व्यक्त किया है।",
      "आशा है कि यह समीक्षा दूसरों को जानकारी देने में मदद करेगी।",
      "मैं अपने अनुभव को दूसरों के साथ साझा करके खुश हूँ।",
      "यह प्रतिक्रिया मेरे व्यक्तिगत अनुभव को दर्शाती है।",
      "मैंने अपनी यात्रा के बारे में अपनी राय यहाँ साझा की है।"
    ]
  },

  // --------------------------------------------------
  // MARATHI
  // --------------------------------------------------
  mr: {
    openings: [
      "मी अलीकडेच {shop} येथे भेट दिली आणि माझा वैयक्तिक अनुभव काही शब्दांत शेअर करावासा वाटला.",
      "{shop} येथे भेट देण्याची मला अलीकडे संधी मिळाली आणि या भेटीबद्दल माझे विचार इतरांसोबत शेअर करू इच्छितो.",
      "{shop} येथील माझ्या अलीकडील भेटीनंतर माझा अनुभव इतरांना सांगावा असे मला वाटले.",
      "मी {shop} येथे भेट दिली आणि त्या अनुभवाच्या आधारे माझे काही विचार येथे मांडू इच्छितो.",
      "अलीकडेच {shop} येथे जाण्याचा योग आला आणि माझ्या या भेटीबद्दल काही शब्द लिहावे असे वाटले.",
      "{shop} येथील माझ्या भेटीचा अनुभव इतरांसोबत शेअर करण्यासाठी मी ही प्रतिक्रिया लिहित आहे.",
      "{shop} येथे भेट दिल्यानंतर माझ्या मनात आलेले विचार आणि वैयक्तिक अनुभव येथे शेअर करू इच्छितो.",
      "मी अलीकडे {shop} येथे भेट दिली आणि माझ्या अनुभवाबद्दल थोडे सविस्तर लिहिण्याचा विचार केला.",
      "{shop} येथील माझ्या अनुभवाबद्दल काही गोष्टी सांगाव्याशा वाटतात, म्हणून ही प्रतिक्रिया शेअर करत आहे.",
      "माझ्या अलीकडील भेटीच्या अनुभवावर आधारित {shop} बद्दलचे माझे विचार येथे मांडू इच्छितो.",
      "मी {shop} येथे भेट दिल्यानंतर माझे विचार इतरांपर्यंत पोहोचवावेत असे वाटले.",
      "अलीकडे {shop} येथे जाण्याची संधी मिळाली आणि त्या भेटीचा अनुभव येथे शेअर करीत आहे.",
      "माझ्या {shop} येथील भेटीबद्दल काही महत्त्वाच्या गोष्टी या प्रतिक्रियेमधून सांगू इच्छितो.",
      "ही प्रतिक्रिया {shop} येथे घेतलेल्या माझ्या वैयक्तिक अनुभवावर आधारित आहे.",
      "{shop} येथे भेट देताना मला आलेला अनुभव इतरांसोबत शेअर करावा असे वाटल्यामुळे हे लिहित आहे.",
      "मी अलीकडेच {shop} येथे गेलो होतो आणि माझ्या भेटीबद्दल थोडे अधिक सांगू इच्छितो.",
      "{shop} येथील माझ्या भेटीतील काही गोष्टी माझ्या लक्षात राहिल्या आणि त्या येथे शेअर करू इच्छितो.",
      "माझा अनुभव आणि त्यातून तयार झालेले विचार इतरांना कळावेत म्हणून मी {shop} बद्दल ही प्रतिक्रिया लिहित आहे.",
      "मी {shop} येथे भेट दिल्यानंतर माझे मत आणि अनुभव येथे व्यक्त करण्याचे ठरवले.",
      "अलीकडील भेटीच्या आधारे {shop} बद्दलची माझी वैयक्तिक प्रतिक्रिया येथे शेअर करीत आहे.",
      "माझ्या {shop} येथील भेटीचा अनुभव काही शब्दांत मांडावा असे वाटले, म्हणून ही प्रतिक्रिया लिहित आहे.",
      "{shop} येथे भेट दिल्यानंतर मला माझे विचार इतरांसोबत शेअर करावेसे वाटले.",
      "या प्रतिक्रियेमधून {shop} येथील माझा अनुभव आणि मला जाणवलेल्या गोष्टी सांगू इच्छितो.",
      "मी {shop} येथे भेट दिली आणि माझ्या अनुभवाबद्दल प्रामाणिकपणे काही गोष्टी लिहू इच्छितो.",
      "माझ्या वैयक्तिक अनुभवावर आधारित {shop} बद्दलचे काही विचार येथे मांडत आहे."
    ],

    keywordSentences: [
      "मला विशेषतः {list} आवडले.",
      "माझ्या अनुभवात {list} या गोष्टी विशेष होत्या.",
      "मला सर्वात जास्त लक्षात राहिलेल्या गोष्टी म्हणजे {list}.",
      "मी विशेषतः {list} यांचा उल्लेख करू इच्छितो.",
      "माझ्यासाठी अनुभवातील महत्त्वाचे पैलू म्हणजे {list}.",
      "माझ्या भेटीदरम्यान {list} या गोष्टी माझ्या लक्षात आल्या.",
      "या अनुभवाबद्दल सांगताना {list} यांचा उल्लेख करणे महत्त्वाचे वाटते.",
      "मला {list} या गोष्टी विशेष लक्षात राहिल्या.",
      "माझ्या मते {list} हे माझ्या अनुभवातील महत्त्वाचे भाग होते.",
      "मी माझ्या प्रतिक्रियेमध्ये {list} यांना विशेष स्थान देऊ इच्छितो.",
      "माझ्या भेटीतील काही उल्लेखनीय गोष्टी म्हणजे {list}.",
      "माझ्या अनुभवात {list} या गोष्टी विशेष जाणवल्या.",
      "मला माझ्या अनुभवातील {list} या गोष्टींबद्दल सांगायला आवडेल.",
      "मी येथे {list} या गोष्टींचा विशेष उल्लेख करू इच्छितो.",
      "माझ्या अनुभवाचे वर्णन करताना {list} या गोष्टी महत्त्वाच्या आहेत.",
      "माझ्या भेटीदरम्यान मी विशेषतः {list} या गोष्टींकडे लक्ष दिले.",
      "माझ्या दृष्टीने {list} या अनुभवातील खास बाबी होत्या.",
      "या भेटीबद्दल लिहिताना {list} यांचा उल्लेख करावासा वाटतो.",
      "मला अनुभवातील {list} या गोष्टी विशेष वाटल्या.",
      "माझ्या प्रतिक्रियेतील महत्त्वाचे मुद्दे म्हणजे {list}."
    ],

    middleSentences: [
      "या गोष्टी माझ्या एकूण अनुभवाचा महत्त्वाचा भाग होत्या.",
      "माझ्या अनुभवातील हे काही महत्त्वाचे पैलू आहेत.",
      "या गोष्टींमुळे माझ्या अनुभवाची चांगली कल्पना येते.",
      "माझ्या मते या गोष्टींचा उल्लेख करणे महत्त्वाचे होते.",
      "या माझ्या वैयक्तिक अनुभवातील निरीक्षणे आहेत.",
      "मी माझ्या प्रतिक्रियेमध्ये या गोष्टी स्पष्टपणे मांडण्याचा प्रयत्न केला आहे.",
      "या गोष्टी माझ्या भेटीदरम्यान माझ्या लक्षात आल्या.",
      "माझा अनुभव सांगण्यासाठी हे मुद्दे महत्त्वाचे वाटले.",
      "या गोष्टी माझ्या भेटीचा एक भाग म्हणून लक्षात राहिल्या.",
      "मी जे अनुभवले ते साध्या शब्दांत सांगण्याचा प्रयत्न केला आहे.",
      "या मुद्द्यांमधून माझ्या अनुभवाची कल्पना येऊ शकते.",
      "माझ्या प्रतिक्रियेमध्ये या गोष्टी समाविष्ट कराव्यात असे वाटले.",
      "या बाबी माझ्या वैयक्तिक अनुभवावर आधारित आहेत.",
      "माझ्या भेटीबद्दल सांगताना या गोष्टी नमूद करणे आवश्यक वाटले.",
      "या गोष्टी माझ्या अनुभवाचे महत्त्वाचे भाग आहेत."
    ],

    endings: [
      "माझा अनुभव इतरांसाठी उपयोगी ठरेल अशी आशा आहे.",
      "माझा वैयक्तिक अनुभव येथे शेअर करताना आनंद होत आहे.",
      "ही माझ्या स्वतःच्या अनुभवावर आधारित प्रतिक्रिया आहे.",
      "माझी प्रतिक्रिया इतरांना निर्णय घेण्यासाठी मदत करेल अशी आशा आहे.",
      "मी माझा अनुभव प्रामाणिकपणे मांडण्याचा प्रयत्न केला आहे.",
      "माझे विचार सोप्या आणि स्पष्ट शब्दांत मांडण्याचा हा प्रयत्न आहे.",
      "माझा अनुभव शेअर करण्याची संधी मिळाली याबद्दल धन्यवाद.",
      "माझी प्रतिक्रिया इतरांसाठी माहितीपूर्ण ठरेल अशी अपेक्षा आहे.",
      "ही प्रतिक्रिया माझ्या वैयक्तिक अनुभवाचे प्रतिबिंब आहे.",
      "माझा अनुभव इतरांपर्यंत पोहोचावा एवढाच या प्रतिक्रियेचा उद्देश आहे."
    ],

    noKeywordSentences: [
      "एकूणच ही माझ्या वैयक्तिक अनुभवावर आधारित प्रतिक्रिया आहे.",
      "मी माझा अनुभव सोप्या आणि प्रामाणिक शब्दांत शेअर करण्याचा प्रयत्न केला आहे.",
      "माझी प्रतिक्रिया इतरांसाठी उपयोगी ठरेल अशी आशा आहे.",
      "हे माझे स्वतःचे मत आणि अनुभव आहेत.",
      "माझा अनुभव इतरांसोबत शेअर करावा असे मला वाटले.",
      "या प्रतिक्रियेमधून माझे विचार मांडण्याचा प्रयत्न केला आहे.",
      "माझी प्रतिक्रिया इतरांना माहिती मिळवण्यासाठी उपयोगी ठरेल अशी अपेक्षा आहे.",
      "माझा वैयक्तिक अनुभव येथे शेअर करताना आनंद होत आहे.",
      "ही प्रतिक्रिया माझ्या स्वतःच्या अनुभवावर आधारित आहे.",
      "माझ्या भेटीबद्दलचे विचार मी येथे मांडले आहेत."
    ]
  }
};

// --------------------------------------------------
// TEMPLATE COUNTS
// --------------------------------------------------

export function TEMPLATE_COUNTS(lang: Lang, _mood: Mood): number {
  const bank = BANKS[lang];

  return Math.min(
    bank.openings.length,
    bank.keywordSentences.length,
    bank.middleSentences.length,
    bank.endings.length,
    bank.noKeywordSentences.length
  );
}

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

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

// --------------------------------------------------
// EMOJIS
// --------------------------------------------------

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

// --------------------------------------------------
// REVIEW GENERATOR
// --------------------------------------------------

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
    text
      .replaceAll("{shop}", shop)
      .replaceAll("{list}", joinList(words, opts.lang));

  const opening = fill(pick(bank.openings));

  if (!hasKeywords) {
    if (opts.length === "short") {
      return `${opening} ${fill(pick(bank.noKeywordSentences))}`;
    }

    const middle = fill(pick(bank.middleSentences));
    const ending = fill(pick(bank.endings));

    return [opening, middle, ending].join(" ");
  }

  const keywordSentence = fill(pick(bank.keywordSentences));

  if (opts.length === "short") {
    return addEmojis(
      `${opening} ${keywordSentence}`,
      opts.lang,
      random,
      opts.length
    );
  }

  const middle = fill(pick(bank.middleSentences));
  const ending = fill(pick(bank.endings));

  return [opening, keywordSentence, middle, ending].join(" ");
}

// --------------------------------------------------
// SLUG HELPERS
// --------------------------------------------------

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

// --------------------------------------------------
// GOOGLE REVIEW URL VALIDATION
// --------------------------------------------------

export function isValidGoogleUrl(url: string): boolean {
  const u = url.trim();

  return [
    "https://g.page/",
    "https://search.google.com/",
    "https://maps.app.goo.gl/"
  ].some((prefix) => u.startsWith(prefix));
}
