import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import './NavigationBar.css';

function NavigationBar() {
    const navigate = useNavigate();

    return (
        <div className="navigation-bar">
            {/* Go Back Button */}
            <motion.button
                className="nav-btn back-btn"
                onClick={() => navigate(-1)}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                aria-label="Go Back"
            >
                ←
            </motion.button>

            {/* DoubtBox Button */}
            <motion.button
                className="nav-btn doubtbox-btn"
                onClick={() => navigate('/doubtbox')}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
            >
                Go to Chat
            </motion.button>
        </div>
    );
}

export default NavigationBar;
