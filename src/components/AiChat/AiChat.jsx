import React, { useState } from 'react';
import { askOmniStoreAI } from '../../utils/aiService';
import './AiChat.css';

export default function AiChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: 'ai',
      text: 'Hello! I am your OmniStore AI Assistant powered by Hugging Face. Ask me anything!',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = { sender: 'user', text: input };
    setMessages((prev) => [...prev, userMsg]);
    const currentQuery = input;
    setInput('');
    setLoading(true);

    try {
      const aiReply = await askOmniStoreAI(currentQuery);
      setMessages((prev) => [...prev, { sender: 'ai', text: aiReply }]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        { sender: 'ai', text: error.message || 'Network Error: Failed to fetch response.' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ai-chat-fixed-container">
      {!isOpen ? (
        <button onClick={() => setIsOpen(true)} className="ai-chat-toggle-btn">
          🤖 AI Assistant
        </button>
      ) : (
        <div className="ai-chat-box">
          <div className="ai-chat-header">
            <h4>OmniStore AI Support</h4>
            <button onClick={() => setIsOpen(false)} className="ai-chat-close-btn">
              ✕
            </button>
          </div>

          <div className="ai-chat-messages">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`ai-message ${m.sender === 'user' ? 'user-msg' : 'ai-msg'}`}
              >
                {m.text}
              </div>
            ))}
            {loading && <div className="ai-message ai-msg">Typing...</div>}
          </div>

          <form onSubmit={handleSend} className="ai-chat-form">
            <input
              type="text"
              placeholder="Ask anything..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="ai-chat-input"
            />
            <button type="submit" className="ai-chat-send-btn">
              Send
            </button>
          </form>
        </div>
      )}
    </div>
  );
}