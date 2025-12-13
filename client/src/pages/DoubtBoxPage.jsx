import { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import './DoubtBoxPage.css';
import Header from '../components/Header';
import NavigationBar from '../components/NavigationBar';

function DoubtBoxPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { subject } = location.state || { subject: "General" };
  const historyKey = `chatHistory_${subject.replace(/\s+/g, '_')}`;

  const getSavedSessions = () => {
    try {
      const saved = localStorage.getItem(historyKey);
      if (saved) return JSON.parse(saved);
    } catch (error) {
      console.error("Failed to parse chat history", error);
    }
    return [];
  };

  const [chatSessions, setChatSessions] = useState(getSavedSessions);
  const [currentSessionId, setCurrentSessionId] = useState(null);
  const [messages, setMessages] = useState([
    { id: 1, text: `Hello! I'm your AI tutor for **${subject}**. How can I help you today?`, sender: 'bot', timestamp: new Date().toISOString() }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);

  useEffect(() => {
    const scrollToBottom = () => {
      if (messagesContainerRef.current) {
        messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
      }
    };
    const timeoutId = setTimeout(scrollToBottom, 100);
    return () => clearTimeout(timeoutId);
  }, [messages, isTyping]);

  useEffect(() => {
    if (currentSessionId && messages.length > 1) {
      setChatSessions(prev => {
        const updated = prev.map(session =>
          session.id === currentSessionId
            ? { ...session, messages, updatedAt: new Date().toISOString() }
            : session
        );
        localStorage.setItem(historyKey, JSON.stringify(updated));
        return updated;
      });
    }
  }, [messages, currentSessionId, historyKey]);

  const startNewChat = () => {
    if (messages.length > 1 && !currentSessionId) {
      const newSession = {
        id: Date.now(),
        title: messages.find(m => m.sender === 'user')?.text.slice(0, 40) || 'New Chat',
        messages: messages,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      const updatedSessions = [newSession, ...chatSessions];
      setChatSessions(updatedSessions);
      localStorage.setItem(historyKey, JSON.stringify(updatedSessions));
    }
    setCurrentSessionId(null);
    setMessages([
      { id: 1, text: `Hello! I'm your AI tutor for **${subject}**. How can I help you today?`, sender: 'bot', timestamp: new Date().toISOString() }
    ]);
    setShowHistory(false);
  };

  const loadSession = (session) => {
    setCurrentSessionId(session.id);
    setMessages(session.messages);
    setShowHistory(false);
  };

  const deleteSession = (sessionId, e) => {
    e.stopPropagation();
    const updated = chatSessions.filter(s => s.id !== sessionId);
    setChatSessions(updated);
    localStorage.setItem(historyKey, JSON.stringify(updated));
    if (currentSessionId === sessionId) startNewChat();
  };

  const copyToClipboard = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const newUserMessage = {
      id: Date.now(),
      text: inputValue,
      sender: 'user',
      timestamp: new Date().toISOString()
    };

    if (!currentSessionId && messages.length === 1) {
      const newSessionId = Date.now();
      const newSession = {
        id: newSessionId,
        title: inputValue.slice(0, 40),
        messages: [...messages, newUserMessage],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      setChatSessions(prev => [newSession, ...prev]);
      localStorage.setItem(historyKey, JSON.stringify([newSession, ...chatSessions]));
      setCurrentSessionId(newSessionId);
    }

    setMessages(prev => [...prev, newUserMessage]);
    const currentInput = inputValue;
    setInputValue('');
    setIsTyping(true);

    try {
      const response = await fetch('http://localhost:8000/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject, query: currentInput }),
      });

      if (!response.ok) throw new Error(`Network error: ${response.statusText}`);

      const data = await response.json();
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        text: data.response,
        sender: 'bot',
        timestamp: new Date().toISOString()
      }]);
    } catch (error) {
      console.error("Chat error:", error);
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        text: "Sorry, I'm having trouble connecting. Please try again.",
        sender: 'bot',
        timestamp: new Date().toISOString()
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  const formatTime = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="doubtbox-page-container">
      <Header subject={subject} />
      <NavigationBar showBackButton={true} showChatButton={false} />

      <div className="chat-wrapper">
        {/* History Sidebar */}
        <div className={`history-sidebar ${showHistory ? 'open' : ''}`}>
          <div className="history-header">
            <h3>💬 Chat History</h3>
            <button className="new-chat-btn" onClick={startNewChat}>
              <span>+</span> New Chat
            </button>
          </div>
          <div className="history-list">
            {chatSessions.length === 0 ? (
              <p className="no-history">No previous chats</p>
            ) : (
              chatSessions.map(session => (
                <motion.div
                  key={session.id}
                  className={`history-item ${currentSessionId === session.id ? 'active' : ''}`}
                  onClick={() => loadSession(session)}
                  whileHover={{ x: 4 }}
                >
                  <div className="history-item-content">
                    <span className="history-title">{session.title}</span>
                    <span className="history-date">{formatDate(session.createdAt)}</span>
                  </div>
                  <button className="delete-btn" onClick={(e) => deleteSession(session.id, e)}>×</button>
                </motion.div>
              ))
            )}
          </div>
        </div>

        {/* Main Chat Area */}
        <div className="chat-main">
          <button className="toggle-history-btn" onClick={() => setShowHistory(!showHistory)}>
            {showHistory ? '✕' : '☰'} History
          </button>

          <div className="chat-interface">
            <div className="messages-container" ref={messagesContainerRef}>
              <AnimatePresence>
                {messages.map((msg) => (
                  <motion.div
                    key={msg.id}
                    className={`message-wrapper ${msg.sender}`}
                    initial={{ opacity: 0, y: 20, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0 }}
                    layout
                  >
                    <div className={`message-bubble ${msg.sender}`}>
                      <ReactMarkdown>{msg.text}</ReactMarkdown>
                      {msg.sender === 'bot' && msg.id !== 1 && (
                        <button
                          className={`copy-btn ${copiedId === msg.id ? 'copied' : ''}`}
                          onClick={() => copyToClipboard(msg.text, msg.id)}
                          title="Copy answer"
                        >
                          {copiedId === msg.id ? '✓ Copied' : '📋 Copy'}
                        </button>
                      )}
                    </div>
                    <span className="message-time">{formatTime(msg.timestamp)}</span>
                  </motion.div>
                ))}
              </AnimatePresence>

              {isTyping && (
                <motion.div
                  className="message-wrapper bot"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <div className="message-bubble bot typing-indicator">
                    <div className="typing-dots">
                      <span></span>
                      <span></span>
                      <span></span>
                    </div>
                  </div>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <form className="chat-input-form" onSubmit={handleSendMessage}>
              <input
                type="text"
                className="chat-input"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={`Ask about ${subject}...`}
                autoFocus
              />
              <motion.button
                type="submit"
                className="send-button"
                disabled={!inputValue.trim() || isTyping}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <span>Send</span>
                <span className="send-icon">→</span>
              </motion.button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DoubtBoxPage;