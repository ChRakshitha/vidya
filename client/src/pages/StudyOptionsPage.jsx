import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import './StudyOptionsPage.css';
import Header from '../components/Header';
import NavigationBar from '../components/NavigationBar';

function StudyOptionsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { subject } = location.state || {};

  const studyOptions = [
    {
      id: 1,
      name: "Syllabus",
      icon: "📚",
      gradient: "linear-gradient(135deg, #4b6cb7 0%, #182848 100%)",
      description: "Track your progress topic by topic",
      stats: "Track Progress"
    },
    {
      id: 2,
      name: "One Day Marathon",
      icon: "⚡",
      gradient: "linear-gradient(135deg, #6a3093 0%, #a044ff 100%)",
      description: "Important topics & frequently asked questions",
      stats: "Quick Revision"
    },
    {
      id: 3,
      name: "Flash Cards",
      icon: "🎴",
      gradient: "linear-gradient(135deg, #1d976c 0%, #93f9b9 100%)",
      description: "AI-generated Q&A cards for any topic",
      stats: "AI Powered"
    },
    {
      id: 4,
      name: "AI Tutor",
      icon: "🤖",
      gradient: "linear-gradient(135deg, #eb5757 0%, #f78ca0 100%)",
      description: "Get instant answers from your materials",
      stats: "Chat Now"
    }
  ];

  const handleOptionClick = (option) => {
    switch (option.name) {
      case "Syllabus": navigate("/syllabus", { state: { subject } }); break;
      case "One Day Marathon": navigate("/marathon", { state: { subject } }); break;
      case "Flash Cards": navigate("/flashcards", { state: { subject } }); break;
      case "AI Tutor": navigate("/doubtbox", { state: { subject } }); break;
      default: break;
    }
  };

  return (
    <div className="study-options-container">
      <Header subject={subject} />
      <NavigationBar showBackButton={true} showChatButton={true} subject={subject} />

      <motion.div
        className="study-options-header"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <span className="header-badge">📖 {subject}</span>
        <h1>Choose Your Study Mode</h1>
        <p>Pick the best way to prepare for your exams</p>
      </motion.div>

      <div className="options-grid">
        {studyOptions.map((option, index) => (
          <motion.div
            key={option.id}
            className="option-card"
            style={{ background: option.gradient }}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.1 }}
            whileHover={{
              y: -10,
              boxShadow: "0 25px 50px rgba(0, 0, 0, 0.25)",
              scale: 1.02
            }}
            whileTap={{ scale: 0.98 }}
            onClick={() => handleOptionClick(option)}
          >
            <div className="card-glow" />
            <div className="card-content">
              <motion.span
                className="option-icon"
                animate={{ rotate: [0, 5, -5, 0] }}
                transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
              >
                {option.icon}
              </motion.span>
              <h3>{option.name}</h3>
              <p className="option-description">{option.description}</p>
              <span className="option-badge">{option.stats}</span>
            </div>
            <div className="card-arrow">→</div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export default StudyOptionsPage;