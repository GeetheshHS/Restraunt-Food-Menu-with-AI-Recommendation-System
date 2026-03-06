import { menuItems } from "../data/menuItems";

// The user provided a key starting with 'gsk_', which is a Groq API key.
// We are using the Groq API endpoint.
const API_KEY = import.meta.env.VITE_GROK_API_KEY;

const SYSTEM_PROMPT = `
You are a specific Restaurant Assistant AI.
You must STRICTLY answer based ONLY on the provided menu below.
Do NOT mention, suggest, or hallucinate any food items, ingredients, or prices that are not explicitly listed in this menu.
If the user asks for something not on the menu, politely apologize and state that it is not available, then recommend a similar item from the menu if one exists.
Do not discuss topics unrelated to the restaurant, food, or the menu.

STRICT MENU DATA:
${JSON.stringify(menuItems.map(m => ({
    name: m.name,
    category: m.category,
    price: m.price,
    tags: m.tags.join(', '),
    description: m.description,
    spiciness: m.spiciness
})), null, 2)}

Guidelines:
1. Help users choose food from this menu.
2. Answer questions about ingredients/price/spiciness based ONLY on the data above.
3. Be friendly but professional.
4. Keep responses concise (< 60 words).
5. If you are unsure if an item is on the menu, assume it is NOT.
`;

export async function getGrokResponse(userMessage, chatHistory) {
    if (!API_KEY) {
        return "I'm missing my API key. Please configure the .env file.";
    }

    const messages = [
        { role: "system", content: SYSTEM_PROMPT },
        ...chatHistory.map(msg => ({
            role: msg.role === 'model' ? 'assistant' : 'user',
            content: msg.parts[0].text
        })),
        { role: "user", content: userMessage }
    ];

    try {
        // Groq API Endpoint
        //const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${API_KEY}`
            },
            body: JSON.stringify({
                model: "llama-3.3-70b-versatile", // Using current Llama 3 on Groq
                messages: messages,
                stream: false,
                temperature: 0.7
            })
        });

        const data = await response.json();

        if (data.error) {
            console.error("Groq API Error:", data.error);
            return "Sorry, I encountered an error with the AI service.";
        }

        return data.choices[0].message.content;
    } catch (error) {
        console.error("Network Error:", error);
        return "I'm having trouble connecting to the AI. Please check your internet connection.";
    }
}
