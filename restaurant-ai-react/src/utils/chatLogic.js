import { menuItems } from '../data/menuItems';

export const conversationStarters = {
    greeting: "Welcome! May I help you choose your food, or would you like to explore the menu on your own?",
    explore: "Here is our menu. You can browse by category or search. Let me know if you need specific recommendations!",
    assist: "I'd love to help! Could you tell me a bit about what you're looking for? (e.g., 'something spicy', 'under ₹300', 'high protein', or 'I'm very hungry')",
    budget_ask: "Sure! What is your budget for this meal?",
    post_meal: "Would you like to order anything else, or should I prepare your bill?",
    exit: "Hope you enjoyed your meal 😊"
};

export const processUserMessage = (text, currentContext, setMenuFilter, setCart, setQuickActions) => {
    const lower = text.toLowerCase();
    let botResponse = "";

    // 1. Budget
    const budgetMatch = lower.match(/under\s?(\d+)/) || lower.match(/budget.*?(\d+)/);
    if (budgetMatch) {
        const limit = parseInt(budgetMatch[1]);
        const filtered = menuItems.filter(m => m.price <= limit);
        setMenuFilter(filtered);
        botResponse = `I found ${filtered.length} items within your budget of ₹${limit}.`;
        return { text: botResponse };
    }

    // 2. Intents (Spicy, Light, Hungry)
    if (lower.includes('spicy')) {
        const spicy = menuItems.filter(m => m.spiciness === 'Spicy' || m.spiciness === 'Medium' || m.spiciness === 'Extra Spicy');
        setMenuFilter(spicy);
        return { text: "Adding some heat! Here are our spicy recommendations." };
    }
    if (lower.includes('hungry') || lower.includes('heavy')) {
        const heavy = menuItems.filter(m => m.calories > 500);
        setMenuFilter(heavy);
        return { text: "Got it! Here are some filling options for a hearty appetite." };
    }
    if (lower.includes('light') || lower.includes('snack')) {
        const light = menuItems.filter(m => m.calories < 400);
        setMenuFilter(light);
        return { text: "Here are some lighter, low-calorie options." };
    }

    // 3. Diet tags
    if (lower.includes('veg') && !lower.includes('non') && !lower.includes('chicken')) {
        const veg = menuItems.filter(m => m.tags.includes('Veg') || m.tags.includes('Vegan'));
        setMenuFilter(veg);
        return { text: "Here is our vegetarian selection." };
    }
    if (lower.includes('non-veg')) {
        const nonVeg = menuItems.filter(m => m.tags.includes('Non-Veg'));
        setMenuFilter(nonVeg);
        return { text: "Here are our non-vegetarian specialties." };
    }

    // 4. General Search
    const cleanText = lower.replace(/show|give|want|me|i |please|available|menu|can|you|get/g, '').trim();
    const searchTerm = cleanText.length > 2 ? cleanText : lower;

    const searchResults = menuItems.filter(m =>
        m.name.toLowerCase().includes(searchTerm) ||
        m.description.toLowerCase().includes(searchTerm)
    );
    if (searchResults.length > 0) {
        setMenuFilter(searchResults);
        return { text: `I found these items matching "${text}".` };
    }

    // 5. Default Generic Response
    return { text: "I'm not sure I understood. You can ask for menu, budget options, or specific tastes!" };
};
