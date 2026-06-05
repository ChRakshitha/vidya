import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import { ThemeProvider } from './components/ThemeContext';

import Intro from './pages/IntroPage';
import HomePage from './pages/HomePage';
import StudyOptionsPage from './pages/StudyOptionsPage';
import SyllabusPage from './pages/SyllabusPage';
import FlashCardPage from './pages/FlashCardPage';
import DoubtBoxPage from './pages/DoubtBoxPage';
import OneDayMarathon from './pages/OneDayMarathon';
import UploadPage from './pages/UploadPage';

import { useEffect } from 'react';

function App() {
  useEffect(() => {
    localStorage.clear();
  }, []);

  return (
    <ThemeProvider>
      <Router>
        <Routes>
          {/* Redirect root to home */}
          <Route path="/" element={<Navigate to="/home" replace />} />

          <Route path="/home" element={<HomePage />} />
          <Route path="/study-options" element={<StudyOptionsPage />} />
          <Route path="/syllabus" element={<SyllabusPage />} />
          <Route path="/marathon" element={<OneDayMarathon />} />
          <Route path="/flashcards" element={<FlashCardPage />} />
          <Route path="/doubtbox" element={<DoubtBoxPage />} />
          <Route path="/upload" element={<UploadPage />} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;
