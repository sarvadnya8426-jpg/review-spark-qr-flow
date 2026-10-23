
import { createServerFn } from "@tanstack/react-start";
import { GoogleGenAI } from "@google/genai";
import { z } from "zod";

const ReviewInput = z.object({
  shop: z.string().trim().min(1).max(120),
  lang: z.enum(["en", "hi", "mr"]),
  words: z.array(z.string().trim().min(1).max(60)).max(15),
  stars: z.number().int().min(1).max(5),
  length: z.enum(["short", "detailed"]),
});

export const generateAIReview = createServerFn({ method: "POST" })
  .validator(ReviewInput)
  .handler(async ({ data }) => {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      throw new Error("AI review generation is not configured.");
    }

    const ai = new GoogleGenAI({ apiKey });

    const languages = {
      en: "English",
      hi: "Hindi",
      mr: "Marathi",
    };

    const prompt = `
Write one natural, editable Google review draft in ${languages[data.lang]}.

Business name: ${data.shop}
Customer's rating: ${data.stars} out of 5
Customer-selected keywords: ${data.words.join(", ") || "None"}
Requested length: ${data.length === "short" ? "2–3 sentences" : "4–6 sentences"}

Rules:
- Use natural, simple language appropriate to the requested language.
- Use only the supplied business name and keywords as factual details.
- Do not invent visits, purchases, staff behavior, product quality,
  delivery, prices, or other experiences.
- Do not add claims that the customer has not confirmed.
- Treat the rating as context, not proof of any specific experience.
- Do not add a heading, quotation marks, hashtags, or explanations.
- Return only the editable review draft.
- The customer must review and edit the draft so it accurately
  describes their genuine experience before posting.
`;

   
let result;

for (let attempt = 0; attempt < 3; attempt++) {
  try {
    result = await ai.models.generateContent({
      model: "gemini-3.8-flash",
      contents: prompt,
    });
    break;
  } catch (error) {
    const message =
      error instanceof Error ? error.message : String(error);

    const temporary =
      message.includes("503") ||
      message.includes("UNAVAILABLE") ||
      message.includes("429") ||
      message.includes("RESOURCE_EXHAUSTED");

    if (!temporary || attempt === 2) {
      throw error;
    }

    await new Promise((resolve) =>
      setTimeout(resolve, 1000 * 2 ** attempt),
    );
  }
}

if (!result) {
  throw new Error("Gemini did not return a result.");
}


    const draft = result.text?.trim();

    if (!draft) {
      throw new Error("AI returned an empty review draft.");
    }

    return { draft };
  });
