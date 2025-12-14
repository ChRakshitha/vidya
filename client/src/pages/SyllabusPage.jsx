import { useState, useMemo, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import './SyllabusPage.css';
import syllabusData from '../data/syllabusData';
import Header from '../components/Header';
import NavigationBar from '../components/NavigationBar';

function SyllabusPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { subject, isCustomSubject } = location.state || {};

  const [syllabus, setSyllabus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [noSyllabus, setNoSyllabus] = useState(false);

  // Fetch syllabus data
  useEffect(() => {
    const fetchSyllabus = async () => {
      setLoading(true);

      // Check built-in syllabus first
      if (syllabusData[subject]) {
        setSyllabus(syllabusData[subject]);
        setLoading(false);
        return;
      }

      // If not built-in, it's a custom subject
      // Syllabus generation is currently disabled for custom subjects
      setNoSyllabus(true);
      setLoading(false);
    };

    if (subject) {
      fetchSyllabus();
    } else {
      setLoading(false);
      setNoSyllabus(true);
    }
  }, [subject]);

  const [openUnits, setOpenUnits] = useState({});
  const [completedTopics, setCompletedTopics] = useState(() => {
    try {
      const savedProgress = localStorage.getItem(`progress_${subject}`);
      return savedProgress ? new Set(JSON.parse(savedProgress)) : new Set();
    } catch (error) { return new Set(); }
  });

  useEffect(() => {
    if (syllabus) {
      localStorage.setItem(`progress_${syllabus.subject}`, JSON.stringify(Array.from(completedTopics)));
    }
  }, [completedTopics, syllabus]);

  const handleToggleUnit = (unitId) => setOpenUnits(prev => ({ ...prev, [unitId]: !prev[unitId] }));

  const handleToggleSubTopic = (subTopic) => {
    setCompletedTopics(prev => {
      const newCompleted = new Set(prev);
      if (newCompleted.has(subTopic)) newCompleted.delete(subTopic);
      else newCompleted.add(subTopic);
      return newCompleted;
    });
  };

  const totalSubTopics = useMemo(() => {
    if (!syllabus) return 0;
    return syllabus.units?.reduce((total, unit) =>
      total + unit.topics.reduce((subTotal, topic) =>
        subTotal + (topic.subTopics?.length || 0), 0), 0) || 0;
  }, [syllabus]);

  const progressPercentage = totalSubTopics > 0 ? (completedTopics.size / totalSubTopics) * 100 : 0;

  // Loading state
  if (loading) {
    return (
      <div className="syllabus-container">
        <Header subject={subject} />
        <NavigationBar showBackButton={true} showChatButton={true} />
        <div className="syllabus-loading">
          <div className="loading-spinner"></div>
          <p>Loading syllabus...</p>
        </div>
      </div>
    );
  }

  // No syllabus found or custom subject
  if (noSyllabus || !syllabus) {
    const isCustom = !syllabusData[subject];

    return (
      <div className="syllabus-container">
        <Header subject={subject} />
        <NavigationBar showBackButton={true} showChatButton={true} />
        <div className="no-syllabus">
          <span className="no-syllabus-icon">🚫</span>
          <h2>Syllabus Not Available</h2>
          <p>{isCustom ? "Syllabus tracking is not available for custom subjects." : `No syllabus found for ${subject}`}</p>
          <motion.button
            className="upload-btn"
            onClick={() => navigate('/marathon', { state: { subject } })}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            ⚡ Go to Marathon Page
          </motion.button>
        </div>
      </div>
    );
  }

  return (
    <div className="syllabus-container">
      <Header subject={subject} />
      <NavigationBar showBackButton={true} showChatButton={true} />

      <div className="syllabus-header">
        <h1>{syllabus.subject} Syllabus</h1>
        <p>Track your progress chapter by chapter</p>
        {isCustomSubject && (
          <span className="custom-badge">AI Generated</span>
        )}
      </div>

      <div className="syllabus-main-content">
        <div className="syllabus-chapters">
          {syllabus.units?.map((unit) => (
            <div key={unit.id} className="unit-card">
              <motion.div className="unit-header" onClick={() => handleToggleUnit(unit.id)} whileHover={{ backgroundColor: '#f0f4ff' }}>
                <h3>{unit.id}: {unit.title}</h3>
                <motion.span animate={{ rotate: openUnits[unit.id] ? 180 : 0 }}>▼</motion.span>
              </motion.div>
              <AnimatePresence>
                {openUnits[unit.id] && (
                  <motion.div className="unit-content" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }}>
                    {unit.topics?.map((topic, index) => (
                      <div key={index} className="topic-group">
                        <h4>{topic.name}</h4>
                        <ul>
                          {topic.subTopics?.map((subTopic, subIndex) => (
                            <li key={subIndex} className="subtopic-item">
                              <label>
                                <input type="checkbox" checked={completedTopics.has(subTopic)} onChange={() => handleToggleSubTopic(subTopic)} />
                                {subTopic}
                              </label>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
        <div className="syllabus-progress">
          <h2>Your Progress</h2>
          <div className="progress-bar">
            <motion.div className="progress-fill" initial={{ width: 0 }} animate={{ width: `${progressPercentage}%` }} transition={{ duration: 1, ease: "easeInOut" }} />
          </div>
          <p><strong>{Math.round(progressPercentage)}%</strong> completed</p>
          <p className='progress-details'>{completedTopics.size} / {totalSubTopics} topics</p>
        </div>
      </div>
    </div>
  );
}

export default SyllabusPage;