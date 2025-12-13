import { useNavigate } from "react-router-dom";
import "./IntroPage.css";
import { motion } from "framer-motion";
import logoImage from '/logo.png';

function Intro() {
  const navigate = useNavigate();

  const handleStart = () => {
    navigate("/home");
  };

  const features = [
    { icon: "📚", title: "Smart Syllabus", desc: "Track your progress topic by topic" },
    { icon: "⚡", title: "One Day Marathon", desc: "Frequently asked questions & answers" },
    { icon: "🎴", title: "AI Flashcards", desc: "Generate cards for any topic instantly" },
    { icon: "🤖", title: "AI Tutor", desc: "Get answers from your study materials" },
  ];

  const stats = [
    { value: "50+", label: "Questions" },
    { value: "6", label: "Subjects" },
    { value: "24/7", label: "AI Support" },
  ];

  return (
    <div className="intro-container">
      {/* Animated background shapes */}
      <div className="bg-shapes">
        <motion.div
          className="bg-shape bg-shape-1"
          animate={{
            y: [0, -30, 0],
            rotate: [0, 5, 0],
            scale: [1, 1.1, 1]
          }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="bg-shape bg-shape-2"
          animate={{
            y: [0, 40, 0],
            rotate: [0, -8, 0]
          }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="bg-shape bg-shape-3"
          animate={{
            x: [0, 20, 0],
            y: [0, -20, 0]
          }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>

      {/* Header */}
      <div className="app-name">
        <motion.div
          className="brand-box"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <img src={logoImage} alt="Vidya Logo" className="logo-image" />
          <h3 className="logo-text">Vidya</h3>
        </motion.div>
      </div>

      {/* Hero Section */}
      <motion.div
        className="hero-section"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.6 }}
      >
        <motion.div
          className="hero-badge"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.4, type: "spring", stiffness: 200 }}
        >
          ✨ AI-Powered Learning
        </motion.div>
        <h1 className="hero-title">
          Master Your Exams
          <span className="hero-title-accent"> with Vidya</span>
        </h1>
        <p className="hero-subtitle">
          Your intelligent study companion that helps you prepare smarter, not harder
        </p>
      </motion.div>

      {/* Stats Section */}
      <motion.div
        className="stats-row"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        {stats.map((stat, index) => (
          <motion.div
            key={index}
            className="stat-item"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.6 + index * 0.1, type: "spring" }}
          >
            <span className="stat-value">{stat.value}</span>
            <span className="stat-label">{stat.label}</span>
          </motion.div>
        ))}
      </motion.div>

      {/* Features Grid */}
      <motion.div
        className="features-grid"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
      >
        {features.map((feature, index) => (
          <motion.div
            key={index}
            className="feature-card"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 + index * 0.1 }}
            whileHover={{
              y: -8,
              boxShadow: "0 20px 40px rgba(75, 108, 183, 0.2)"
            }}
          >
            <span className="feature-icon">{feature.icon}</span>
            <h4 className="feature-title">{feature.title}</h4>
            <p className="feature-desc">{feature.desc}</p>
          </motion.div>
        ))}
      </motion.div>

      {/* CTA Section */}
      <motion.div
        className="cta-section"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1 }}
      >
        <motion.button
          className="start-button"
          onClick={handleStart}
          whileHover={{ scale: 1.05, boxShadow: "0 10px 40px rgba(75, 108, 183, 0.4)" }}
          whileTap={{ scale: 0.95 }}
        >
          <span>Get Started</span>
          <span className="button-arrow">→</span>
        </motion.button>
        <p className="cta-subtext">Free to use • No signup required</p>
      </motion.div>
    </div>
  );
}

export default Intro;