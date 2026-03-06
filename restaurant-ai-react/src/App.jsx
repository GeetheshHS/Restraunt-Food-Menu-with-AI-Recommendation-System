import React, { useState, useEffect } from 'react';
import './styles/global.css'; // Import global styles
import Header from './components/Header';
import ChatInterface from './components/ChatInterface';
import MenuGrid from './components/MenuGrid';
import BillModal from './components/BillModal';
import { menuItems } from './data/menuItems';
import { conversationStarters, processUserMessage } from './utils/chatLogic';
import { getGrokResponse } from './services/grok';
import dotenv from "dotenv";
dotenv.config();

const apiKey = process.env.GROQ_API_KEY;
function App() {
  // State
  const [cart, setCart] = useState([]);
  const [currentMenu, setCurrentMenu] = useState(menuItems);
  const [messages, setMessages] = useState([]);
  const [quickActions, setQuickActions] = useState([]);
  const [showBill, setShowBill] = useState(false);

  // Initial Greeting
  useEffect(() => {
    addBotMessage(conversationStarters.greeting);
    setQuickActions([
      { label: "Explore Menu", action: "explore" },
      { label: "Help me choose", action: "assist" }
    ]);
  }, []);

  const addBotMessage = (text) => {
    setMessages(prev => [...prev, { sender: 'bot', text }]);
  };

  const addUserMessage = (text) => {
    setMessages(prev => [...prev, { sender: 'user', text }]);
  };

  // Budget Dropdown UI Component for Chat
  const BudgetSelector = () => (
    <div className="budget-select-container">
      <select className="budget-select" onChange={(e) => handleAction({ action: 'filter_budget', payload: e.target.value })}>
        <option value="" disabled selected>Select Max Price</option>
        {[200, 300, 400, 500, 600, 700, 800, 900, 1000].map(p => (
          <option key={p} value={p}>Under ₹{p}</option>
        ))}
      </select>
    </div>
  );

  const handleAction = (actionObj) => {
    const { action, payload } = actionObj;

    if (action === 'explore') {
      addUserMessage("I'd like to explore the menu.");
      setCurrentMenu(menuItems);
      addBotMessage(conversationStarters.explore);
      setQuickActions([
        { label: "Show Veg", action: "filter_tag", payload: "Veg" },
        { label: "Show Non-Veg", action: "filter_tag", payload: "Non-Veg" },
        { label: "Set Budget", action: "ask_budget" }
      ]);
    } else if (action === 'assist') {
      addUserMessage("Help me choose.");
      addBotMessage(conversationStarters.assist);
      setQuickActions([
        { label: "I'm hungry", action: "intent_hungry" },
        { label: "Something light", action: "intent_light" },
        { label: "Spicy food", action: "intent_spicy" }
      ]);
    } else if (action === 'filter_tag') {
      const filtered = menuItems.filter(m => m.tags.includes(payload) || m.category === payload);
      setCurrentMenu(filtered);
      addBotMessage(`Here are our ${payload} options.`);
    } else if (action === 'ask_budget') {
      addUserMessage("I have a budget.");
      addBotMessage(conversationStarters.budget_ask);
      // Add custom component message
      setMessages(prev => [...prev, { sender: 'bot', type: 'component', content: <BudgetSelector /> }]);
    } else if (action === 'home') {
      setCurrentMenu(menuItems);
      addUserMessage("Home");
      addBotMessage(conversationStarters.greeting);
      setQuickActions([
        { label: "Explore Menu", action: "explore" },
        { label: "Help me choose", action: "assist" }
      ]);
    } else if (action === 'filter_budget') {
      const limit = parseInt(payload);
      const filtered = menuItems.filter(m => m.price <= limit);
      setCurrentMenu(filtered);
      addBotMessage(`I've filtered dishes under ₹${limit}.`);
    } else if (action.startsWith('intent_')) {
      // Process intents via logic helper
      const fakeText = action.replace('intent_', ''); // e.g., 'hungry'
      const response = processUserMessage(fakeText, null, setCurrentMenu, null, null);
      addBotMessage(response.text);
    }
  };

  const handleSendMessage = async (text) => {
    addUserMessage(text);

    // 1. Try Local Logic First (Fast & Action-based filters)
    const localResponse = processUserMessage(text, null, setCurrentMenu, null, null);

    // If local logic didn't return a generic "I'm not sure", use it.
    // Or we can mix both. For now, let's prioritize simple filters.
    if (!localResponse.text.includes("I'm not sure")) {
      addBotMessage(localResponse.text);
      return;
    }

    // 2. Fallback to Grok AI
    addBotMessage("Thinking...");
    try {
      const aiResponse = await getGrokResponse(text, messages.map(m => ({
        role: m.sender === 'user' ? 'user' : 'model',
        parts: [{ text: typeof m.text === 'string' ? m.text : 'Interactive Component' }]
      })));

      // Remove "Thinking..." and add real response
      setMessages(prev => {
        const newMsgs = [...prev];
        if (newMsgs[newMsgs.length - 1].text === "Thinking...") {
          newMsgs.pop();
        }
        return [...newMsgs, { sender: 'bot', text: aiResponse }];
      });
    } catch (e) {
      setMessages(prev => {
        const newMsgs = [...prev];
        newMsgs.pop(); // pop thinking
        return [...newMsgs, { sender: 'bot', text: "I'm having trouble connecting to the AI. Please try again." }];
      });
    }
  };

  const addToCart = (item) => {
    setCart(prev => [...prev, item]);
    const total = cart.reduce((sum, i) => sum + i.price, 0) + item.price;
    addBotMessage(`Added ${item.name}. Total is now ₹${total}.`);
  };

  return (
    <div className="app-container">
      <Header
        cartCount={cart.length}
        onShowBill={() => setShowBill(true)}
        onNavigate={(action, payload) => handleAction({ action, payload })}
      />

      <main className="main-grid">
        <ChatInterface
          messages={messages}
          onSendMessage={handleSendMessage}
          quickActions={quickActions}
          onQuickAction={handleAction}
        />
        <section className="visual-section">
          <MenuGrid items={currentMenu} onAddToCart={addToCart} />
        </section>
      </main>

      {showBill && (
        <BillModal
          cart={cart}
          onClose={() => setShowBill(false)}
          onClearCart={() => setCart([])}
        />
      )}
    </div>
  );
}

export default App;
