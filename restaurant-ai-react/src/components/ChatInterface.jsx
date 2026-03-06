import React, { useState, useEffect, useRef } from 'react';
import { Send } from 'lucide-react';

export default function ChatInterface({ messages, onSendMessage, quickActions, onQuickAction }) {
    const [input, setInput] = useState('');
    const historyRef = useRef(null);

    useEffect(() => {
        if (historyRef.current) {
            historyRef.current.scrollTop = historyRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!input.trim()) return;
        onSendMessage(input);
        setInput('');
    };

    return (
        <section className="chat-section">
            <div className="chat-history" ref={historyRef}>
                {messages.map((msg, idx) => (
                    <div key={idx} className={`message ${msg.sender}`}>
                        <span className="message-label">{msg.sender === 'bot' ? 'AI Assistant' : 'You'}</span>
                        {msg.type === 'component' ? msg.content : msg.text}
                    </div>
                ))}
            </div>

            <div className="chat-input-area">
                {quickActions.length > 0 && (
                    <div className="quick-actions">
                        {quickActions.map((action, idx) => (
                            <button key={idx} className="quick-btn" onClick={() => onQuickAction(action)}>
                                {action.label}
                            </button>
                        ))}
                    </div>
                )}
                <form className="input-group" onSubmit={handleSubmit}>
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Type 'spicy', 'under 300'..."
                    />
                    <button type="submit" className="send-btn">
                        <Send size={18} />
                    </button>
                </form>
            </div>
        </section>
    );
}
