import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import './FlashCardPage.css';
import Header from '../components/Header';
import NavigationBar from '../components/NavigationBar';
import marathonCache from '../data/marathon_cache.json';

function FlashCardPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { subject } = location.state || {};

  // Get data for the selected subject, default to Operating Systems
  const subjectData = marathonCache[subject] || marathonCache["Operating Systems"];
  const { top_topics } = subjectData;

  const [view, setView] = useState('topic_input');
  const [topicInput, setTopicInput] = useState('');
  const [currentTopic, setCurrentTopic] = useState('');
  const [cards, setCards] = useState([]);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [error, setError] = useState(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const generateCardsFromAPI = async (topic, existing = []) => {
    if (!subject) {
      throw new Error("Subject not found. Please go back and select a subject.");
    }

    const existing_questions = existing.map(card => card.question);

    const response = await fetch('http://localhost:8000/flashcards', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        subject,
        topic,
        existing_questions
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({
        detail: "An unknown API error occurred."
      }));
      throw new Error(errorData.detail || "Failed to fetch flashcards.");
    }

    const data = await response.json();
    return data.flashcards;
  };

  const handleTopicSubmit = async (e) => {
    e.preventDefault();
    if (!topicInput.trim()) return;

    setCurrentTopic(topicInput);
    setCards([]);
    setView('loading');
    setError(null);

    try {
      const newCards = await generateCardsFromAPI(topicInput);

      if (newCards.length === 0) {
        setError(`Could not generate flashcards for "${topicInput}". Try a valid topic.`);
        setView('topic_input');
        return;
      }

      setCards(newCards);
      setCurrentCardIndex(0);
      setIsFlipped(false);
      setView('display_cards');
    } catch (err) {
      console.error(err);
      setError(err.message || "Something went wrong.");
      setView('topic_input');
    }
  };

  const handleGenerateNext = async () => {
    setView('loading');
    setError(null);

    try {
      const newCards = await generateCardsFromAPI(currentTopic, cards);

      if (newCards.length === 0) {
        alert(`No more unique flashcards available for "${currentTopic}".`);
        setView('display_cards');
        return;
      }

      setCards(prev => [...prev, ...newCards]);
      setCurrentCardIndex(cards.length);
      setIsFlipped(false);
      setView('display_cards');
    } catch (err) {
      console.error(err);
      alert("Error generating more cards.");
      setView('display_cards');
    }
  };

  const handleNewTopic = () => {
    setTopicInput('');
    setCurrentTopic('');
    setCards([]);
    setError(null);
    setView('topic_input');
  };

  const handlePrevCard = () => {
    if (currentCardIndex > 0) {
      setCurrentCardIndex(prev => prev - 1);
      setIsFlipped(false);
    }
  };

  const handleNextCard = () => {
    if (currentCardIndex < cards.length - 1) {
      setCurrentCardIndex(prev => prev + 1);
      setIsFlipped(false);
    }
  };

  return (
    <div className="flashcard-page-container">
      <Header subject={subject} />

      {/* Navigation Bar with both buttons */}
      <NavigationBar showBackButton={true} showChatButton={true} />

      <div className="flashcard-content-area">
        <AnimatePresence mode="wait">
          {view === 'topic_input' && (
            <motion.div
              key="input"
              className="topic-input-container"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <h2>Flashcard Generator</h2>
              <p>Select a topic from <strong>{subject || 'your subject'}</strong>.</p>

              {error && <div className="error-message">{error}</div>}

              <form onSubmit={handleTopicSubmit} className="topic-form">
                {/* Dropdown for topic selection */}
                <div className="subject-select">
                  <div
                    className="selected-subject"
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  >
                    {topicInput || "Choose a topic"}
                    <motion.span
                      animate={{ rotate: isDropdownOpen ? 180 : 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      ▼
                    </motion.span>
                  </div>
                  {isDropdownOpen && (
                    <motion.div
                      className="subject-dropdown"
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      {top_topics.map((item, index) => (
                        <div
                          key={index}
                          className="subject-option"
                          onClick={() => {
                            setTopicInput(item.topic);
                            setIsDropdownOpen(false);
                            if (error) setError(null);
                          }}
                        >
                          <span style={{ textTransform: 'capitalize' }}>{item.topic}</span>
                          <span style={{ fontSize: '0.8rem', color: '#7f8c8d', marginLeft: '8px' }}>({item.frequency}x)</span>
                        </div>
                      ))}
                    </motion.div>
                  )}
                </div>

                <motion.button
                  type="submit"
                  className="generate-button"
                  disabled={!topicInput.trim()}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Generate Cards
                </motion.button>
              </form>
            </motion.div>
          )}

          {view === 'loading' && (
            <motion.div
              key="loading"
              className="loading-container"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="loading-spinner"></div>
              <p>Crafting flashcards for <strong>{currentTopic}</strong>...</p>
            </motion.div>
          )}

          {view === 'display_cards' && cards.length > 0 && (
            <motion.div
              key="cards"
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <div className="flashcard-viewer">
                <button className="nav-arrow" onClick={handlePrevCard} disabled={currentCardIndex === 0}>←</button>

                <div className="flashcard-container" onClick={() => setIsFlipped(!isFlipped)}>
                  <div className={`flashcard-card ${isFlipped ? 'is-flipped' : ''}`}>
                    <div className="card-face card-face-front">
                      <div className="card-topic">{currentTopic}</div>
                      <div className="card-content">
                        <ReactMarkdown>{cards[currentCardIndex].question}</ReactMarkdown>
                      </div>
                      <div className="show-answer-prompt">
                        Click card to flip for answer
                      </div>
                    </div>

                    <div className="card-face card-face-back">
                      <div className="card-topic">Answer</div>
                      <div className="card-content">
                        <ReactMarkdown>{cards[currentCardIndex].answer}</ReactMarkdown>
                      </div>
                    </div>
                  </div>
                </div>

                <button className="nav-arrow" onClick={handleNextCard} disabled={currentCardIndex === cards.length - 1}>→</button>
              </div>

              <p className="card-counter">
                {currentCardIndex + 1} of {cards.length}
              </p>

              <div className="flashcard-actions">
                <button className="action-button next-batch-button" onClick={handleGenerateNext}>
                  Generate More
                </button>
                <button className="action-button new-topic-button" onClick={handleNewTopic}>
                  New Topic
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default FlashCardPage;
