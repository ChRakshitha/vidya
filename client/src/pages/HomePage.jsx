import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import './HomePage.css';
import Header from '../components/Header';
import NavigationBar from '../components/NavigationBar';
import syllabusData from '../data/syllabusData';

// Subject icons mapping
const subjectIcons = {
  "Operating Systems": "💻",
  "Computer Networks": "🌐",
  "Data Base Management Systems": "🗃️",
  "Object Oriented Programming through Java": "☕",
  "Data Structures": "🌳",
  "Artificial Intelligence and Machine Learning": "🤖",
};

function HomePage() {
  const [selectedSubject, setSelectedSubject] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const navigate = useNavigate();

  const subjects = Object.keys(syllabusData);

  const handleSubjectSelect = (subject) => {
    setIsDropdownOpen(false);
    setErrorMessage('');
    setSelectedSubject(subject);
  };

  const handleStartStudying = () => {
    navigate("/study-options", { state: { subject: selectedSubject } });
  };

  return (
    <div className='home-container'>
      <Header />
      <NavigationBar showBackButton={true} showChatButton={false} />

      {/* Decorative floating elements */}
      <div className="floating-shapes">
        <motion.div
          className="shape shape-1"
          animate={{ y: [0, -20, 0], rotate: [0, 10, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="shape shape-2"
          animate={{ y: [0, 20, 0], rotate: [0, -10, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="shape shape-3"
          animate={{ y: [0, -15, 0], x: [0, 10, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>

      <motion.div
        className="content-section"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.6, ease: "easeOut" }}
      >
        {/* Icon */}
        <motion.div
          className="welcome-icon"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.4, type: "spring", stiffness: 200 }}
        >
          📚
        </motion.div>

        <h1 className="welcome-title">Welcome to Vidya</h1>
        <p className="instruction-text">Your AI-powered study companion. Select a subject to begin your learning journey.</p>

        <div className="input-container">
          <motion.div className="subject-select" whileTap={{ scale: 0.99 }}>
            <div
              className={`selected-subject ${isDropdownOpen ? 'open' : ''}`}
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            >
              <div className="selected-subject-content">
                {selectedSubject && (
                  <span className="subject-icon">{subjectIcons[selectedSubject] || "📖"}</span>
                )}
                <span>{selectedSubject || "Choose a subject"}</span>
              </div>
              <motion.span
                className="dropdown-arrow"
                animate={{ rotate: isDropdownOpen ? 180 : 0 }}
                transition={{ duration: 0.3 }}
              >
                ▼
              </motion.span>
            </div>
            <AnimatePresence>
              {isDropdownOpen && (
                <motion.div
                  className="subject-dropdown"
                  initial={{ opacity: 0, y: -10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                >
                  {subjects.map((subject, index) => (
                    <motion.div
                      key={index}
                      className="subject-option"
                      onClick={() => handleSubjectSelect(subject)}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      whileHover={{ x: 5 }}
                    >
                      <span className="option-icon">{subjectIcons[subject] || "📖"}</span>
                      <span className="option-text">{subject}</span>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>

        {errorMessage && <p className="error-message">{errorMessage}</p>}

        <AnimatePresence>
          {selectedSubject && (
            <motion.div
              className="selected-display"
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="selected-badge">
                <span className="badge-icon">{subjectIcons[selectedSubject] || "📖"}</span>
                <span className="badge-text">{selectedSubject}</span>
              </div>
              <motion.button
                className="study-button"
                whileHover={{ scale: 1.03, boxShadow: "0 8px 30px rgba(75, 108, 183, 0.5)" }}
                whileTap={{ scale: 0.97 }}
                onClick={handleStartStudying}
              >
                <span>Start Studying</span>
                <span className="button-arrow">→</span>
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Feature highlights */}
        <div className="features-grid">
          <motion.div
            className="feature-item"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <span className="feature-icon">🎯</span>
            <span className="feature-text">Smart Syllabus</span>
          </motion.div>
          <motion.div
            className="feature-item"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <span className="feature-icon">⚡</span>
            <span className="feature-text">Quick Revision</span>
          </motion.div>
          <motion.div
            className="feature-item"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
          >
            <span className="feature-icon">🧠</span>
            <span className="feature-text">AI Tutor</span>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}

export default HomePage;
