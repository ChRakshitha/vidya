import { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import './UploadPage.css';
import Header from '../components/Header';
import NavigationBar from '../components/NavigationBar';

const LOADING_MESSAGES = [
    { icon: "📤", text: "Uploading files..." },
    { icon: "📄", text: "Reading documents..." },
    { icon: "🔍", text: "Extracting content..." },
    { icon: "🧠", text: "Analyzing patterns..." },
    { icon: "📊", text: "Identifying topics..." },
    { icon: "📝", text: "Generating questions..." },
    { icon: "✨", text: "Finalizing data..." },
];

function UploadPage() {
    const location = useLocation();
    const navigate = useNavigate();
    const subject = location.state?.subject || "Custom Subject";
    const fileInputRef = useRef(null);

    const [files, setFiles] = useState([]);
    const [uploading, setUploading] = useState(false);
    const [generating, setGenerating] = useState(false);
    const [currentStep, setCurrentStep] = useState(0);
    const [message, setMessage] = useState(null);
    const [uploadedFiles, setUploadedFiles] = useState([]);
    const [generationComplete, setGenerationComplete] = useState(false);
    const [generatedData, setGeneratedData] = useState({ marathon: null, syllabus: null });

    // Animate through loading messages
    useEffect(() => {
        if (generating) {
            const interval = setInterval(() => {
                setCurrentStep(prev => (prev + 1) % LOADING_MESSAGES.length);
            }, 2000);
            return () => clearInterval(interval);
        }
    }, [generating]);

    const handleFileSelect = (e) => {
        e.stopPropagation();
        const selectedFiles = Array.from(e.target.files || []);
        console.log("Files selected:", selectedFiles);
        if (selectedFiles.length > 0) {
            setFiles(prevFiles => [...prevFiles, ...selectedFiles]);
        }
        // Reset input value to allow selecting same file again
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const removeFile = (index) => {
        setFiles(files.filter((_, i) => i !== index));
    };

    const handleUpload = async () => {
        if (files.length === 0) {
            setMessage({ type: 'error', text: 'Please select files to upload' });
            return;
        }

        setUploading(true);
        setMessage(null);

        const formData = new FormData();
        files.forEach(file => formData.append('files', file));

        try {
            const response = await fetch(`http://localhost:8000/upload-papers/${encodeURIComponent(subject)}`, {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.detail || 'Upload failed');
            }

            const data = await response.json();
            setUploadedFiles(data.files);
            setMessage({ type: 'success', text: `✅ ${data.message}` });
            setFiles([]);
        } catch (error) {
            setMessage({ type: 'error', text: `❌ ${error.message}` });
        } finally {
            setUploading(false);
        }
    };

    const handleGenerateAll = async () => {
        setGenerating(true);
        setCurrentStep(0);
        setMessage(null);

        try {
            // Generate Marathon Data
            setCurrentStep(3); // "Analyzing patterns..."
            const marathonResponse = await fetch(`http://localhost:8000/generate-marathon/${encodeURIComponent(subject)}`, {
                method: 'POST',
            });

            if (!marathonResponse.ok) {
                const error = await marathonResponse.json();
                throw new Error(error.detail || 'Marathon generation failed');
            }

            const marathonData = await marathonResponse.json();
            setGeneratedData({ marathon: marathonData.data, syllabus: null });

            // Cache in localStorage for persistence
            localStorage.setItem(`marathon_${subject}`, JSON.stringify(marathonData.data));

            setCurrentStep(7); // "Finalizing..."
            await new Promise(resolve => setTimeout(resolve, 1000));

            setGenerationComplete(true);
            setMessage({
                type: 'success',
                text: `🎉 Marathon data generated! Found ${marathonData.data.top_topics?.length || 0} topics and ${marathonData.data.top_questions?.length || 0} questions.`
            });
        } catch (error) {
            setMessage({
                type: 'error',
                text: `❌ ${error.message}. Click "Try Again" to retry.`
            });
        } finally {
            setGenerating(false);
        }
    };

    const handleRetry = () => {
        setMessage(null);
        handleGenerateAll();
    };

    const goToMarathon = () => navigate('/marathon', { state: { subject } });
    const goToSyllabus = () => navigate('/syllabus', { state: { subject, isCustomSubject: true } });

    return (
        <div className="upload-page-container">
            <Header subject={subject} />
            <NavigationBar showBackButton={true} showChatButton={false} />

            <motion.div
                className="upload-content"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <div className="upload-header">
                    <span className="upload-icon">📄</span>
                    <h1>Upload Question Papers</h1>
                    <p>Upload question papers for <strong>{subject}</strong> to generate marathon data</p>
                </div>

                {/* File Drop Zone */}
                {!generating && !generationComplete && (
                    <div className="upload-zone">
                        <input
                            ref={fileInputRef}
                            type="file"
                            multiple
                            accept=".pdf,.txt,.docx"
                            onChange={handleFileSelect}
                            style={{ display: 'none' }}
                        />
                        <div
                            className="drop-zone"
                            onClick={() => fileInputRef.current?.click()}
                        >
                            <span className="drop-icon">📁</span>
                            <span className="drop-text">Click to select files</span>
                            <span className="drop-hint">PDF, TXT, DOCX files accepted</span>
                        </div>
                    </div>
                )}

                {/* Selected Files */}
                {files.length > 0 && !generating && (
                    <motion.div className="selected-files" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                        <h3>Selected Files ({files.length})</h3>
                        <div className="files-list">
                            {files.map((file, index) => (
                                <motion.div
                                    key={index}
                                    className="file-item"
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                >
                                    <span className="file-name">📄 {file.name}</span>
                                    <span className="file-size">{(file.size / 1024).toFixed(1)} KB</span>
                                    <button type="button" className="remove-file" onClick={() => removeFile(index)}>×</button>
                                </motion.div>
                            ))}
                        </div>
                        <motion.button
                            type="button"
                            className="upload-btn"
                            onClick={(e) => { e.preventDefault(); handleUpload(); }}
                            disabled={uploading}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                        >
                            {uploading ? '⏳ Uploading...' : `📤 Upload ${files.length} File(s)`}
                        </motion.button>
                    </motion.div>
                )}

                {/* Loading Animation */}
                <AnimatePresence>
                    {generating && (
                        <motion.div
                            className="generation-loading"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                        >
                            <div className="loading-spinner-large"></div>
                            <motion.div
                                className="loading-message"
                                key={currentStep}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                            >
                                <span className="loading-icon">{LOADING_MESSAGES[currentStep].icon}</span>
                                <span className="loading-text">{LOADING_MESSAGES[currentStep].text}</span>
                            </motion.div>
                            <p className="loading-hint">This may take a minute...</p>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Message */}
                <AnimatePresence>
                    {message && !generating && (
                        <motion.div
                            className={`message-box ${message.type}`}
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                        >
                            {message.text}
                            {message.type === 'error' && uploadedFiles.length > 0 && (
                                <motion.button
                                    className="retry-btn"
                                    onClick={handleRetry}
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                >
                                    🔄 Try Again
                                </motion.button>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Uploaded Files - Ready to Generate */}
                {uploadedFiles.length > 0 && !generating && !generationComplete && (
                    <motion.div className="uploaded-section" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                        <h3>✅ Uploaded Files</h3>
                        <div className="uploaded-list">
                            {uploadedFiles.map((file, index) => (
                                <span key={index} className="uploaded-item">📄 {file}</span>
                            ))}
                        </div>

                        <motion.button
                            className="generate-btn"
                            onClick={handleGenerateAll}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                        >
                            🚀 Generate Marathon Data
                        </motion.button>
                    </motion.div>
                )}

                {/* Generation Complete */}
                {generationComplete && (
                    <motion.div
                        className="complete-section"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <div className="complete-icon">🎉</div>
                        <h2>Marathon Data Generated!</h2>
                        <p>Your {subject} marathon materials are ready</p>

                        <div className="generated-summary">
                            {generatedData.marathon && (
                                <div className="summary-item">
                                    <span className="summary-icon">⚡</span>
                                    <span>{generatedData.marathon.top_topics?.length || 0} Topics</span>
                                    <span>{generatedData.marathon.top_questions?.length || 0} Questions</span>
                                </div>
                            )}
                        </div>

                        <div className="action-buttons">
                            <motion.button
                                className="view-btn marathon"
                                onClick={goToMarathon}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                            >
                                ⚡ View Marathon
                            </motion.button>
                        </div>
                    </motion.div>
                )}

                {/* Instructions */}
                {!generating && !generationComplete && (
                    <div className="instructions">
                        <h4>How it works:</h4>
                        <ol>
                            <li>Upload your question papers (PDF, TXT, or DOCX)</li>
                            <li>Click "Generate" to analyze them with AI</li>
                            <li>AI extracts syllabus structure & frequently asked questions</li>
                            <li>Use the generated data in Syllabus & Marathon pages</li>
                        </ol>
                    </div>
                )}
            </motion.div>
        </div>
    );
}

export default UploadPage;
