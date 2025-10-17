from typing import Dict, Any, List
import logging
from datetime import datetime, timedelta
import aiohttp
import json
from fastapi import HTTPException, status

logger = logging.getLogger(__name__)

class WeatherService:
    """
    Advanced weather intelligence system that provides comprehensive
    weather data analysis and forecasting for agricultural purposes.
    """

    def __init__(self, api_key: str, base_url: str):
        self.api_key = api_key
        self.base_url = base_url
        self.cache = {}
        self.cache_duration = timedelta(minutes=30)

    async def get_weather_data(self, latitude: float, longitude: float) -> Dict[str, Any]:
        """
        Get comprehensive weather data including current conditions,
        forecasts, and agricultural metrics
        """
        cache_key = f"{latitude},{longitude}"
        
        # Check cache first
        if cache_key in self.cache:
            cached_data, timestamp = self.cache[cache_key]
            if datetime.now() - timestamp < self.cache_duration:
                return cached_data

        try:
            async with aiohttp.ClientSession() as session:
                # Get current conditions
                current = await self._get_current_conditions(session, latitude, longitude)
                
                # Get forecast
                forecast = await self._get_forecast(session, latitude, longitude)
                
                # Get historical data
                historical = await self._get_historical_data(session, latitude, longitude)
                
                # Get agricultural metrics
                agro_metrics = await self._get_agricultural_metrics(session, latitude, longitude)
                
                # Combine all data
                weather_data = {
                    "current_conditions": current,
                    "forecast": forecast,
                    "historical_patterns": historical,
                    "agricultural_metrics": agro_metrics,
                    "alerts": self._generate_weather_alerts(current, forecast),
                    "growing_conditions": self._analyze_growing_conditions(current, forecast, agro_metrics),
                    "timestamp": datetime.utcnow().isoformat()
                }

                # Cache the results
                self.cache[cache_key] = (weather_data, datetime.now())
                
                return weather_data

        except Exception as e:
            logger.error(f"Error fetching weather data: {str(e)}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Error fetching weather data"
            )

    async def _get_current_conditions(
        self,
        session: aiohttp.ClientSession,
        lat: float,
        lon: float
    ) -> Dict[str, Any]:
        """Fetch current weather conditions"""
        try:
            async with session.get(
                f"{self.base_url}/current",
                params={
                    "lat": lat,
                    "lon": lon,
                    "key": self.api_key
                }
            ) as response:
                data = await response.json()
                
                return {
                    "temperature": data["temp"],
                    "humidity": data["rh"],
                    "wind_speed": data["wind_spd"],
                    "wind_direction": data["wind_dir"],
                    "precipitation": data["precip"],
                    "cloud_coverage": data["clouds"],
                    "uv_index": data["uv"],
                    "soil_temperature": data.get("soil_temp", None),
                    "soil_moisture": data.get("soil_moisture", None)
                }
        except Exception as e:
            logger.error(f"Error fetching current conditions: {str(e)}")
            return self._get_fallback_current_conditions()

    async def _get_forecast(
        self,
        session: aiohttp.ClientSession,
        lat: float,
        lon: float
    ) -> Dict[str, Any]:
        """Fetch 7-day weather forecast"""
        try:
            async with session.get(
                f"{self.base_url}/forecast/daily",
                params={
                    "lat": lat,
                    "lon": lon,
                    "key": self.api_key,
                    "days": 7
                }
            ) as response:
                data = await response.json()
                
                return {
                    "daily_forecast": [
                        {
                            "date": day["datetime"],
                            "temp_high": day["max_temp"],
                            "temp_low": day["min_temp"],
                            "precipitation_chance": day["pop"],
                            "precipitation_amount": day["precip"],
                            "humidity": day["rh"],
                            "wind_speed": day["wind_spd"],
                            "uv_index": day["uv"],
                            "weather_description": day["weather"]["description"]
                        }
                        for day in data["data"]
                    ],
                    "summary": self._generate_forecast_summary(data["data"])
                }
        except Exception as e:
            logger.error(f"Error fetching forecast: {str(e)}")
            return self._get_fallback_forecast()

    async def _get_historical_data(
        self,
        session: aiohttp.ClientSession,
        lat: float,
        lon: float
    ) -> Dict[str, Any]:
        """Fetch and analyze historical weather patterns"""
        try:
            # Get last year's data for the same period
            start_date = (datetime.now() - timedelta(days=365)).strftime("%Y-%m-%d")
            end_date = (datetime.now() - timedelta(days=335)).strftime("%Y-%m-%d")
            
            async with session.get(
                f"{self.base_url}/history/daily",
                params={
                    "lat": lat,
                    "lon": lon,
                    "key": self.api_key,
                    "start_date": start_date,
                    "end_date": end_date
                }
            ) as response:
                data = await response.json()
                
                return {
                    "temperature_trends": self._analyze_temperature_trends(data["data"]),
                    "precipitation_patterns": self._analyze_precipitation_patterns(data["data"]),
                    "extreme_events": self._identify_extreme_events(data["data"]),
                    "growing_season_analysis": self._analyze_growing_season(data["data"])
                }
        except Exception as e:
            logger.error(f"Error fetching historical data: {str(e)}")
            return self._get_fallback_historical_data()

    async def _get_agricultural_metrics(
        self,
        session: aiohttp.ClientSession,
        lat: float,
        lon: float
    ) -> Dict[str, Any]:
        """Fetch agriculture-specific weather metrics"""
        try:
            async with session.get(
                f"{self.base_url}/agro",
                params={
                    "lat": lat,
                    "lon": lon,
                    "key": self.api_key
                }
            ) as response:
                data = await response.json()
                
                return {
                    "growing_degree_days": data.get("gdd", 0),
                    "frost_risk": data.get("frost_risk", "low"),
                    "drought_index": data.get("drought_index", 0),
                    "soil_moisture": data.get("soil_moisture", 0),
                    "evapotranspiration": data.get("et", 0)
                }
        except Exception as e:
            logger.error(f"Error fetching agricultural metrics: {str(e)}")
            return self._get_fallback_agricultural_metrics()

    def _generate_weather_alerts(
        self,
        current: Dict[str, Any],
        forecast: Dict[str, Any]
    ) -> List[Dict[str, Any]]:
        """Generate relevant weather alerts for agricultural purposes"""
        alerts = []
        
        # Check for extreme temperatures
        if current["temperature"] > 35:
            alerts.append({
                "type": "high_temperature",
                "severity": "warning",
                "message": "Extreme heat conditions may affect crops",
                "recommendations": [
                    "Increase irrigation frequency",
                    "Apply mulch to retain moisture",
                    "Monitor plants for heat stress"
                ]
            })
        elif current["temperature"] < 0:
            alerts.append({
                "type": "frost",
                "severity": "warning",
                "message": "Frost conditions detected",
                "recommendations": [
                    "Protect sensitive crops",
                    "Use frost protection methods",
                    "Monitor plant health"
                ]
            })
            
        # Check for precipitation extremes
        if current["precipitation"] > 50:
            alerts.append({
                "type": "heavy_rain",
                "severity": "warning",
                "message": "Heavy rainfall may cause flooding",
                "recommendations": [
                    "Check drainage systems",
                    "Monitor soil erosion",
                    "Prepare for potential flooding"
                ]
            })
        
        # Check forecast for upcoming conditions
        for day in forecast["daily_forecast"]:
            if day["precipitation_chance"] > 80:
                alerts.append({
                    "type": "rain_forecast",
                    "severity": "info",
                    "message": f"High chance of rain on {day['date']}",
                    "recommendations": [
                        "Plan field operations accordingly",
                        "Prepare rain protection if needed",
                        "Check drainage systems"
                    ]
                })

        return alerts

    def _analyze_growing_conditions(
        self,
        current: Dict[str, Any],
        forecast: Dict[str, Any],
        agro_metrics: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Analyze current and forecasted growing conditions"""
        # Calculate overall growing condition score (0-100)
        temperature_score = self._calculate_temperature_score(
            current["temperature"],
            forecast["daily_forecast"]
        )
        
        moisture_score = self._calculate_moisture_score(
            current["humidity"],
            current["precipitation"],
            agro_metrics["soil_moisture"]
        )
        
        conditions_score = (temperature_score + moisture_score) / 2

        return {
            "overall_score": conditions_score,
            "temperature_assessment": {
                "score": temperature_score,
                "status": "optimal" if temperature_score > 80 else "suboptimal",
                "recommendations": self._get_temperature_recommendations(temperature_score)
            },
            "moisture_assessment": {
                "score": moisture_score,
                "status": "optimal" if moisture_score > 80 else "suboptimal",
                "recommendations": self._get_moisture_recommendations(moisture_score)
            },
            "growing_degree_days": agro_metrics["growing_degree_days"],
            "frost_risk": agro_metrics["frost_risk"],
            "drought_risk": "high" if agro_metrics["drought_index"] > 0.6 else "low"
        }

    def _calculate_temperature_score(
        self,
        current_temp: float,
        forecast: List[Dict[str, Any]]
    ) -> float:
        """Calculate temperature suitability score"""
        # Optimal temperature range for most crops
        optimal_range = (15, 30)
        
        # Current temperature score
        current_score = 100 - min(100, abs(current_temp - sum(optimal_range)/2) * 5)
        
        # Forecast temperature score
        forecast_scores = []
        for day in forecast:
            avg_temp = (day["temp_high"] + day["temp_low"]) / 2
            score = 100 - min(100, abs(avg_temp - sum(optimal_range)/2) * 5)
            forecast_scores.append(score)
            
        # Weighted average (current conditions count more)
        final_score = (current_score * 0.4 + sum(forecast_scores) / len(forecast_scores) * 0.6)
        
        return max(0, min(100, final_score))

    def _calculate_moisture_score(
        self,
        humidity: float,
        precipitation: float,
        soil_moisture: float
    ) -> float:
        """Calculate moisture suitability score"""
        # Optimal ranges
        optimal_humidity = (40, 70)
        optimal_soil_moisture = (0.2, 0.4)
        
        # Calculate individual scores
        humidity_score = 100 - min(100, 
            abs(humidity - sum(optimal_humidity)/2) / (optimal_humidity[1] - optimal_humidity[0]) * 100
        )
        
        soil_score = 100 - min(100,
            abs(soil_moisture - sum(optimal_soil_moisture)/2) / 
            (optimal_soil_moisture[1] - optimal_soil_moisture[0]) * 100
        )
        
        # Precipitation bonus/penalty
        precip_modifier = 0
        if precipitation > 0:
            precip_modifier = min(20, precipitation * 2)  # Bonus for some rain
        elif precipitation > 50:
            precip_modifier = -min(20, (precipitation - 50) * 2)  # Penalty for too much rain
            
        # Weighted combination
        final_score = (
            humidity_score * 0.3 +
            soil_score * 0.5 +
            precip_modifier
        )
        
        return max(0, min(100, final_score))

    def _get_temperature_recommendations(self, score: float) -> List[str]:
        """Generate temperature-based recommendations"""
        if score < 40:
            return [
                "Consider using temperature protection methods",
                "Monitor crops for temperature stress",
                "Adjust irrigation based on temperature"
            ]
        elif score < 70:
            return [
                "Monitor temperature trends",
                "Prepare for temperature fluctuations",
                "Review crop temperature tolerances"
            ]
        else:
            return [
                "Maintain current temperature management",
                "Document successful practices",
                "Plan for seasonal changes"
            ]

    def _get_moisture_recommendations(self, score: float) -> List[str]:
        """Generate moisture-based recommendations"""
        if score < 40:
            return [
                "Adjust irrigation schedule",
                "Consider moisture retention methods",
                "Monitor soil moisture levels closely"
            ]
        elif score < 70:
            return [
                "Fine-tune irrigation practices",
                "Monitor moisture trends",
                "Plan for moisture needs"
            ]
        else:
            return [
                "Maintain current moisture management",
                "Document successful practices",
                "Monitor for changes in moisture needs"
            ]

    def _generate_forecast_summary(self, forecast_data: List[Dict[str, Any]]) -> str:
        """Generate a human-readable forecast summary"""
        conditions = []
        for day in forecast_data[:3]:  # Focus on next 3 days
            conditions.append(day["weather"]["description"].lower())
            
        common_condition = max(set(conditions), key=conditions.count)
        
        temp_trend = "stable"
        if len(forecast_data) >= 3:
            temps = [day["max_temp"] for day in forecast_data[:3]]
            if temps[-1] - temps[0] > 3:
                temp_trend = "warming"
            elif temps[0] - temps[-1] > 3:
                temp_trend = "cooling"

        return f"Expect mainly {common_condition} conditions with {temp_trend} temperatures."

    def _get_fallback_current_conditions(self) -> Dict[str, Any]:
        """Provide fallback current conditions when API fails"""
        return {
            "temperature": 20,
            "humidity": 60,
            "wind_speed": 5,
            "wind_direction": 180,
            "precipitation": 0,
            "cloud_coverage": 30,
            "uv_index": 5,
            "soil_temperature": 18,
            "soil_moisture": 0.3
        }

    def _get_fallback_forecast(self) -> Dict[str, Any]:
        """Provide fallback forecast when API fails"""
        return {
            "daily_forecast": [
                {
                    "date": (datetime.now() + timedelta(days=i)).strftime("%Y-%m-%d"),
                    "temp_high": 25,
                    "temp_low": 15,
                    "precipitation_chance": 20,
                    "precipitation_amount": 0,
                    "humidity": 60,
                    "wind_speed": 5,
                    "uv_index": 5,
                    "weather_description": "Partly cloudy"
                }
                for i in range(7)
            ],
            "summary": "Forecast temporarily unavailable"
        }

    def _get_fallback_historical_data(self) -> Dict[str, Any]:
        """Provide fallback historical data when API fails"""
        return {
            "temperature_trends": {
                "average_high": 25,
                "average_low": 15,
                "trend": "stable"
            },
            "precipitation_patterns": {
                "monthly_average": 50,
                "trend": "typical"
            },
            "extreme_events": [],
            "growing_season_analysis": {
                "length": 180,
                "start_date": "2025-03-15",
                "end_date": "2025-09-15"
            }
        }

    def _get_fallback_agricultural_metrics(self) -> Dict[str, Any]:
        """Provide fallback agricultural metrics when API fails"""
        return {
            "growing_degree_days": 1000,
            "frost_risk": "low",
            "drought_index": 0.3,
            "soil_moisture": 0.3,
            "evapotranspiration": 5
        }