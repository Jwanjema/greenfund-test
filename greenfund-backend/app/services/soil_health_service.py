from typing import Dict, Any, List
import numpy as np
from datetime import datetime
from ..models import SoilScan
from ..database import database

class SoilHealthService:
    """Service for analyzing and tracking soil health metrics"""

    @staticmethod
    async def generate_soil_health_map(farm_id: int) -> Dict[str, Any]:
        """Generate interactive soil health map from soil scan data"""
        # Get all soil scans for the farm
        query = """
            SELECT ss.*, sl.latitude, sl.longitude
            FROM soil_scans ss
            JOIN scan_locations sl ON ss.location_id = sl.id
            WHERE ss.farm_id = :farm_id
            ORDER BY ss.scan_date DESC
        """
        soil_scans = await database.fetch_all(
            query=query,
            values={"farm_id": farm_id}
        )

        # Process scans into heatmap data
        heatmap_data = []
        for scan in soil_scans:
            heatmap_data.append({
                "latitude": scan["latitude"],
                "longitude": scan["longitude"],
                "health_score": scan["health_score"],
                "ph_level": scan["ph_level"],
                "nutrient_level": scan["nutrient_level"],
                "scan_date": scan["scan_date"].isoformat()
            })

        return {
            "type": "FeatureCollection",
            "features": [
                {
                    "type": "Feature",
                    "geometry": {
                        "type": "Point",
                        "coordinates": [scan["longitude"], scan["latitude"]]
                    },
                    "properties": {
                        "health_score": scan["health_score"],
                        "ph_level": scan["ph_level"],
                        "nutrient_level": scan["nutrient_level"],
                        "scan_date": scan["scan_date"]
                    }
                }
                for scan in soil_scans
            ]
        }

    @staticmethod
    async def analyze_soil_trends(farm_id: int) -> Dict[str, Any]:
        """Analyze soil health trends over time"""
        # Get historical soil scan data
        query = """
            SELECT health_score, ph_level, nutrient_level, scan_date
            FROM soil_scans
            WHERE farm_id = :farm_id
            ORDER BY scan_date ASC
        """
        scans = await database.fetch_all(
            query=query,
            values={"farm_id": farm_id}
        )

        # Convert to numpy arrays for analysis
        dates = [scan["scan_date"] for scan in scans]
        health_scores = np.array([scan["health_score"] for scan in scans])
        ph_levels = np.array([scan["ph_level"] for scan in scans])
        nutrient_levels = np.array([scan["nutrient_level"] for scan in scans])

        # Calculate trends
        return {
            "overall_trend": {
                "direction": "improving" if np.polyfit(range(len(health_scores)), health_scores, 1)[0] > 0 else "declining",
                "change_rate": float(np.polyfit(range(len(health_scores)), health_scores, 1)[0])
            },
            "metrics_trends": {
                "health_score": {
                    "current": float(health_scores[-1]) if len(health_scores) > 0 else None,
                    "average": float(np.mean(health_scores)),
                    "trend": float(np.polyfit(range(len(health_scores)), health_scores, 1)[0])
                },
                "ph_level": {
                    "current": float(ph_levels[-1]) if len(ph_levels) > 0 else None,
                    "average": float(np.mean(ph_levels)),
                    "trend": float(np.polyfit(range(len(ph_levels)), ph_levels, 1)[0])
                },
                "nutrient_level": {
                    "current": float(nutrient_levels[-1]) if len(nutrient_levels) > 0 else None,
                    "average": float(np.mean(nutrient_levels)),
                    "trend": float(np.polyfit(range(len(nutrient_levels)), nutrient_levels, 1)[0])
                }
            },
            "timeline": [
                {
                    "date": date.isoformat(),
                    "health_score": float(health_scores[i]),
                    "ph_level": float(ph_levels[i]),
                    "nutrient_level": float(nutrient_levels[i])
                }
                for i, date in enumerate(dates)
            ]
        }

    @staticmethod
    async def get_regional_comparison(farm_id: int) -> Dict[str, Any]:
        """Compare farm's soil health with regional averages"""
        # Get farm's location details
        query = """
            SELECT latitude, longitude
            FROM farms
            WHERE id = :farm_id
        """
        farm = await database.fetch_one(
            query=query,
            values={"farm_id": farm_id}
        )

        # Get regional averages (farms within 50km radius)
        query = """
            SELECT AVG(health_score) as avg_health,
                   AVG(ph_level) as avg_ph,
                   AVG(nutrient_level) as avg_nutrients
            FROM soil_scans ss
            JOIN farms f ON ss.farm_id = f.id
            WHERE ST_Distance(
                ST_MakePoint(:longitude, :latitude),
                ST_MakePoint(f.longitude, f.latitude)
            ) <= 50000
            AND f.id != :farm_id
        """
        regional = await database.fetch_one(
            query=query,
            values={
                "latitude": farm["latitude"],
                "longitude": farm["longitude"],
                "farm_id": farm_id
            }
        )

        # Get farm's averages
        query = """
            SELECT AVG(health_score) as farm_health,
                   AVG(ph_level) as farm_ph,
                   AVG(nutrient_level) as farm_nutrients
            FROM soil_scans
            WHERE farm_id = :farm_id
        """
        farm_stats = await database.fetch_one(
            query=query,
            values={"farm_id": farm_id}
        )

        return {
            "farm_averages": {
                "health_score": float(farm_stats["farm_health"]),
                "ph_level": float(farm_stats["farm_ph"]),
                "nutrient_level": float(farm_stats["farm_nutrients"])
            },
            "regional_averages": {
                "health_score": float(regional["avg_health"]),
                "ph_level": float(regional["avg_ph"]),
                "nutrient_level": float(regional["avg_nutrients"])
            },
            "comparisons": {
                "health_score": {
                    "difference": float(farm_stats["farm_health"] - regional["avg_health"]),
                    "percentile": self._calculate_percentile(farm_stats["farm_health"], "health_score")
                },
                "ph_level": {
                    "difference": float(farm_stats["farm_ph"] - regional["avg_ph"]),
                    "percentile": self._calculate_percentile(farm_stats["farm_ph"], "ph_level")
                },
                "nutrient_level": {
                    "difference": float(farm_stats["farm_nutrients"] - regional["avg_nutrients"]),
                    "percentile": self._calculate_percentile(farm_stats["farm_nutrients"], "nutrient_level")
                }
            }
        }

    @staticmethod
    def generate_recommendations(soil_data: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Generate soil health improvement recommendations"""
        recommendations = []
        
        # pH level recommendations
        if soil_data["metrics_trends"]["ph_level"]["current"] < 6.0:
            recommendations.append({
                "type": "ph_correction",
                "priority": "high",
                "issue": "Low soil pH",
                "action": "Apply agricultural lime",
                "details": "Soil is acidic. Add lime to raise pH to optimal range (6.0-7.0)",
                "expected_impact": "Improved nutrient availability and plant growth"
            })
        elif soil_data["metrics_trends"]["ph_level"]["current"] > 7.5:
            recommendations.append({
                "type": "ph_correction",
                "priority": "high",
                "issue": "High soil pH",
                "action": "Apply sulfur or gypsum",
                "details": "Soil is alkaline. Add sulfur to lower pH to optimal range",
                "expected_impact": "Better nutrient uptake and plant health"
            })

        # Nutrient level recommendations
        if soil_data["metrics_trends"]["nutrient_level"]["current"] < 50:
            recommendations.append({
                "type": "nutrient_enhancement",
                "priority": "high",
                "issue": "Low nutrient levels",
                "action": "Apply organic fertilizer",
                "details": "Add compost or organic fertilizer to improve soil fertility",
                "expected_impact": "Increased nutrient availability and soil health"
            })

        # Health score recommendations
        if soil_data["metrics_trends"]["health_score"]["trend"] < 0:
            recommendations.append({
                "type": "soil_health",
                "priority": "medium",
                "issue": "Declining soil health",
                "action": "Implement crop rotation",
                "details": "Rotate crops to improve soil structure and nutrient balance",
                "expected_impact": "Improved soil health and sustainable farming"
            })

        return recommendations

    @staticmethod
    def _calculate_percentile(value: float, metric_type: str) -> float:
        """Calculate the percentile rank of a soil metric"""
        # Simplified percentile calculation based on typical ranges
        if metric_type == "health_score":
            return min(100, max(0, value))
        elif metric_type == "ph_level":
            # Assuming optimal pH is 6.5, calculate distance from optimal
            return 100 - min(100, abs(value - 6.5) * 20)
        elif metric_type == "nutrient_level":
            return min(100, value)
        return 50  # Default middle percentile