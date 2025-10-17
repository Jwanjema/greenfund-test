import { motion } from 'framer-motion';
import Icon from './Icon';

const LoadingScreen = () => {
  return (
    <div className="loading-screen">
      <motion.div
        className="loading-screen__content"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <motion.div
          className="loading-screen__logo"
          animate={{
            scale: [1, 1.1, 1],
            rotate: [0, 0, 0],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        >
          <Icon name="eco" className="loading-screen__icon" />
        </motion.div>
        <motion.div
          className="loading-screen__progress"
          initial={{ width: "0%" }}
          animate={{ width: "100%" }}
          transition={{ duration: 2, repeat: Infinity }}
        />
        <motion.p
          className="loading-screen__text"
          animate={{
            opacity: [1, 0.5, 1],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        >
          Loading GreenFund...
        </motion.p>
      </motion.div>
    </div>
  );
};

export default LoadingScreen;