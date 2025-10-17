from typing import Dict, Any, List
from datetime import datetime
import json
import logging
import openai
import numpy as np
from app.services.ai_service import AIService
from app.models import Farm, SoilScan

logger = logging.getLogger(__name__)

class CropRecommendationService:
    """
    Intelligent crop recommendation service that combines AI analysis,
    climate data, and agricultural science.
    """

    def __init__(self, ai_service: AIService):
        self.ai_service = ai_service
        self.crop_database = self._load_crop_database()
        
    def _load_crop_database(self) -> Dict[str, Any]:
        """Load crop requirements database"""
        return {
            "vegetables": {
                "tomatoes": {
                    "ph_range": (5.5, 7.5),
                    "temperature_range": (18, 29),
                    "growing_season": "summer",
                    "water_needs": "moderate",
                    "soil_preferences": ["loamy", "well-drained"],
                    "companion_plants": ["basil", "carrots", "onions"],
                },
                "lettuce": {
                    "ph_range": (6.0, 7.0),
                    "temperature_range": (15, 24),
                    "growing_season": "spring",
                    "water_needs": "moderate",
                    "soil_preferences": ["loamy", "rich"],
                    "companion_plants": ["carrots", "radishes", "cucumbers"],
                },
                # Add more vegetables...
            },
            "grains": {
                "wheat": {
                    "ph_range": (6.0, 7.0),
                    "temperature_range": (21, 24),
                    "growing_season": "winter",
                    "water_needs": "moderate",
                    "soil_preferences": ["loamy", "clay"],
                    "companion_plants": ["clover"],
                },
                "corn": {
                    "ph_range": (5.8, 7.0),
                    "temperature_range": (20, 30),
                    "growing_season": "summer",
                    "water_needs": "high",
                    "soil_preferences": ["loamy", "well-drained"],
                    "companion_plants": ["beans", "squash"],
                },
                # Add more grains...
            },
            # Add more categories...
        }

    async def generate_recommendations(
        self, 
        soil_data: Dict[str, Any],
        climate_data: Dict[str, Any],
        farm_history: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        Generate comprehensive crop recommendations based on multiple factors
        """
        try:
            # Basic compatibility analysis
            compatible_crops = self._analyze_crop_compatibility(soil_data)
            
            # Consider seasonal timing
            seasonal_matches = self._filter_by_season(compatible_crops, climate_data)
            
            # Analyze crop rotation
            rotation_suggestions = self._analyze_crop_rotation(seasonal_matches, farm_history)
            
            # Get AI-powered insights
            ai_recommendations = await self._get_ai_recommendations(
                soil_data, climate_data, farm_history, rotation_suggestions
            )

            # Calculate success probabilities
            success_rates = self._calculate_success_rates(
                rotation_suggestions,
                soil_data,
                climate_data
            )

            # Combine all insights
            return {
                "recommended_crops": rotation_suggestions[:5],
                "success_rates": success_rates,
                "rotation_plan": self._generate_rotation_plan(rotation_suggestions),
                "ai_insights": ai_recommendations,
                "seasonal_forecast": self._generate_seasonal_forecast(climate_data),
                "timestamp": datetime.utcnow().isoformat()
            }

        except Exception as e:
            logger.error(f"Error generating crop recommendations: {str(e)}")
            raise

    def _analyze_crop_compatibility(self, soil_data: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Analyze which crops are compatible with the soil conditions"""
        compatible_crops = []
        
        for category, crops in self.crop_database.items():
            for crop_name, requirements in crops.items():
                compatibility_score = self._calculate_compatibility_score(
                    soil_data, requirements
                )
                
                if compatibility_score > 0.6:  # 60% compatibility threshold
                    compatible_crops.append({
                        "name": crop_name,
                        "category": category,
                        "compatibility_score": compatibility_score,
                        "requirements": requirements
                    })
        
        return sorted(
            compatible_crops,
            key=lambda x: x["compatibility_score"],
            reverse=True
        )

    def _calculate_compatibility_score(
        self, 
        soil_data: Dict[str, Any],
        requirements: Dict[str, Any]
    ) -> float:
        """Calculate how well soil conditions match crop requirements"""
        scores = []
        
        # pH compatibility
        if "ph_level" in soil_data and "ph_range" in requirements:
            ph = soil_data["ph_level"]
            min_ph, max_ph = requirements["ph_range"]
            if min_ph <= ph <= max_ph:
                scores.append(1.0)
            else:
                distance = min(abs(ph - min_ph), abs(ph - max_ph))
                scores.append(max(0, 1 - distance/2))

        # Soil type compatibility
        if "soil_type" in soil_data and "soil_preferences" in requirements:
            if soil_data["soil_type"].lower() in requirements["soil_preferences"]:
                scores.append(1.0)
            else:
                scores.append(0.5)

        # Water retention compatibility
        if "moisture_estimate" in soil_data and "water_needs" in requirements:
            moisture = soil_data["moisture_estimate"]
            water_needs = requirements["water_needs"]
            
            if water_needs == "high" and moisture > 0.6:
                scores.append(1.0)
            elif water_needs == "moderate" and 0.3 <= moisture <= 0.6:
                scores.append(1.0)
            elif water_needs == "low" and moisture < 0.3:
                scores.append(1.0)
            else:
                scores.append(0.5)

        return sum(scores) / len(scores) if scores else 0.0

    def _filter_by_season(
        self,
        crops: List[Dict[str, Any]],
        climate_data: Dict[str, Any]
    ) -> List[Dict[str, Any]]:
        """Filter crops based on current season and climate forecast"""
        current_month = datetime.now().month
        current_season = self._get_season(current_month)
        
        # Filter and score based on seasonal appropriateness
        seasonal_crops = []
        for crop in crops:
            if crop["requirements"]["growing_season"] == current_season:
                seasonal_score = 1.0
            else:
                # Check if climate conditions still support off-season growing
                seasonal_score = self._calculate_seasonal_viability(
                    crop, climate_data
                )
            
            if seasonal_score > 0.4:  # 40% seasonal viability threshold
                crop["seasonal_score"] = seasonal_score
                seasonal_crops.append(crop)

        return sorted(
            seasonal_crops,
            key=lambda x: x["seasonal_score"] * x["compatibility_score"],
            reverse=True
        )

    def _get_season(self, month: int) -> str:
        """Determine season from month number"""
        if 3 <= month <= 5:
            return "spring"
        elif 6 <= month <= 8:
            return "summer"
        elif 9 <= month <= 11:
            return "autumn"
        else:
            return "winter"

    def _calculate_seasonal_viability(
        self,
        crop: Dict[str, Any],
        climate_data: Dict[str, Any]
    ) -> float:
        """Calculate how viable a crop is given current climate conditions"""
        if not climate_data:
            return 0.5  # Default score if no climate data available
            
        viability_scores = []
        
        # Temperature viability
        if "temperature_range" in crop["requirements"]:
            min_temp, max_temp = crop["requirements"]["temperature_range"]
            avg_temp = climate_data.get("average_temperature", 20)
            
            if min_temp <= avg_temp <= max_temp:
                viability_scores.append(1.0)
            else:
                temp_distance = min(abs(avg_temp - min_temp), abs(avg_temp - max_temp))
                viability_scores.append(max(0, 1 - temp_distance/10))

        # Rainfall viability
        if "water_needs" in crop["requirements"]:
            rainfall = climate_data.get("monthly_rainfall", 50)  # mm
            needs = crop["requirements"]["water_needs"]
            
            if needs == "high" and rainfall > 100:
                viability_scores.append(1.0)
            elif needs == "moderate" and 50 <= rainfall <= 100:
                viability_scores.append(1.0)
            elif needs == "low" and rainfall < 50:
                viability_scores.append(1.0)
            else:
                viability_scores.append(0.5)

        return sum(viability_scores) / len(viability_scores) if viability_scores else 0.0

    def _analyze_crop_rotation(
        self,
        compatible_crops: List[Dict[str, Any]],
        farm_history: Dict[str, Any]
    ) -> List[Dict[str, Any]]:
        """Analyze and suggest optimal crop rotation patterns"""
        if not farm_history or "previous_crops" not in farm_history:
            return compatible_crops

        previous_crops = set(farm_history["previous_crops"])
        rotation_scores = []

        for crop in compatible_crops:
            # Check if crop was recently planted
            if crop["name"] in previous_crops:
                rotation_score = 0.3  # Penalize recently planted crops
            else:
                rotation_score = 1.0
                
                # Bonus for complementary nutrients
                if crop.get("requirements", {}).get("companion_plants", []):
                    if any(companion in previous_crops 
                          for companion in crop["requirements"]["companion_plants"]):
                        rotation_score += 0.2

            crop["rotation_score"] = rotation_score
            rotation_scores.append(crop)

        return sorted(
            rotation_scores,
            key=lambda x: x["rotation_score"] * x["compatibility_score"] * x.get("seasonal_score", 1.0),
            reverse=True
        )

    async def _get_ai_recommendations(
        self,
        soil_data: Dict[str, Any],
        climate_data: Dict[str, Any],
        farm_history: Dict[str, Any],
        rotation_suggestions: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """Get AI-powered insights and recommendations"""
        try:
            # Prepare context for AI analysis
            context = {
                "soil_data": soil_data,
                "climate_data": climate_data,
                "farm_history": farm_history,
                "top_crop_suggestions": [crop["name"] for crop in rotation_suggestions[:5]]
            }
            
            # Get AI analysis
            ai_insights = await self.ai_service.analyze_farm_data(context)
            
            return {
                "recommendations": ai_insights.get("recommendations", []),
                "yield_predictions": ai_insights.get("yield_predictions", {}),
                "risk_factors": ai_insights.get("risk_factors", []),
                "success_tips": ai_insights.get("success_tips", [])
            }
        except Exception as e:
            logger.warning(f"Error getting AI recommendations: {str(e)}")
            return {
                "recommendations": [],
                "yield_predictions": {},
                "risk_factors": [],
                "success_tips": []
            }

    def _calculate_success_rates(
        self,
        crops: List[Dict[str, Any]],
        soil_data: Dict[str, Any],
        climate_data: Dict[str, Any]
    ) -> Dict[str, float]:
        """Calculate predicted success rates for recommended crops"""
        success_rates = {}
        
        for crop in crops[:5]:  # Calculate for top 5 recommendations
            # Base success rate from compatibility score
            base_rate = crop["compatibility_score"]
            
            # Adjust for seasonal appropriateness
            seasonal_modifier = crop.get("seasonal_score", 0.5)
            
            # Adjust for rotation benefits
            rotation_modifier = crop.get("rotation_score", 0.5)
            
            # Calculate final success rate
            success_rate = (
                base_rate * 0.4 +          # 40% weight on soil compatibility
                seasonal_modifier * 0.35 +  # 35% weight on seasonal timing
                rotation_modifier * 0.25    # 25% weight on rotation benefits
            ) * 100  # Convert to percentage
            
            success_rates[crop["name"]] = round(success_rate, 1)
            
        return success_rates

    def _generate_rotation_plan(
        self, 
        recommended_crops: List[Dict[str, Any]]
    ) -> List[Dict[str, Any]]:
        """Generate a yearly crop rotation plan"""
        seasons = ["spring", "summer", "autumn", "winter"]
        rotation_plan = []
        
        # Get top crops for each season
        for season in seasons:
            season_crops = [
                crop for crop in recommended_crops
                if crop["requirements"]["growing_season"] == season
            ]
            
            if season_crops:
                rotation_plan.append({
                    "season": season,
                    "primary_crop": season_crops[0]["name"],
                    "alternatives": [crop["name"] for crop in season_crops[1:3]],
                    "companion_plants": season_crops[0]["requirements"].get("companion_plants", [])
                })
            else:
                # Fallback to most compatible crops if no perfect season match
                rotation_plan.append({
                    "season": season,
                    "primary_crop": recommended_crops[0]["name"],
                    "alternatives": [crop["name"] for crop in recommended_crops[1:3]],
                    "companion_plants": recommended_crops[0]["requirements"].get("companion_plants", [])
                })
                
        return rotation_plan

    def _generate_seasonal_forecast(
        self,
        climate_data: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Generate seasonal growing conditions forecast"""
        if not climate_data:
            return {
                "conditions": "moderate",
                "confidence": 0.5,
                "risks": [],
                "opportunities": []
            }
            
        # Analyze climate patterns
        risks = []
        opportunities = []
        
        avg_temp = climate_data.get("average_temperature", 20)
        rainfall = climate_data.get("monthly_rainfall", 50)
        
        # Temperature analysis
        if avg_temp > 30:
            risks.append("High temperature stress")
        elif avg_temp < 10:
            risks.append("Cold temperature stress")
        else:
            opportunities.append("Optimal temperature range")
            
        # Rainfall analysis
        if rainfall < 30:
            risks.append("Drought risk")
        elif rainfall > 150:
            risks.append("Flooding risk")
        else:
            opportunities.append("Adequate rainfall expected")
            
        # Determine overall conditions
        if len(risks) > len(opportunities):
            conditions = "challenging"
            confidence = 0.7
        elif len(risks) == 0:
            conditions = "favorable"
            confidence = 0.9
        else:
            conditions = "moderate"
            confidence = 0.8
            
        return {
            "conditions": conditions,
            "confidence": confidence,
            "risks": risks,
            "opportunities": opportunities
        }