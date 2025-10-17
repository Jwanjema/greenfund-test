from typing import Dict, Any, List, Optional
import numpy as np
import cv2
from fastapi import UploadFile
import json
import logging
from datetime import datetime
from app.services.ai_service import AIService

logger = logging.getLogger(__name__)

class SoilAnalysisService:
    """
    Advanced soil analysis service that combines computer vision, 
    machine learning, and agricultural science.
    """

    def __init__(self, ai_service: AIService):
        self.ai_service = ai_service
        self.soil_type_features = {
            'clay': {'color_range': ((20, 20, 60), (30, 30, 90))},
            'sandy': {'color_range': ((20, 40, 120), (60, 80, 180))},
            'loamy': {'color_range': ((20, 20, 40), (60, 60, 100))}
        }

    async def analyze_soil_image(self, image_data: bytes, context: Dict[str, Any] = None) -> Dict[str, Any]:
        """
        Comprehensive soil analysis from image data
        """
        try:
            # Convert bytes to OpenCV format
            nparr = np.frombuffer(image_data, np.uint8)
            img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
            
            # Basic image analysis
            color_metrics = self._analyze_color(img)
            texture_metrics = self._analyze_texture(img)
            moisture_estimate = self._estimate_moisture(img)
            
            # Combine with AI analysis
            ai_analysis = await self.ai_service.analyze_soil_data({
                "color_metrics": color_metrics,
                "texture_metrics": texture_metrics,
                "moisture_estimate": moisture_estimate,
                "context": context
            })

            # Enhance results with scientific calculations
            enhanced_results = self._enhance_analysis_results(ai_analysis, {
                "color_metrics": color_metrics,
                "texture_metrics": texture_metrics,
                "moisture_estimate": moisture_estimate
            })

            return enhanced_results

        except Exception as e:
            logger.error(f"Error analyzing soil image: {str(e)}")
            raise

    def _analyze_color(self, img: np.ndarray) -> Dict[str, Any]:
        """
        Analyze color properties of the soil image
        """
        # Convert to HSV for better color analysis
        hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
        
        # Calculate average HSV values
        avg_hue = np.mean(hsv[:, :, 0])
        avg_saturation = np.mean(hsv[:, :, 1])
        avg_value = np.mean(hsv[:, :, 2])
        
        # Color distribution analysis
        color_distribution = {
            'hue_std': float(np.std(hsv[:, :, 0])),
            'saturation_std': float(np.std(hsv[:, :, 1])),
            'value_std': float(np.std(hsv[:, :, 2]))
        }

        return {
            'average_hsv': {
                'hue': float(avg_hue),
                'saturation': float(avg_saturation),
                'value': float(avg_value)
            },
            'distribution': color_distribution
        }

    def _analyze_texture(self, img: np.ndarray) -> Dict[str, Any]:
        """
        Analyze texture properties of the soil image
        """
        # Convert to grayscale for texture analysis
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        
        # Calculate texture metrics
        glcm = self._calculate_glcm(gray)
        
        return {
            'contrast': float(np.mean(glcm[:, :, 0])),
            'homogeneity': float(np.mean(glcm[:, :, 1])),
            'energy': float(np.mean(glcm[:, :, 2])),
            'correlation': float(np.mean(glcm[:, :, 3]))
        }

    def _calculate_glcm(self, img: np.ndarray) -> np.ndarray:
        """
        Calculate Gray-Level Co-occurrence Matrix for texture analysis
        """
        # Simplified GLCM calculation
        glcm = np.zeros((256, 256, 4))  # For contrast, homogeneity, energy, correlation
        h, w = img.shape
        
        for i in range(h-1):
            for j in range(w-1):
                i_val = img[i, j]
                j_val = img[i+1, j+1]
                glcm[i_val, j_val, 0] += 1  # Contrast
                glcm[i_val, j_val, 1] += 1  # Homogeneity
                glcm[i_val, j_val, 2] += 1  # Energy
                glcm[i_val, j_val, 3] += 1  # Correlation
        
        return glcm / glcm.sum()

    def _estimate_moisture(self, img: np.ndarray) -> float:
        """
        Estimate soil moisture content from image
        """
        # Convert to LAB color space
        lab = cv2.cvtColor(img, cv2.COLOR_BGR2LAB)
        
        # Extract L channel (lightness)
        l_channel = lab[:, :, 0]
        
        # Calculate normalized darkness
        darkness = 1 - (np.mean(l_channel) / 255.0)
        
        # Apply moisture estimation model
        # This is a simplified model - could be enhanced with ML
        estimated_moisture = darkness * 0.8  # Scale to reasonable moisture range
        
        return float(estimated_moisture)

    def _enhance_analysis_results(self, ai_analysis: Dict[str, Any], 
                                image_metrics: Dict[str, Any]) -> Dict[str, Any]:
        """
        Enhance AI analysis results with scientific calculations
        """
        # Combine all metrics for comprehensive analysis
        color_metrics = image_metrics['color_metrics']
        texture_metrics = image_metrics['texture_metrics']
        moisture = image_metrics['moisture_estimate']

        # Calculate soil health score
        health_score = self._calculate_health_score(
            color_metrics,
            texture_metrics,
            moisture,
            ai_analysis.get('nutrient_levels', {})
        )

        # Enhance the AI analysis with additional metrics
        enhanced_results = {
            **ai_analysis,
            'soil_health_score': health_score,
            'analysis_timestamp': datetime.utcnow().isoformat(),
            'detailed_metrics': {
                'color_analysis': color_metrics,
                'texture_analysis': texture_metrics,
                'moisture_estimate': moisture,
                'confidence_score': self._calculate_confidence_score(image_metrics)
            }
        }

        return enhanced_results

    def _calculate_health_score(self, color_metrics: Dict[str, Any],
                              texture_metrics: Dict[str, Any],
                              moisture: float,
                              nutrient_levels: Dict[str, float]) -> float:
        """
        Calculate comprehensive soil health score
        """
        # Normalize and weight different factors
        color_score = self._normalize_color_score(color_metrics)
        texture_score = self._normalize_texture_score(texture_metrics)
        moisture_score = self._normalize_moisture_score(moisture)
        nutrient_score = self._calculate_nutrient_score(nutrient_levels)

        # Weighted average for final score
        weights = {
            'color': 0.2,
            'texture': 0.3,
            'moisture': 0.2,
            'nutrients': 0.3
        }

        final_score = (
            color_score * weights['color'] +
            texture_score * weights['texture'] +
            moisture_score * weights['moisture'] +
            nutrient_score * weights['nutrients']
        ) * 100  # Scale to 0-100

        return round(final_score, 2)

    def _normalize_color_score(self, metrics: Dict[str, Any]) -> float:
        """Normalize color metrics to 0-1 score"""
        hsv = metrics['average_hsv']
        # Example scoring logic - can be adjusted based on soil science
        return min(1.0, (hsv['value'] / 255.0 + hsv['saturation'] / 255.0) / 2)

    def _normalize_texture_score(self, metrics: Dict[str, Any]) -> float:
        """Normalize texture metrics to 0-1 score"""
        return min(1.0, (metrics['energy'] + metrics['homogeneity']) / 2)

    def _normalize_moisture_score(self, moisture: float) -> float:
        """Convert moisture to 0-1 score based on optimal range"""
        optimal_moisture = 0.3  # 30% is often considered ideal
        return 1.0 - min(1.0, abs(moisture - optimal_moisture) / optimal_moisture)

    def _calculate_nutrient_score(self, nutrient_levels: Dict[str, float]) -> float:
        """Calculate nutrient score from levels"""
        if not nutrient_levels:
            return 0.5  # Default score if no nutrient data

        # Define optimal ranges for each nutrient
        optimal_ranges = {
            'nitrogen': (0.2, 0.5),
            'phosphorus': (0.1, 0.3),
            'potassium': (0.2, 0.4)
        }

        scores = []
        for nutrient, level in nutrient_levels.items():
            if nutrient in optimal_ranges:
                min_val, max_val = optimal_ranges[nutrient]
                if level < min_val:
                    score = level / min_val
                elif level > max_val:
                    score = 1.0 - ((level - max_val) / max_val)
                else:
                    score = 1.0
                scores.append(score)

        return sum(scores) / len(scores) if scores else 0.5

    def _calculate_confidence_score(self, metrics: Dict[str, Any]) -> float:
        """
        Calculate confidence score for the analysis
        """
        # Factors that might reduce confidence:
        # - High color variation
        # - Poor lighting
        # - Extreme texture values
        
        color_std = metrics['color_metrics']['distribution']['value_std']
        texture_contrast = metrics['texture_metrics']['contrast']
        
        # Normalize and combine factors
        color_confidence = 1.0 - (color_std / 255.0)
        texture_confidence = 1.0 - (texture_contrast / 1.0)
        
        # Weighted average
        confidence = (color_confidence * 0.6 + texture_confidence * 0.4)
        
        return round(max(0.0, min(1.0, confidence)), 2)