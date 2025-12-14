import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import './StudyOptionsPage.css';
import Header from '../components/Header';
import NavigationBar from '../components/NavigationBar';
import syllabusData from '../data/syllabusData';

function StudyOptionsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { subject, isCustomSubject } = location.state || {};

  // Check if this subject needs upload (custom subject OR not in built-in marathon cache)
  const builtInSubjects = Object.keys(syllabusData);
  const needsUpload = isCustomSubject || !builtInSubjects.includes(subject);

  // Check if we have data cached in localStorage
  const hasCachedMarathon = localStorage.getItem(`marathon_${subject}`);
  const showUploadPrompt = needsUpload && !hasCachedMarathon;

  const studyOptions = [
    {
      id: 1,
      name: "Syllabus",
      icon: "📚",
      gradient: "linear-gradient(135deg, #4b6cb7 0%, #182848 100%)",
      description: needsUpload
        ? "View general syllabus structure"
        : "Track your progress topic by topic",
      stats: "Track Progress"
    },
    {
      id: 2,
      name: "One Day Marathon",
      icon: "⚡",
      gradient: "linear-gradient(135deg, #6a3093 0%, #a044ff 100%)",
      description: showUploadPrompt
        ? "Upload papers first to generate data"
        : "Important topics & frequently asked questions",
      stats: showUploadPrompt ? "Upload First" : "Quick Revision"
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

  // Add upload option for custom subjects
  if (needsUpload) {
    studyOptions.push({
      id: 5,
      name: "Upload Papers",
      icon: "📄",
      gradient: "linear-gradient(135deg, #f5af19 0%, #f12711 100%)",
      description: "Upload question papers to enable marathon features",
      stats: "Start Here"
    });
  }

  const handleOptionClick = (option) => {
    switch (option.name) {
      case "Syllabus":
        if (needsUpload) {
          // For custom subjects, still allow viewing but with limited features
          navigate("/syllabus", { state: { subject, isCustomSubject: needsUpload } });
        } else {
          navigate("/syllabus", { state: { subject } });
        }
        break;
      case "One Day Marathon": {
        // Check if we have data cached in localStorage
        const cachedMarathonData = localStorage.getItem(`marathon_${subject}`);
        console.log(`Navigation check - Subject: ${subject}, Cached: ${!!cachedMarathonData}`);

        if (needsUpload && !cachedMarathonData) {
          navigate("/upload", { state: { subject } });
        } else {
          navigate("/marathon", { state: { subject } });
        }
        break;
      }
      case "Flash Cards": navigate("/flashcards", { state: { subject } }); break;
      case "AI Tutor": navigate("/doubtbox", { state: { subject } }); break;
      case "Upload Papers": navigate("/upload", { state: { subject } }); break;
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
        <span className={`header-badge ${needsUpload ? 'custom' : ''}`}>
          {needsUpload ? '📖 Custom: ' : '📖 '}{subject}
        </span>
        <h1>Choose Your Study Mode</h1>
        <p>Pick the best way to prepare for your exams</p>
        {needsUpload && (
          <motion.p
            className="upload-hint"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            💡 Upload question papers to unlock marathon features.
          </motion.p>
        )}
      </motion.div>

      <div className="options-grid">
        {studyOptions.map((option, index) => (
          <motion.div
            key={option.id}
            className={`option-card ${option.name === "Upload Papers" ? "highlight" : ""}`}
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