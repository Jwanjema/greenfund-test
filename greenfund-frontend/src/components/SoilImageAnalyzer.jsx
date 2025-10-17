import React, { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from '../api/axios';
import { useDropzone } from 'react-dropzone';
import './SoilImageAnalyzer.css';

const SoilImageAnalyzer = ({ onAnalysisComplete }) => {
  const [analyzing, setAnalyzing] = useState(false);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState(null);
  const [progress, setProgress] = useState(0);
  const analysisTimeout = useRef(null);

  const onDrop = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (!file) return;

    // Reset states
    setError(null);
    setProgress(0);

    // Show preview
    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);

    try {
      setAnalyzing(true);
      
      // Create form data
      const formData = new FormData();
      formData.append('image', file);

      // Simulate progress
      let currentProgress = 0;
      analysisTimeout.current = setInterval(() => {
        currentProgress += Math.random() * 15;
        if (currentProgress > 90) currentProgress = 90;
        setProgress(Math.min(90, currentProgress));
      }, 300);

      // Send to backend
      const response = await axios.post('/ai/analyze-soil', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      // Complete progress
      setProgress(100);
      clearInterval(analysisTimeout.current);

      // Handle response
      if (response.data) {
        onAnalysisComplete(response.data);
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Error analyzing soil image');
      clearInterval(analysisTimeout.current);
    } finally {
      setAnalyzing(false);
      URL.revokeObjectURL(objectUrl);
    }
  }, [onAnalysisComplete]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.heic']
    },
    multiple: false
  });

  return (
    <div className="soil-analyzer">
      <div
        {...getRootProps()}
        className={`soil-analyzer__dropzone ${isDragActive ? 'active' : ''} ${analyzing ? 'analyzing' : ''}`}
      >
        <input {...getInputProps()} />
        
        <AnimatePresence mode="wait">
          {preview ? (
            <motion.div
              key="preview"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="soil-analyzer__preview"
            >
              <img src={preview} alt="Soil sample" />
              {analyzing && (
                <div className="soil-analyzer__overlay">
                  <div className="soil-analyzer__progress">
                    <div 
                      className="soil-analyzer__progress-bar" 
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <p>Analyzing soil composition... {Math.round(progress)}%</p>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="dropzone"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="soil-analyzer__placeholder"
            >
              <span className="material-symbols-outlined">upload_file</span>
              <p>
                {isDragActive
                  ? "Drop your soil image here..."
                  : "Drag & drop a soil image, or click to select"}
              </p>
              <span className="soil-analyzer__hint">
                Supported formats: JPEG, PNG, HEIC
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {error && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="soil-analyzer__error"
        >
          {error}
        </motion.div>
      )}
    </div>
  );
};

export default SoilImageAnalyzer;