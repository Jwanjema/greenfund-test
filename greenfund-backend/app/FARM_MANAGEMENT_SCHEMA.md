# Farm Management System Schema

## Overview

The farm management system enables comprehensive farm operations tracking and analysis.

### Key Features

- Plot mapping and management
- Crop calendar and task scheduling
- Resource and equipment tracking
- Yield forecasting
- Cost analysis

## Data Models

### Farm

- id: Integer (PK)
- name: String
- location: Point
- total_area: Float
- date_created: DateTime
- owner_id: Integer (FK to Users)

### Plot

- id: Integer (PK)
- farm_id: Integer (FK to Farms)
- name: String
- area_hectares: Float
- crop_type: String
- planting_date: Date
- expected_harvest_date: Date
- status: String (active/fallow/planned)
- soil_type: String
- irrigation_type: String
- coordinates: Geometry

### FarmTask

- id: Integer (PK)
- farm_id: Integer (FK to Farms)
- plot_id: Integer (FK to Plots)
- task_type: String
- description: Text
- scheduled_date: DateTime
- priority: String
- status: String
- assigned_to: Integer (FK to Users)
- equipment_needed: JSONB
- estimated_duration_hours: Float

### Equipment

- id: Integer (PK)
- farm_id: Integer (FK to Farms)
- name: String
- type: String
- status: String
- last_maintenance: Date
- next_maintenance: Date
- current_location: Point
- utilization_hours: Float

### Resource

- id: Integer (PK)
- farm_id: Integer (FK to Farms)
- name: String
- type: String
- quantity: Float
- unit: String
- cost_per_unit: Float
- reorder_point: Float
- minimum_level: Float

### CropCalendar

- id: Integer (PK)
- farm_id: Integer (FK to Farms)
- plot_id: Integer (FK to Plots)
- crop_type: String
- planned_date: Date
- status: String

### ResourceAllocation

- id: Integer (PK)
- farm_id: Integer (FK to Farms)
- plot_id: Integer (FK to Plots)
- resource_type: String
- allocated_amount: Float
- unit: String

## API Endpoints

### Plot Management

- GET /farm-management/plots/{farm_id}
- POST /farm-management/plots
- PUT /farm-management/plots/{plot_id}

### Calendar & Tasks

- GET /farm-management/calendar/{farm_id}
- POST /farm-management/calendar/tasks
- POST /farm-management/tasks/complete/{task_id}

### Resources

- GET /farm-management/resources/{farm_id}
- POST /farm-management/resources
- PUT /farm-management/resources/{resource_id}
- GET /farm-management/inventory/{farm_id}
- POST /farm-management/inventory/reorder/{resource_id}

### Analysis

- GET /farm-management/forecast/{farm_id}
- GET /farm-management/costs/{farm_id}
- GET /farm-management/efficiency/{farm_id}

### Maintenance

- GET /farm-management/maintenance-schedule/{farm_id}
- POST /farm-management/maintenance/schedule/{equipment_id}

## Response Models

### PlotResponse

```json
{
  "id": "integer",
  "name": "string",
  "area": "float",
  "crop": "string",
  "status": "string",
  "planting_date": "date",
  "harvest_date": "date",
  "soil_type": "string",
  "irrigation_type": "string",
  "coordinates": "geometry"
}
```

### CalendarResponse

```json
{
  "current_crops": [
    {
      "plot_id": "integer",
      "plot_name": "string",
      "crop": "string",
      "days_to_harvest": "integer",
      "growing_period": "integer"
    }
  ],
  "upcoming_plantings": [
    {
      "plot_name": "string",
      "crop": "string",
      "planned_date": "date"
    }
  ],
  "scheduled_tasks": [
    {
      "id": "integer",
      "type": "string",
      "description": "string",
      "date": "datetime",
      "priority": "string",
      "status": "string"
    }
  ]
}
```

### ResourceResponse

```json
{
  "equipment": [
    {
      "id": "integer",
      "name": "string",
      "type": "string",
      "status": "string",
      "location": "string",
      "utilization": {
        "hours": "float",
        "percentage": "float"
      },
      "maintenance": {
        "last_date": "date",
        "next_date": "date",
        "days_until_next": "integer"
      }
    }
  ],
  "inventory": [
    {
      "type": "string",
      "name": "string",
      "quantity": "float",
      "unit": "string",
      "status": "string",
      "reorder_needed": "boolean"
    }
  ],
  "efficiency_metrics": {
    "overall_efficiency": "float",
    "equipment_utilization": "float",
    "inventory_optimization": "float"
  }
}
```

### ForecastResponse

```json
{
  "forecasts": [
    {
      "plot_name": "string",
      "crop_type": "string",
      "forecast_yield": "float",
      "confidence_score": "float",
      "factors": {
        "weather_impact": "float",
        "soil_health_impact": "float"
      }
    }
  ],
  "total_forecast_yield": "float",
  "average_confidence": "float"
}
```

## Database Setup

1. Create PostgreSQL database with PostGIS extension
2. Run migrations to create schema
3. Add indexes on frequently queried fields
4. Set up foreign key constraints

## Implementation Notes

### Plot Management

- Use PostGIS for spatial data
- Validate coordinates format
- Check plot overlap
- Track historical crops

### Task Scheduling

- Support recurring tasks
- Send notifications
- Track completion status
- Prioritize by urgency

### Resource Tracking

- Monitor usage rates
- Generate reorder alerts
- Track maintenance history
- Calculate utilization

### Analysis

- Weather data integration
- Soil condition monitoring
- Machine learning models
- Yield prediction
