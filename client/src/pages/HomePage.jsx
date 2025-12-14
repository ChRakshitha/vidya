import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import './HomePage.css';
import Header from '../components/Header';
import NavigationBar from '../components/NavigationBar';
import syllabusData from '../data/syllabusData';

// Subject icons mapping
const defaultIcons = {
  "Operating Systems": "💻",
  "Computer Networks": "🌐",
  "Data Base Management Systems": "🗃️",
  "Object Oriented Programming through Java": "☕",
  "Data Structures": "🌳",
  "Artificial Intelligence and Machine Learning": "🤖",
  "Software Engineering": "⚙️",
};

function HomePage() {
  const [selectedSubject, setSelectedSubject] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newSubjectName, setNewSubjectName] = useState('');
  const [customSubjects, setCustomSubjects] = useState([]);
  const navigate = useNavigate();

  // Load custom subjects from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('customSubjects');
    if (saved) {
      setCustomSubjects(JSON.parse(saved));
    }
  }, []);

  // Combine built-in and custom subjects
  const builtInSubjects = Object.keys(syllabusData);
  const allSubjects = [...builtInSubjects, ...customSubjects];

  const getIcon = (subject) => {
    return defaultIcons[subject] || "📖";
  };

  const handleSubjectSelect = (subject) => {
    setIsDropdownOpen(false);
    setSelectedSubject(subject);
  };

  const handleAddSubject = () => {
    if (!newSubjectName.trim()) return;

    const trimmedName = newSubjectName.trim();
    if (allSubjects.includes(trimmedName)) {
      alert('Subject already exists!');
      return;
    }

    const updated = [...customSubjects, trimmedName];
    setCustomSubjects(updated);
    localStorage.setItem('customSubjects', JSON.stringify(updated));
    setNewSubjectName('');
    setShowAddModal(false);
    setSelectedSubject(trimmedName);
  };

  const handleStartStudying = () => {
    const isCustom = customSubjects.includes(selectedSubject);
    navigate("/study-options", {
      state: {
        subject: selectedSubject,
        isCustomSubject: isCustom
      }
    });
  };

  const isCustomSubject = (subject) => customSubjects.includes(subject);

  const features = [
    { icon: "🎯", text: "Smart Syllabus" },
    { icon: "⚡", text: "Quick Revision" },
    { icon: "🧠", text: "AI Tutor" },
  ];

  return (
    <div className='home-container'>
      <Header />
      <NavigationBar showBackButton={true} showChatButton={false} />

      {/* Decorative floating elements */}
      <div className="floating-shapes">
        <motion.div className="shape shape-1" animate={{ y: [0, -20, 0], rotate: [0, 10, 0] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }} />
        <motion.div className="shape shape-2" animate={{ y: [0, 20, 0], rotate: [0, -10, 0] }} transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }} />
        <motion.div className="shape shape-3" animate={{ y: [0, -15, 0], x: [0, 10, 0] }} transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }} />
      </div>

      <motion.div
        className="content-section"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.6, ease: "easeOut" }}
      >
        <motion.div className="welcome-icon" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.4, type: "spring", stiffness: 200 }}>
          📚
        </motion.div>

        <h1 className="welcome-title">Welcome to Vidya</h1>
        <p className="instruction-text">Your AI-powered study companion. Select a subject or add your own.</p>

        <div className="input-container">
          <motion.div className="subject-select" whileTap={{ scale: 0.99 }}>
            <div className={`selected-subject ${isDropdownOpen ? 'open' : ''}`} onClick={() => setIsDropdownOpen(!isDropdownOpen)}>
              <div className="selected-subject-content">
                {selectedSubject && <span className="subject-icon">{getIcon(selectedSubject)}</span>}
                <span>{selectedSubject || "Choose a subject"}</span>
                {selectedSubject && isCustomSubject(selectedSubject) && (
                  <span className="custom-badge">Custom</span>
                )}
              </div>
              <motion.span className="dropdown-arrow" animate={{ rotate: isDropdownOpen ? 180 : 0 }} transition={{ duration: 0.3 }}>▼</motion.span>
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
                  {/* Built-in subjects */}
                  <div className="dropdown-section-label">Built-in Subjects</div>
                  {builtInSubjects.map((subject, index) => (
                    <motion.div
                      key={index}
                      className="subject-option"
                      onClick={() => handleSubjectSelect(subject)}
                      whileHover={{ x: 5 }}
                    >
                      <span className="option-icon">{getIcon(subject)}</span>
                      <span className="option-text">{subject}</span>
                    </motion.div>
                  ))}

                  {/* Custom subjects */}
                  {customSubjects.length > 0 && (
                    <>
                      <div className="dropdown-section-label">Your Subjects</div>
                      {customSubjects.map((subject, index) => (
                        <motion.div
                          key={`custom-${index}`}
                          className="subject-option custom"
                          onClick={() => handleSubjectSelect(subject)}
                          whileHover={{ x: 5 }}
                        >
                          <span className="option-icon">📖</span>
                          <span className="option-text">{subject}</span>
                          <span className="custom-tag">Custom</span>
                        </motion.div>
                      ))}
                    </>
                  )}

                  {/* Add new subject button */}
                  <motion.div
                    className="subject-option add-new"
                    onClick={() => { setIsDropdownOpen(false); setShowAddModal(true); }}
                    whileHover={{ x: 5 }}
                  >
                    <span className="option-icon">➕</span>
                    <span className="option-text">Add New Subject</span>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>

        <AnimatePresence>
          {selectedSubject && (
            <motion.div className="selected-display" initial={{ opacity: 0, y: 20, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -20 }}>
              <div className="selected-badge">
                <span className="badge-icon">{getIcon(selectedSubject)}</span>
                <span className="badge-text">{selectedSubject}</span>
                {isCustomSubject(selectedSubject) && <span className="badge-custom">Custom</span>}
              </div>
              {isCustomSubject(selectedSubject) && (
                <p className="custom-hint">📄 Upload question papers to enable marathon features</p>
              )}
              <motion.button className="study-button" whileHover={{ scale: 1.03, boxShadow: "0 8px 30px rgba(75, 108, 183, 0.5)" }} whileTap={{ scale: 0.97 }} onClick={handleStartStudying}>
                <span>Start Studying</span>
                <span className="button-arrow">→</span>
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Feature highlights */}
        <div className="features-grid">
          {features.map((feature, index) => (
            <motion.div key={index} className="feature-item" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 + index * 0.1 }}>
              <span className="feature-icon">{feature.icon}</span>
              <span className="feature-text">{feature.text}</span>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Add Subject Modal */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div
            className="modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowAddModal(false)}
          >
            <motion.div
              className="modal-content"
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
            >
              <h2>➕ Add New Subject</h2>
              <p>Enter your subject name. You'll be able to upload question papers for it.</p>
              <input
                type="text"
                className="modal-input"
                placeholder="e.g., Data Mining"
                value={newSubjectName}
                onChange={(e) => setNewSubjectName(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAddSubject()}
                autoFocus
              />
              <div className="modal-buttons">
                <button className="modal-btn cancel" onClick={() => setShowAddModal(false)}>Cancel</button>
                <button className="modal-btn confirm" onClick={handleAddSubject} disabled={!newSubjectName.trim()}>Add Subject</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default HomePage;
