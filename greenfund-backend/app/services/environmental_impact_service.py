from typing import Dict, Any, List
try:
    import numpy as np
except Exception:
    np = None
from datetime import datetime, timedelta
from ..database import database

class EnvironmentalImpactService:
    """Service for calculating and tracking environmental impact metrics"""

    async def calculate_carbon_footprint(self, farm_id: int) -> Dict[str, Any]:
        """Calculate farm's carbon footprint"""
        # Get farm activities and resource usage
        query = """
            SELECT 
                a.activity_type,
                a.equipment_used,
                a.duration_hours,
                a.fuel_used_liters,
                a.created_at
            FROM activities a
            WHERE a.farm_id = :farm_id
            AND a.created_at >= :start_date
        """
        
        start_date = datetime.now() - timedelta(days=365)
        activities = await database.fetch_all(
            query=query,
            values={
                "farm_id": farm_id,
                "start_date": start_date
            }
        )

        # Calculate emissions from various sources
        emissions = {
            "equipment_emissions": self._calculate_equipment_emissions(activities),
            "fertilizer_emissions": await self._calculate_fertilizer_emissions(farm_id),
            "soil_emissions": await self._calculate_soil_emissions(farm_id),
            "total_emissions": 0  # Will be summed up
        }
        
        emissions["total_emissions"] = sum(
            emissions[key] for key in emissions if key != "total_emissions"
        )

        return emissions

    async def calculate_sustainability_score(self, farm_id: int) -> Dict[str, Any]:
        """Calculate farm's sustainability score"""
        # Get farm practices and metrics
        practices = await self._get_farm_practices(farm_id)
        water_usage = await self._calculate_water_usage(farm_id)
        soil_health = await self._get_soil_health_metrics(farm_id)
        biodiversity = await self._calculate_biodiversity_score(farm_id)

        # Calculate individual scores
        scores = {
            "practices_score": self._score_farming_practices(practices),
            "water_efficiency": self._score_water_efficiency(water_usage),
            "soil_health": self._score_soil_health(soil_health),
            "biodiversity": biodiversity,
            "carbon_footprint": await self._score_carbon_footprint(farm_id)
        }

        # Calculate overall sustainability score (0-100)
        weights = {
            "practices_score": 0.25,
            "water_efficiency": 0.20,
            "soil_health": 0.25,
            "biodiversity": 0.15,
            "carbon_footprint": 0.15
        }

        overall_score = sum(
            scores[metric] * weights[metric]
            for metric in scores
        )

        return {
            "overall_score": overall_score,
            "component_scores": scores,
            "details": {
                "practices": practices,
                "water_usage": water_usage,
                "soil_health": soil_health,
                "biodiversity_metrics": await self._get_biodiversity_metrics(farm_id)
            }
        }

    async def track_resource_usage(self, farm_id: int) -> Dict[str, Any]:
        """Track and analyze resource usage"""
        # Get resource usage data
        water_usage = await self._calculate_water_usage(farm_id)
        energy_usage = await self._calculate_energy_usage(farm_id)
        materials_usage = await self._calculate_materials_usage(farm_id)

        # Calculate efficiency metrics
        efficiency_metrics = {
            "water_efficiency": self._calculate_water_efficiency(water_usage),
            "energy_efficiency": self._calculate_energy_efficiency(energy_usage),
            "material_efficiency": self._calculate_material_efficiency(materials_usage)
        }

        return {
            "current_usage": {
                "water": water_usage,
                "energy": energy_usage,
                "materials": materials_usage
            },
            "efficiency_metrics": efficiency_metrics,
            "trends": await self._calculate_resource_trends(farm_id),
            "recommendations": self._generate_efficiency_recommendations(efficiency_metrics)
        }

    async def generate_environmental_report(self, farm_id: int) -> Dict[str, Any]:
        """Generate comprehensive environmental impact report"""
        carbon_footprint = await self.calculate_carbon_footprint(farm_id)
        sustainability = await self.calculate_sustainability_score(farm_id)
        resources = await self.track_resource_usage(farm_id)
        
        # Calculate environmental benefits
        benefits = await self._calculate_environmental_benefits(farm_id)
        
        return {
            "carbon_footprint": carbon_footprint,
            "sustainability": sustainability,
            "resource_usage": resources,
            "environmental_benefits": benefits,
            "recommendations": await self._generate_environmental_recommendations(farm_id),
            "certifications": await self._check_certification_eligibility(farm_id)
        }

    def _calculate_equipment_emissions(self, activities: List[Dict]) -> float:
        """Calculate CO2 emissions from equipment use"""
        # Emission factors (kg CO2 per liter of fuel)
        emission_factors = {
            "diesel": 2.68,
            "gasoline": 2.31,
            "biodiesel": 1.85
        }

        total_emissions = 0
        for activity in activities:
            if activity["fuel_used_liters"]:
                # Assume diesel by default
                emission_factor = emission_factors.get(
                    activity.get("fuel_type", "diesel"),
                    emission_factors["diesel"]
                )
                total_emissions += activity["fuel_used_liters"] * emission_factor

        return total_emissions

    async def _calculate_fertilizer_emissions(self, farm_id: int) -> float:
        """Calculate emissions from fertilizer use"""
        query = """
            SELECT 
                fertilizer_type,
                amount_kg
            FROM fertilizer_applications
            WHERE farm_id = :farm_id
            AND applied_date >= :start_date
        """
        
        start_date = datetime.now() - timedelta(days=365)
        applications = await database.fetch_all(
            query=query,
            values={
                "farm_id": farm_id,
                "start_date": start_date
            }
        )

        # Emission factors (kg CO2e per kg fertilizer)
        emission_factors = {
            "urea": 1.54,
            "ammonium_nitrate": 3.81,
            "organic": 0.2
        }

        total_emissions = 0
        for app in applications:
            emission_factor = emission_factors.get(
                app["fertilizer_type"],
                emission_factors["urea"]  # Default to urea if type unknown
            )
            total_emissions += app["amount_kg"] * emission_factor

        return total_emissions

    async def _calculate_soil_emissions(self, farm_id: int) -> float:
        """Calculate emissions from soil management"""
        # Get soil characteristics and management practices
        query = """
            SELECT 
                soil_type,
                organic_matter_content,
                tillage_practice
            FROM soil_management
            WHERE farm_id = :farm_id
        """
        
        soil_data = await database.fetch_one(
            query=query,
            values={"farm_id": farm_id}
        )

        if not soil_data:
            return 0

        # Base emission factor (kg CO2e per hectare per year)
        base_emission = 1000

        # Adjust based on soil type
        soil_type_factors = {
            "clay": 1.2,
            "loam": 1.0,
            "sandy": 0.8
        }
        soil_factor = soil_type_factors.get(soil_data["soil_type"], 1.0)

        # Adjust based on organic matter content
        organic_matter_factor = max(0.5, min(1.5, soil_data["organic_matter_content"] / 5))

        # Adjust based on tillage practice
        tillage_factors = {
            "conventional": 1.2,
            "reduced": 1.0,
            "no_till": 0.7
        }
        tillage_factor = tillage_factors.get(soil_data["tillage_practice"], 1.0)

        # Calculate final emissions
        return base_emission * soil_factor * organic_matter_factor * tillage_factor

    async def _get_farm_practices(self, farm_id: int) -> Dict[str, Any]:
        """Get sustainable farming practices data"""
        query = """
            SELECT 
                practice_type,
                implementation_date,
                status
            FROM sustainable_practices
            WHERE farm_id = :farm_id
        """
        
        practices = await database.fetch_all(
            query=query,
            values={"farm_id": farm_id}
        )

        return {
            "implemented_practices": [
                practice["practice_type"] 
                for practice in practices 
                if practice["status"] == "active"
            ],
            "implementation_dates": {
                practice["practice_type"]: practice["implementation_date"]
                for practice in practices
            },
            "total_practices": len(practices)
        }

    def _score_farming_practices(self, practices: Dict[str, Any]) -> float:
        """Score farming practices for sustainability"""
        # Practice weights
        weights = {
            "crop_rotation": 10,
            "cover_cropping": 8,
            "organic_farming": 15,
            "integrated_pest_management": 12,
            "no_till_farming": 10,
            "precision_agriculture": 10,
            "agroforestry": 15,
            "water_conservation": 10,
            "soil_management": 10
        }

        total_possible = sum(weights.values())
        score = sum(
            weights.get(practice, 5)
            for practice in practices["implemented_practices"]
        )

        return (score / total_possible) * 100

    async def _calculate_water_usage(self, farm_id: int) -> Dict[str, Any]:
        """Calculate water usage metrics"""
        query = """
            SELECT 
                water_source,
                amount_liters,
                purpose,
                timestamp
            FROM water_usage
            WHERE farm_id = :farm_id
            AND timestamp >= :start_date
        """
        
        start_date = datetime.now() - timedelta(days=365)
        usage_data = await database.fetch_all(
            query=query,
            values={
                "farm_id": farm_id,
                "start_date": start_date
            }
        )

        return {
            "total_usage": sum(record["amount_liters"] for record in usage_data),
            "by_source": self._aggregate_by_key(usage_data, "water_source", "amount_liters"),
            "by_purpose": self._aggregate_by_key(usage_data, "purpose", "amount_liters"),
            "efficiency_score": self._calculate_water_efficiency(usage_data)
        }

    def _calculate_water_efficiency(self, water_data: List[Dict]) -> float:
        """Calculate water usage efficiency score"""
        if not water_data:
            return 0

        # Calculate based on industry standards and best practices
        total_usage = sum(record["amount_liters"] for record in water_data)
        recycled_water = sum(
            record["amount_liters"]
            for record in water_data
            if record["water_source"] == "recycled"
        )

        efficiency_score = (recycled_water / total_usage) * 100 if total_usage > 0 else 0
        return min(100, efficiency_score)

    async def _calculate_environmental_benefits(self, farm_id: int) -> Dict[str, Any]:
        """Calculate positive environmental impacts"""
        carbon_sequestration = await self._calculate_carbon_sequestration(farm_id)
        biodiversity_impact = await self._calculate_biodiversity_impact(farm_id)
        water_conservation = await self._calculate_water_conservation(farm_id)

        # Compute total benefit score; if numpy is unavailable, use a simple average
        scores = [carbon_sequestration.get("score", 0), biodiversity_impact.get("score", 0), water_conservation.get("score", 0)]
        if np:
            total_benefit_score = float(np.mean(scores))
        else:
            total_benefit_score = float(sum(scores) / len(scores) if scores else 0.0)

        return {
            "carbon_sequestration": carbon_sequestration,
            "biodiversity_impact": biodiversity_impact,
            "water_conservation": water_conservation,
            "total_benefit_score": total_benefit_score
        }

    async def _calculate_carbon_sequestration(self, farm_id: int) -> Dict[str, Any]:
        """Calculate carbon sequestration from farming practices"""
        # Get relevant farm data
        query = """
            SELECT 
                area_hectares,
                crop_type,
                soil_type,
                organic_matter_content
            FROM farms
            WHERE id = :farm_id
        """
        
        farm_data = await database.fetch_one(
            query=query,
            values={"farm_id": farm_id}
        )

        if not farm_data:
            return {"amount": 0, "score": 0}

        # Base sequestration rate (tonnes CO2 per hectare per year)
        base_rate = 2.0

        # Adjust based on soil type
        soil_factors = {
            "clay": 1.2,
            "loam": 1.0,
            "sandy": 0.8
        }
        soil_factor = soil_factors.get(farm_data["soil_type"], 1.0)

        # Adjust based on organic matter
        organic_factor = max(0.5, min(1.5, farm_data["organic_matter_content"] / 5))

        # Calculate total sequestration
        sequestration = (
            base_rate *
            farm_data["area_hectares"] *
            soil_factor *
            organic_factor
        )

        return {
            "amount": sequestration,
            "score": min(100, sequestration / farm_data["area_hectares"] * 20)
        }

    async def _calculate_biodiversity_impact(self, farm_id: int) -> Dict[str, Any]:
        """Calculate impact on biodiversity"""
        # Get biodiversity indicators
        query = """
            SELECT 
                species_count,
                habitat_area,
                corridor_connectivity,
                native_species_ratio
            FROM biodiversity_metrics
            WHERE farm_id = :farm_id
        """
        
        metrics = await database.fetch_one(
            query=query,
            values={"farm_id": farm_id}
        )

        if not metrics:
            return {"score": 0, "metrics": {}}

        # Calculate impact score
        score = (
            (metrics["species_count"] / 100 * 25) +
            (metrics["habitat_area"] / 100 * 25) +
            (metrics["corridor_connectivity"] / 100 * 25) +
            (metrics["native_species_ratio"] * 25)
        )

        return {
            "score": min(100, score),
            "metrics": dict(metrics)
        }

    async def _calculate_water_conservation(self, farm_id: int) -> Dict[str, Any]:
        """Calculate water conservation impact"""
        water_usage = await self._calculate_water_usage(farm_id)
        
        # Calculate conservation score
        efficiency_score = water_usage["efficiency_score"]
        recycling_ratio = (
            water_usage["by_source"].get("recycled", 0) /
            water_usage["total_usage"]
            if water_usage["total_usage"] > 0 else 0
        )

        conservation_score = (efficiency_score * 0.7 + recycling_ratio * 100 * 0.3)

        return {
            "score": min(100, conservation_score),
            "metrics": {
                "efficiency_score": efficiency_score,
                "recycling_ratio": recycling_ratio,
                "water_saved": water_usage["total_usage"] * recycling_ratio
            }
        }

    def _aggregate_by_key(
        self,
        data: List[Dict],
        key: str,
        value_key: str
    ) -> Dict[str, float]:
        """Aggregate numeric values by a key"""
        result = {}
        for record in data:
            k = record[key]
            result[k] = result.get(k, 0) + record[value_key]
        return result