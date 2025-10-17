# GreenFund Backend

A FastAPI backend for the GreenFund sustainable farming carbon credit platform.

## Features

- User authentication with JWT
- Farm management
- Activity tracking with carbon footprint calculation
- Soil scan analysis with AI integration
- Sustainability insights and recommendations
- PDF report generation
- Carbon credit tracking
- Community forum
- AI-powered recommendations

## Tech Stack

- Python 3.9+
- FastAPI
- SQLModel (SQLAlchemy + Pydantic)
- JWT Authentication
- OpenAI API integration
- Carbon Interface API integration
- Hugging Face API integration
- ReportLab for PDF generation

## Setup Instructions

### Prerequisites

- Python 3.9 or higher
- pip (Python package manager)
- Virtual environment (recommended)

### Installation

1. Clone the repository:

```bash
git clone https://github.com/yourusername/greenfund-backend.git
cd greenfund-backend
```

2. Create and activate a virtual environment:

```bash
# Windows
python -m venv venv
venv\Scripts\activate

# macOS/Linux
python -m venv venv
source venv/bin/activate
```

3. Install dependencies:

```bash
pip install -r requirements.txt
```

4. Create a `.env` file in the root directory with the following variables (see `.env.example` for reference):

```
DATABASE_URL=sqlite:///./greenfund.db
SECRET_KEY=your-secret-key
OPENAI_API_KEY=your-openai-api-key
CARBON_INTERFACE_API_KEY=your-carbon-interface-api-key
HUGGINGFACE_API_KEY=your-huggingface-api-key
CORS_ORIGINS=http://localhost:5173
ENVIRONMENT=development

# Optional AI configuration
# Set `AI_MODEL` to the model name you want the backend to use (default: gpt-5-mini).
# Example:
# AI_MODEL=gpt-5-mini

# If you plan to use a new provider model such as `gpt-5-mini`, follow the admin
# checklist in `ADMIN_AI_ENABLE.md` to enable the model for your organization and
# ensure your API key has access.
```

### Running the Application

1. Start the FastAPI server:

```bash
uvicorn app.main:app --reload
```

2. The API will be available at http://localhost:8000

3. Access the API documentation at http://localhost:8000/docs

### Seeding the Database

To populate the database with demo data:

```bash
python -m app.scripts.seed
```

This will create:

- Demo users (admin, farmer, investor)
- Sample farms
- Farm activities
- Soil scans
- Insights
- Badges
- Carbon credits
- Forum posts and comments

## API Endpoints

The API provides the following endpoints:

- **Authentication**

  - POST `/api/register` - Register a new user
  - POST `/api/token` - Get JWT token

- **Users**

  - GET `/api/users/me` - Get current user info
  - PUT `/api/users/me` - Update current user
  - GET `/api/users` - Get all users (admin only)
  - GET `/api/users/{user_id}` - Get user by ID
  - PUT `/api/users/{user_id}` - Update user (admin only)
  - DELETE `/api/users/{user_id}` - Delete user (admin only)

- **Farms**

  - POST `/api/farms` - Create farm
  - GET `/api/farms` - Get all farms
  - GET `/api/farms/{farm_id}` - Get farm by ID
  - PUT `/api/farms/{farm_id}` - Update farm
  - DELETE `/api/farms/{farm_id}` - Delete farm

- **Activities**

  - POST `/api/activities` - Create activity
  - GET `/api/activities` - Get all activities
  - GET `/api/activities/{activity_id}` - Get activity by ID
  - PUT `/api/activities/{activity_id}` - Update activity
  - DELETE `/api/activities/{activity_id}` - Delete activity

- **Soil Scans**

  - POST `/api/soil-scans` - Create soil scan
  - GET `/api/soil-scans` - Get all soil scans
  - GET `/api/soil-scans/{soil_scan_id}` - Get soil scan by ID
  - PUT `/api/soil-scans/{soil_scan_id}` - Update soil scan
  - DELETE `/api/soil-scans/{soil_scan_id}` - Delete soil scan

- **Insights**

  - POST `/api/insights` - Create insight
  - GET `/api/insights` - Get all insights
  - GET `/api/insights/{insight_id}` - Get insight by ID
  - PUT `/api/insights/{insight_id}` - Update insight
  - DELETE `/api/insights/{insight_id}` - Delete insight
  - GET `/api/insights/{insight_id}/pdf` - Generate PDF report

- **AI Integration**
  - POST `/api/ai/recommendations` - Get AI recommendations
  - POST `/api/ai/carbon-footprint` - Calculate carbon footprint
  - POST `/api/ai/analyze-soil` - Analyze soil image

## Testing

Run the tests with:

```bash
pytest
```

## License

MIT
