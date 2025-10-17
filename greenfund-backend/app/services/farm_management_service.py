from typing import Dict, Any, List
from datetime import datetime, timedelta
from ..database import database

try:
    import numpy as np
except ImportError:
    np = None  # Fallback to standard library for calculations

class FarmManagementService:
    """Service for managing farm operations and resources"""

    async def get_plot_map(self, farm_id: int) -> Dict[str, Any]:
        """Get detailed plot mapping data"""
        query = """
            SELECT 
                id,
                name,
                area_hectares,
                crop_type,
                planting_date,
                expected_harvest_date,
                status,
                soil_type,
                irrigation_type,
                coordinates
            FROM plots
            WHERE farm_id = :farm_id
        """
        
        plots = await database.fetch_all(
            query=query,
            values={"farm_id": farm_id}
        )

        return {
            "type": "FeatureCollection",
            "features": [
                {
                    "type": "Feature",
                    "geometry": plot["coordinates"],
                    "properties": {
                        "id": plot["id"],
                        "name": plot["name"],
                        "area": plot["area_hectares"],
                        "crop": plot["crop_type"],
                        "status": plot["status"],
                        "soil_type": plot["soil_type"],
                        "irrigation": plot["irrigation_type"],
                        "planting_date": plot["planting_date"].isoformat() if plot["planting_date"] else None,
                        "harvest_date": plot["expected_harvest_date"].isoformat() if plot["expected_harvest_date"] else None
                    }
                }
                for plot in plots
            ]
        }

    async def get_crop_calendar(self, farm_id: int) -> Dict[str, Any]:
        """Get crop calendar and scheduling information"""
        # Get all plots and their crops
        query = """
            SELECT 
                p.id,
                p.name,
                p.crop_type,
                p.planting_date,
                p.expected_harvest_date,
                c.growing_period_days,
                c.optimal_planting_months
            FROM plots p
            JOIN crops c ON p.crop_type = c.name
            WHERE p.farm_id = :farm_id
        """
        
        plots = await database.fetch_all(
            query=query,
            values={"farm_id": farm_id}
        )

        # Get scheduled tasks
        tasks = await self._get_scheduled_tasks(farm_id)

        return {
            "current_crops": [
                {
                    "plot_id": plot["id"],
                    "plot_name": plot["name"],
                    "crop": plot["crop_type"],
                    "planting_date": plot["planting_date"].isoformat() if plot["planting_date"] else None,
                    "harvest_date": plot["expected_harvest_date"].isoformat() if plot["expected_harvest_date"] else None,
                    "days_to_harvest": (plot["expected_harvest_date"] - datetime.now()).days if plot["expected_harvest_date"] else None,
                    "growing_period": plot["growing_period_days"]
                }
                for plot in plots
            ],
            "upcoming_plantings": await self._get_upcoming_plantings(farm_id),
            "scheduled_tasks": tasks,
            "calendar_events": self._generate_calendar_events(plots, tasks)
        }

    async def schedule_task(
        self,
        farm_id: int,
        task_data: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Schedule a new farm task"""
        query = """
            INSERT INTO farm_tasks (
                farm_id,
                plot_id,
                task_type,
                description,
                scheduled_date,
                priority,
                assigned_to,
                equipment_needed,
                estimated_duration_hours,
                status
            ) VALUES (
                :farm_id,
                :plot_id,
                :task_type,
                :description,
                :scheduled_date,
                :priority,
                :assigned_to,
                :equipment_needed,
                :estimated_duration,
                'pending'
            ) RETURNING id
        """
        
        values = {
            "farm_id": farm_id,
            "plot_id": task_data.get("plot_id"),
            "task_type": task_data["task_type"],
            "description": task_data["description"],
            "scheduled_date": task_data["scheduled_date"],
            "priority": task_data.get("priority", "medium"),
            "assigned_to": task_data.get("assigned_to"),
            "equipment_needed": task_data.get("equipment_needed"),
            "estimated_duration": task_data.get("estimated_duration_hours", 1)
        }
        
        task_id = await database.fetch_val(query=query, values=values)
        
        return await self.get_task_details(task_id)

    async def get_task_details(self, task_id: int) -> Dict[str, Any]:
        """Get detailed information about a task"""
        query = """
            SELECT 
                t.*,
                p.name as plot_name,
                p.crop_type,
                u.username as assigned_to_name
            FROM farm_tasks t
            LEFT JOIN plots p ON t.plot_id = p.id
            LEFT JOIN users u ON t.assigned_to = u.id
            WHERE t.id = :task_id
        """
        
        task = await database.fetch_one(
            query=query,
            values={"task_id": task_id}
        )

        if not task:
            return None

        return {
            "id": task["id"],
            "task_type": task["task_type"],
            "description": task["description"],
            "scheduled_date": task["scheduled_date"].isoformat(),
            "priority": task["priority"],
            "status": task["status"],
            "plot": {
                "id": task["plot_id"],
                "name": task["plot_name"],
                "crop_type": task["crop_type"]
            } if task["plot_id"] else None,
            "assigned_to": {
                "id": task["assigned_to"],
                "name": task["assigned_to_name"]
            } if task["assigned_to"] else None,
            "equipment_needed": task["equipment_needed"],
            "estimated_duration_hours": task["estimated_duration_hours"]
        }

    async def track_resources(self, farm_id: int) -> Dict[str, Any]:
        """Track resource allocation and usage"""
        # Get equipment status
        equipment = await self._get_equipment_status(farm_id)
        
        # Get inventory levels
        inventory = await self._get_inventory_levels(farm_id)
        
        # Get resource allocation
        allocation = await self._get_resource_allocation(farm_id)
        
        # Calculate efficiency metrics
        efficiency = self._calculate_resource_efficiency(equipment, inventory, allocation)
        
        return {
            "equipment": equipment,
            "inventory": inventory,
            "allocation": allocation,
            "efficiency_metrics": efficiency
        }

    async def forecast_yields(self, farm_id: int) -> Dict[str, Any]:
        """Generate yield forecasts for current crops"""
        # Get current crops and historical data
        query = """
            SELECT 
                p.id,
                p.name,
                p.crop_type,
                p.area_hectares,
                p.planting_date,
                c.average_yield_per_hectare,
                w.precipitation_mm,
                w.temperature_avg,
                s.health_score as soil_health
            FROM plots p
            JOIN crops c ON p.crop_type = c.name
            LEFT JOIN weather_data w ON p.id = w.plot_id
            LEFT JOIN soil_scans s ON p.id = s.plot_id
            WHERE p.farm_id = :farm_id
            AND p.status = 'active'
        """
        
        plot_data = await database.fetch_all(
            query=query,
            values={"farm_id": farm_id}
        )

        forecasts = []
        for plot in plot_data:
            # Calculate base yield
            base_yield = plot["area_hectares"] * plot["average_yield_per_hectare"]
            
            # Apply weather factor
            weather_factor = self._calculate_weather_impact(
                plot["precipitation_mm"],
                plot["temperature_avg"]
            )
            
            # Apply soil health factor
            soil_factor = max(0.5, min(1.5, plot["soil_health"] / 50))
            
            # Calculate final forecast
            forecast_yield = base_yield * weather_factor * soil_factor
            
            forecasts.append({
                "plot_id": plot["id"],
                "plot_name": plot["name"],
                "crop_type": plot["crop_type"],
                "forecast_yield": forecast_yield,
                "confidence_score": self._calculate_forecast_confidence(plot),
                "factors": {
                    "weather_impact": weather_factor,
                    "soil_health_impact": soil_factor
                }
            })

        return {
            "forecasts": forecasts,
            "total_forecast_yield": sum(f["forecast_yield"] for f in forecasts),
            "average_confidence": np.mean([f["confidence_score"] for f in forecasts])
        }

    async def analyze_costs(self, farm_id: int) -> Dict[str, Any]:
        """Analyze operational costs and financial metrics"""
        # Get cost data
        query = """
            SELECT 
                category,
                amount,
                timestamp
            FROM expenses
            WHERE farm_id = :farm_id
            AND timestamp >= :start_date
        """
        
        start_date = datetime.now() - timedelta(days=365)
        expenses = await database.fetch_all(
            query=query,
            values={
                "farm_id": farm_id,
                "start_date": start_date
            }
        )

        # Calculate metrics
        total_costs = sum(exp["amount"] for exp in expenses)
        costs_by_category = self._aggregate_by_key(expenses, "category", "amount")
        
        # Get revenue data for ROI calculation
        revenues = await self._get_revenue_data(farm_id)
        
        return {
            "total_costs": total_costs,
            "costs_by_category": costs_by_category,
            "monthly_breakdown": self._calculate_monthly_costs(expenses),
            "cost_metrics": {
                "cost_per_hectare": await self._calculate_cost_per_hectare(farm_id, total_costs),
                "cost_per_crop": await self._calculate_cost_per_crop(farm_id, expenses)
            },
            "financial_metrics": {
                "roi": self._calculate_roi(total_costs, revenues),
                "profit_margin": self._calculate_profit_margin(total_costs, revenues),
                "cost_efficiency_score": self._calculate_cost_efficiency(expenses)
            }
        }

    async def _get_scheduled_tasks(self, farm_id: int) -> List[Dict[str, Any]]:
        """Get all scheduled tasks for the farm"""
        query = """
            SELECT 
                id,
                task_type,
                description,
                scheduled_date,
                priority,
                status,
                plot_id,
                assigned_to
            FROM farm_tasks
            WHERE farm_id = :farm_id
            AND scheduled_date >= :start_date
            ORDER BY scheduled_date ASC
        """
        
        start_date = datetime.now() - timedelta(days=7)  # Include recent tasks
        tasks = await database.fetch_all(
            query=query,
            values={
                "farm_id": farm_id,
                "start_date": start_date
            }
        )

        return [
            {
                "id": task["id"],
                "type": task["task_type"],
                "description": task["description"],
                "date": task["scheduled_date"].isoformat(),
                "priority": task["priority"],
                "status": task["status"],
                "plot_id": task["plot_id"],
                "assigned_to": task["assigned_to"]
            }
            for task in tasks
        ]

    async def _get_upcoming_plantings(self, farm_id: int) -> List[Dict[str, Any]]:
        """Get list of upcoming plantings"""
        query = """
            SELECT 
                p.id,
                p.name,
                p.area_hectares,
                r.crop_type,
                r.planned_date
            FROM plots p
            JOIN rotation_plan r ON p.id = r.plot_id
            WHERE p.farm_id = :farm_id
            AND r.planned_date >= :current_date
            ORDER BY r.planned_date ASC
        """
        
        plantings = await database.fetch_all(
            query=query,
            values={
                "farm_id": farm_id,
                "current_date": datetime.now()
            }
        )

        return [
            {
                "plot_id": planting["id"],
                "plot_name": planting["name"],
                "crop": planting["crop_type"],
                "area": planting["area_hectares"],
                "planned_date": planting["planned_date"].isoformat()
            }
            for planting in plantings
        ]

    def _generate_calendar_events(
        self,
        plots: List[Dict],
        tasks: List[Dict]
    ) -> List[Dict[str, Any]]:
        """Generate calendar events from plots and tasks"""
        events = []
        
        # Add planting and harvest events
        for plot in plots:
            if plot["planting_date"]:
                events.append({
                    "type": "planting",
                    "plot_id": plot["id"],
                    "plot_name": plot["name"],
                    "crop": plot["crop_type"],
                    "date": plot["planting_date"].isoformat(),
                    "title": f"Plant {plot['crop_type']} in {plot['name']}"
                })
            
            if plot["expected_harvest_date"]:
                events.append({
                    "type": "harvest",
                    "plot_id": plot["id"],
                    "plot_name": plot["name"],
                    "crop": plot["crop_type"],
                    "date": plot["expected_harvest_date"].isoformat(),
                    "title": f"Harvest {plot['crop_type']} from {plot['name']}"
                })

        # Add task events
        for task in tasks:
            events.append({
                "type": "task",
                "task_id": task["id"],
                "plot_id": task["plot_id"],
                "date": task["date"],
                "title": task["description"],
                "priority": task["priority"]
            })

        return sorted(events, key=lambda x: x["date"])

    async def _get_equipment_status(self, farm_id: int) -> List[Dict[str, Any]]:
        """Get status of farm equipment"""
        query = """
            SELECT 
                id,
                name,
                type,
                status,
                last_maintenance,
                next_maintenance,
                current_location,
                utilization_hours
            FROM equipment
            WHERE farm_id = :farm_id
        """
        
        equipment = await database.fetch_all(
            query=query,
            values={"farm_id": farm_id}
        )

        return [
            {
                "id": eq["id"],
                "name": eq["name"],
                "type": eq["type"],
                "status": eq["status"],
                "maintenance": {
                    "last": eq["last_maintenance"].isoformat() if eq["last_maintenance"] else None,
                    "next": eq["next_maintenance"].isoformat() if eq["next_maintenance"] else None,
                    "days_until_next": (eq["next_maintenance"] - datetime.now()).days if eq["next_maintenance"] else None
                },
                "location": eq["current_location"],
                "utilization": {
                    "hours": eq["utilization_hours"],
                    "percentage": min(100, eq["utilization_hours"] / 200 * 100)  # Assume 200 hours is full utilization
                }
            }
            for eq in equipment
        ]

    async def _get_inventory_levels(self, farm_id: int) -> List[Dict[str, Any]]:
        """Get current inventory levels"""
        query = """
            SELECT 
                item_type,
                name,
                quantity,
                unit,
                minimum_level,
                reorder_point
            FROM inventory
            WHERE farm_id = :farm_id
        """
        
        inventory = await database.fetch_all(
            query=query,
            values={"farm_id": farm_id}
        )

        return [
            {
                "type": item["item_type"],
                "name": item["name"],
                "quantity": item["quantity"],
                "unit": item["unit"],
                "status": "low" if item["quantity"] <= item["minimum_level"] else "adequate",
                "reorder_needed": item["quantity"] <= item["reorder_point"]
            }
            for item in inventory
        ]

    async def _get_resource_allocation(self, farm_id: int) -> Dict[str, Any]:
        """Get current resource allocation across plots"""
        query = """
            SELECT 
                plot_id,
                resource_type,
                allocated_amount,
                unit
            FROM resource_allocation
            WHERE farm_id = :farm_id
        """
        
        allocations = await database.fetch_all(
            query=query,
            values={"farm_id": farm_id}
        )

        result = {}
        for alloc in allocations:
            plot_id = alloc["plot_id"]
            if plot_id not in result:
                result[plot_id] = {}
            
            result[plot_id][alloc["resource_type"]] = {
                "amount": alloc["allocated_amount"],
                "unit": alloc["unit"]
            }

        return result

    def _calculate_resource_efficiency(
        self,
        equipment: List[Dict],
        inventory: List[Dict],
        allocation: Dict
    ) -> Dict[str, float]:
        """Calculate resource efficiency metrics"""
        # Calculate equipment utilization average
        eq_percentages = [eq["utilization"]["percentage"] for eq in equipment]
        if not eq_percentages:
            eq_util = 0
        else:
            eq_util = sum(eq_percentages) / len(eq_percentages)

        # Calculate inventory optimization percentage
        inv_opt = (
            len([item for item in inventory if item["status"] == "adequate"]) /
            len(inventory) * 100
            if inventory else 0
        )

        metrics = {
            "equipment_utilization": eq_util,
            "inventory_optimization": inv_opt
        }
        
        # Calculate overall efficiency
        metrics["overall_efficiency"] = (eq_util + inv_opt) / 2.0
        return metrics

    def _calculate_weather_impact(
        self,
        precipitation: float,
        temperature: float
    ) -> float:
        """Calculate weather impact factor on yield"""
        # Simplified calculation - should be expanded based on crop requirements
        precip_factor = max(0.5, min(1.5, precipitation / 100))
        temp_factor = max(0.5, min(1.5, (temperature - 10) / 15))
        
        return (precip_factor + temp_factor) / 2

    def _calculate_forecast_confidence(self, plot_data: Dict) -> float:
        """Calculate confidence score for yield forecast"""
        # More data points = higher confidence
        confidence = 70  # Base confidence
        
        if plot_data["precipitation_mm"] is not None:
            confidence += 10
        
        if plot_data["temperature_avg"] is not None:
            confidence += 10
        
        if plot_data["soil_health"] is not None:
            confidence += 10
            
        return min(100, confidence)

    def _calculate_monthly_costs(
        self,
        expenses: List[Dict]
    ) -> List[Dict[str, Any]]:
        """Calculate monthly cost breakdown"""
        monthly = {}
        for exp in expenses:
            month = exp["timestamp"].strftime("%Y-%m")
            if month not in monthly:
                monthly[month] = 0
            monthly[month] += exp["amount"]

        return [
            {"month": month, "total": amount}
            for month, amount in sorted(monthly.items())
        ]

    async def _calculate_cost_per_hectare(
        self,
        farm_id: int,
        total_costs: float
    ) -> float:
        """Calculate cost per hectare"""
        query = """
            SELECT SUM(area_hectares) as total_area
            FROM plots
            WHERE farm_id = :farm_id
        """
        
        total_area = await database.fetch_val(
            query=query,
            values={"farm_id": farm_id}
        )

        return total_costs / total_area if total_area else 0

    async def _calculate_cost_per_crop(
        self,
        farm_id: int,
        expenses: List[Dict]
    ) -> Dict[str, float]:
        """Calculate cost per crop type"""
        query = """
            SELECT 
                crop_type,
                COUNT(*) as plot_count,
                SUM(area_hectares) as total_area
            FROM plots
            WHERE farm_id = :farm_id
            GROUP BY crop_type
        """
        
        crops = await database.fetch_all(
            query=query,
            values={"farm_id": farm_id}
        )

        total_area = sum(crop["total_area"] for crop in crops)
        return {
            crop["crop_type"]: total_costs * (crop["total_area"] / total_area)
            for crop in crops
        } if total_area else {}

    async def _get_revenue_data(self, farm_id: int) -> float:
        """Get revenue data for the farm"""
        query = """
            SELECT SUM(amount) as total_revenue
            FROM revenues
            WHERE farm_id = :farm_id
            AND timestamp >= :start_date
        """
        
        start_date = datetime.now() - timedelta(days=365)
        return await database.fetch_val(
            query=query,
            values={
                "farm_id": farm_id,
                "start_date": start_date
            }
        ) or 0

    def _calculate_roi(self, costs: float, revenue: float) -> float:
        """Calculate Return on Investment"""
        return ((revenue - costs) / costs * 100) if costs > 0 else 0

    def _calculate_profit_margin(self, costs: float, revenue: float) -> float:
        """Calculate profit margin percentage"""
        return ((revenue - costs) / revenue * 100) if revenue > 0 else 0

    def _calculate_cost_efficiency(self, expenses: List[Dict]) -> float:
        """Calculate cost efficiency score"""
        # Simplified calculation - should be expanded based on industry benchmarks
        return min(100, max(0, 100 - (len(expenses) / 100)))