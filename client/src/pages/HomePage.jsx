import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import './HomePage.css';
import Header from '../components/Header';

function HomePage() {
  const [textbookFiles, setTextbookFiles] = useState([]);
  const [questionPaperFiles, setQuestionPaperFiles] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [processingStep, setProcessingStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const navigate = useNavigate();

  const processingSteps = [
    { label: "Uploading files...", icon: "📤" },
    { label: "Reading PDFs...", icon: "📖" },
    { label: "Building knowledge base...", icon: "🧠" },
    { label: "Almost ready...", icon: "✨" },
  ];

  const handleTextbookChange = (e) => {
    setTextbookFiles(Array.from(e.target.files));
  };

  const handleQuestionPaperChange = (e) => {
    setQuestionPaperFiles(Array.from(e.target.files));
  };

  const totalFiles = textbookFiles.length + questionPaperFiles.length;

  // Simulate progress during loading
  useEffect(() => {
    if (isLoading) {
      const interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 95) return prev; // Cap at 95% until complete
          return prev + Math.random() * 8;
        });
        setProcessingStep(prev => {
          if (prev < processingSteps.length - 1 && Math.random() > 0.7) {
            return prev + 1;
          }
          return prev;
        });
      }, 800);
      return () => clearInterval(interval);
    } else {
      setProgress(0);
      setProcessingStep(0);
    }
  }, [isLoading]);

  const handleProcess = async () => {
    if (totalFiles === 0) return;
    setIsLoading(true);
    setProgress(5);
    const formData = new FormData();

    textbookFiles.forEach(file => {
      formData.append('files', file);
    });
    questionPaperFiles.forEach(file => {
      formData.append('files', file);
    });

    try {
      const response = await fetch('http://localhost:8000/upload', {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        setProgress(100);
        setTimeout(() => {
          navigate("/study-options", { state: { subject: "Custom Workspace" } });
        }, 500);
      } else {
        const data = await response.json();
        alert(`Failed to upload: ${data.detail || "Unknown error"}`);
        setIsLoading(false);
      }
    } catch (error) {
      console.error("Error:", error);
      alert("Error uploading files. Is the backend running?");
      setIsLoading(false);
    }
  };

  return (
    <div className='home-container'>
      <Header />

      <motion.button
        className="page-back-button"
        onClick={() => navigate('/')}
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        whileHover={{ scale: 1.1 }}
      >
        ←
      </motion.button>

      <motion.div
        className="content-section"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.6 }}
      >
        <AnimatePresence mode="wait">
          {!isLoading ? (
            <motion.div
              key="upload-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <h1 className="welcome-title">Create Your Study Space</h1>
              <p className="instruction-text">Upload your study materials to get started</p>

              <div className="upload-grid">
                {/* Textbooks Upload */}
                <motion.label
                  htmlFor="textbook-upload"
                  className={`upload-zone upload-textbooks ${textbookFiles.length > 0 ? 'has-files' : ''}`}
                  whileHover={{ scale: 1.02, y: -5 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <span className="upload-icon">📚</span>
                  <span className="upload-text">
                    {textbookFiles.length > 0 ? `${textbookFiles.length} file(s)` : "Textbooks"}
                  </span>
                  <span className="upload-hint">Reference books, Notes</span>
                  {textbookFiles.length > 0 && <span className="check-badge">✓</span>}
                </motion.label>
                <input
                  id="textbook-upload"
                  type="file"
                  multiple
                  accept=".pdf"
                  onChange={handleTextbookChange}
                  style={{ display: 'none' }}
                />

                {/* Question Papers Upload */}
                <motion.label
                  htmlFor="qp-upload"
                  className={`upload-zone upload-questionpapers ${questionPaperFiles.length > 0 ? 'has-files' : ''}`}
                  whileHover={{ scale: 1.02, y: -5 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <span className="upload-icon">📝</span>
                  <span className="upload-text">
                    {questionPaperFiles.length > 0 ? `${questionPaperFiles.length} file(s)` : "Question Papers"}
                  </span>
                  <span className="upload-hint">PYQs, Sample papers</span>
                  {questionPaperFiles.length > 0 && <span className="check-badge">✓</span>}
                </motion.label>
                <input
                  id="qp-upload"
                  type="file"
                  multiple
                  accept=".pdf"
                  onChange={handleQuestionPaperChange}
                  style={{ display: 'none' }}
                />
              </div>

              {totalFiles > 0 && (
                <motion.div
                  className="selected-display"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <p className="files-summary">
                    📚 {textbookFiles.length} Textbook(s) • 📝 {questionPaperFiles.length} Question Paper(s)
                  </p>
                  <motion.button
                    className="study-button"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleProcess}
                  >
                    🚀 Start Studying
                  </motion.button>
                </motion.div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="processing-view"
              className="processing-container"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="processing-icon">
                <motion.span
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                >
                  🧠
                </motion.span>
              </div>
              <h2 className="processing-title">Building Your Study Space</h2>
              <p className="processing-step">
                {processingSteps[processingStep].icon} {processingSteps[processingStep].label}
              </p>

              <div className="progress-bar-container">
                <motion.div
                  className="progress-bar-fill"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
              <p className="progress-text">{Math.round(progress)}%</p>

              <p className="processing-note">
                This may take a few minutes for large PDFs...
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

export default HomePage;