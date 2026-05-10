import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
console.log("GEMINI KEY:", process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });

export async function extractSearchFilters(userQuery) {
  const prompt = `
You are an AI assistant for an e-commerce website.

Analyze the user message and return JSON.

Return ONLY valid JSON.

Possible intents:
- product_search
- product_recommendation
- order_tracking
- faq
- general

Allowed fields:
- intent
- category
- brand
- minPrice
- maxPrice
- search
- orderId
- sort (price_asc | price_desc | newest | oldest)

Rules:
- If price like "under 5000" → maxPrice
- If brand mentioned → brand
- If tracking order → extract orderId
- search should be short and meaningful
- If field not present → omit it

User message:
"${userQuery}"
`;

  const result = await model.generateContent(prompt);

  const text = result.response.text();

const cleanText = text
  .replace(/```json/g, "")
  .replace(/```/g, "")
  .trim();

return JSON.parse(cleanText);
}

