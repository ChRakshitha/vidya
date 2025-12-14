import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import jsPDF from 'jspdf';
import './OneDayMarathon.css';
import marathonCache from '../data/marathon_cache.json';
import Header from '../components/Header';
import NavigationBar from '../components/NavigationBar';

function OneDayMarathon() {
  const location = useLocation();
  const navigate = useNavigate();
  const { subject } = location.state || { subject: "Operating Systems" };

  const [activeTab, setActiveTab] = useState('topics');
  const [openQuestionIndex, setOpenQuestionIndex] = useState(null);
  const [marathonData, setMarathonData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [noData, setNoData] = useState(false);

  // Fetch marathon data
  useEffect(() => {
    const fetchMarathonData = async () => {
      setLoading(true);

      // Check built-in marathon cache first
      if (marathonCache[subject]) {
        setMarathonData(marathonCache[subject]);
        setLoading(false);
        return;
      }

      // Check localStorage cache for custom subjects
      const cachedData = localStorage.getItem(`marathon_${subject}`);
      if (cachedData) {
        setMarathonData(JSON.parse(cachedData));
        setLoading(false);
        return;
      }

      // Try to fetch from API for custom subjects
      try {
        const response = await fetch(`http://localhost:8000/marathon-data/${encodeURIComponent(subject)}`);
        if (response.ok) {
          const data = await response.json();
          setMarathonData(data);
          // Cache in localStorage
          localStorage.setItem(`marathon_${subject}`, JSON.stringify(data));
        } else {
          setNoData(true);
        }
      } catch (error) {
        console.error('Error fetching marathon data:', error);
        setNoData(true);
      } finally {
        setLoading(false);
      }
    };

    if (subject) {
      fetchMarathonData();
    } else {
      setLoading(false);
      setNoData(true);
    }
  }, [subject]);

  const handleToggleQuestion = (index) => setOpenQuestionIndex(prev => prev === index ? null : index);

  const handleDownloadPDF = () => {
    if (!marathonData) return;

    const doc = new jsPDF();
    const margin = 15;
    const pageHeight = doc.internal.pageSize.height;
    let y = margin;
    doc.setFontSize(18); doc.setFont('helvetica', 'bold');
    doc.text(`Marathon Q&A: ${subject}`, margin, y);
    y += 15;
    marathonData.top_questions?.forEach((q, index) => {
      if (y > pageHeight - 40) { doc.addPage(); y = margin; }
      doc.setFontSize(12); doc.setFont('helvetica', 'bold');
      const questionLines = doc.splitTextToSize(`${index + 1}. ${q.question}`, doc.internal.pageSize.width - margin * 2);
      doc.text(questionLines, margin, y);
      y += (questionLines.length * 7);
      doc.setFontSize(11); doc.setFont('helvetica', 'normal');
      const answerLines = doc.splitTextToSize(q.answer, doc.internal.pageSize.width - margin * 2);
      answerLines.forEach(line => {
        if (y > pageHeight - margin) { doc.addPage(); y = margin; }
        doc.text(line, margin, y); y += 7;
      });
      y += 10;
    });
    const totalPages = doc.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i); doc.setFontSize(10);
      doc.text(`Page ${i} of ${totalPages}`, doc.internal.pageSize.width - margin, pageHeight - 10, { align: 'right' });
    }
    doc.save(`Vidya_${subject}_Marathon_Q&A.pdf`);
  };

  const renderAnswer = (answer) => answer.split('\n').map((paragraph, index) => {
    if (paragraph.trim() === '') return null;
    if (paragraph.startsWith('###')) return <h4 key={index}>{paragraph.replace(/#/g, '').trim()}</h4>;
    if (paragraph.startsWith('*')) return <li key={index}>{paragraph.substring(1).trim()}</li>;
    return <p key={index}>{paragraph}</p>;
  });

  // Loading state
  if (loading) {
    return (
      <div className="marathon-container">
        <Header subject={subject} />
        <NavigationBar showBackButton={true} showChatButton={true} />
        <div className="marathon-loading">
          <div className="loading-spinner"></div>
          <p>Loading marathon data...</p>
        </div>
      </div>
    );
  }

  // No data found
  if (noData || !marathonData) {
    return (
      <div className="marathon-container">
        <Header subject={subject} />
        <NavigationBar showBackButton={true} showChatButton={true} />
        <div className="no-marathon">
          <span className="no-marathon-icon">⚡</span>
          <h2>No Marathon Data Found</h2>
          <p>Upload question papers to generate marathon data for <strong>{subject}</strong></p>
          <motion.button
            className="upload-btn"
            onClick={() => navigate('/upload', { state: { subject } })}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            📄 Upload Papers
          </motion.button>
        </div>
      </div>
    );
  }

  const { top_topics = [], top_questions = [] } = marathonData;

  return (
    <div className="marathon-container">
      <Header subject={subject} />
      <NavigationBar showBackButton={true} showChatButton={true} />

      <div className="marathon-header-section">
        <h1 className="marathon-title">One Day Marathon: {subject}</h1>
        <p className="marathon-subtitle">Key topics and practice questions for rapid revision</p>
      </div>

      <div className="marathon-tabs">
        <div className={`tab ${activeTab === 'topics' ? 'active' : ''}`} onClick={() => setActiveTab('topics')}>
          Important Topics
        </div>
        <div className={`tab ${activeTab === 'questions' ? 'active' : ''}`} onClick={() => setActiveTab('questions')}>
          Practice Questions
        </div>
      </div>
      <div className="marathon-content-area">
        <AnimatePresence mode="wait">
          {activeTab === 'topics' && (
            <motion.div key="topics" className="topics-list-container" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
              <h3>Frequently Asked Topics</h3>
              <ul className="topics-list">
                {top_topics.map((item, index) => (
                  <li key={index}>
                    <span className="topic-name">{item.topic}</span>
                    <span className="topic-frequency">Appeared {item.frequency} times</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          )}
          {activeTab === 'questions' && (
            <motion.div key="questions" className="questions-list-container" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
              <div className="questions-header-container">
                <h3>Frequently Asked Questions</h3>
                <motion.button className="download-pdf-button" onClick={handleDownloadPDF} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  Download as PDF
                </motion.button>
              </div>
              <div className="questions-accordion">
                {top_questions.map((q, index) => (
                  <div key={index} className="question-item">
                    <motion.div className="question-header" onClick={() => handleToggleQuestion(index)}>
                      <div className="question-title-group">
                        <span className="question-text">{q.question}</span>
                        <span className="question-appearances">{q.appearances} {q.appearances === 1 ? 'appearance' : 'appearances'}</span>
                      </div>
                      <motion.span className="question-toggle-icon" animate={{ rotate: openQuestionIndex === index ? 180 : 0 }}>▼</motion.span>
                    </motion.div>
                    <AnimatePresence>
                      {openQuestionIndex === index && (
                        <motion.div className="answer-content" initial={{ height: 0, opacity: 0, marginTop: 0 }} animate={{ height: 'auto', opacity: 1, marginTop: '1rem' }} exit={{ height: 0, opacity: 0, marginTop: 0 }}>
                          {renderAnswer(q.answer)}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default OneDayMarathon;