import { GoogleGenerativeAI } from "@google/generative-ai";
import { menuItems } from "../data/menuItems";

// You should normally put this in a .env file
// VITE_GEMINI_API_KEY=your_key_here
const API_KEY = import.meta.env.VITE_GEMINI_API_KEY || "";

let genAI = null;
let model = null;

if (API_KEY) {
    genAI = new GoogleGenerativeAI(API_KEY);
    model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
}

const MENU_CONTEXT = `
You are a Restaurant Assistant AI. Here is the restaurant's menu data:
${JSON.stringify(menuItems.map(m => ({
    name: m.name,
    category: m.category,
    price: m.price,
    tags: m.tags.join(', '),
    description: m.description,
    spiciness: m.spiciness
})), null, 2)}

Your goal is to help customers choose food, answer questions about the menu, and recommend items based on their preferences (spicy, veg, budget, etc.).
Keep your responses concise, friendly, and helpful. 
If the user asks for a specific filtered list (e.g., "show me veg items"), provide a conversational response.
If the user confirms an order, confirm the total price.
`;

export async function getGeminiResponse(userMessage, chatHistory = []) {
    if (!model) {
        return "I'm currently running in offline mode (Gemini API Key missing). I can still help you with basic menu filtering!";
    }

    try {
        const chat = model.startChat({
            history: [
                {
                    role: "user",
                    parts: [{ text: MENU_CONTEXT }],
                },
                {
                    role: "model",
                    parts: [{ text: "Understood. I am ready to assist customers with the menu." }],
                },
                ...chatHistory
            ],
        });

        const result = await chat.sendMessage(userMessage);
        const response = result.response;
        return response.text();
    } catch (error) {
        console.error("Gemini Error:", error);
        return "I'm having trouble connecting to my brain right now. Please try again.";
    }
}
