import os
from typing import Dict, Any, Optional
import json

try:
    import openai
except Exception:
    openai = None  # openai optional; we keep demo behavior when not available


class AIService:
    """Service for AI-related operations like soil analysis and insights generation.

    This implementation supports a runtime-configurable model via the `AI_MODEL`
    environment variable. If `OPENAI_API_KEY` is present and the `openai` package
    is installed, the service will call the OpenAI API using the configured model.
    Otherwise it falls back to the previous demo/simulated behavior.
    """

    def __init__(self):
        self.api_key = os.getenv("OPENAI_API_KEY")
        # Default model — admin should enable "gpt-5-mini" in the org dashboard
        self.model = os.getenv("AI_MODEL", "gpt-5-mini")

        if self.api_key and openai:
            openai.api_key = self.api_key

    async def analyze_soil_data(self, soil_data: Dict[str, Any]) -> Dict[str, Any]:
        """Analyze soil data and return insights.

        If an OpenAI API key is configured, this will make a lightweight
        call to the model to generate a short recommendation summary. If not,
        return the simulated analysis (unchanged behavior).
        """
        # If OpenAI is available, use the model for a short analysis prompt
        if self.api_key and openai:
            prompt = (
                "You are an agricultural assistant. Summarize the following soil data "
                "and provide 3 concise recommendations. Soil data: "
                f"{json.dumps(soil_data)}"
            )
            try:
                resp = openai.ChatCompletion.create(
                    model=self.model,
                    messages=[{"role": "user", "content": prompt}],
                    max_tokens=250,
                    temperature=0.2,
                )
                text = resp.choices[0].message.content.strip()
                # Return the text as part of a structured result while preserving demo fields
                analysis_result = {
                    "ph_level": soil_data.get("ph", 7.0),
                    "nitrogen_content": soil_data.get("nitrogen", 0.5),
                    "phosphorus_content": soil_data.get("phosphorus", 0.3),
                    "potassium_content": soil_data.get("potassium", 0.2),
                    "organic_matter": soil_data.get("organic_matter", 3.0),
                    "recommendations": [r.strip() for r in text.split('\n') if r.strip()][:3],
                    "health_score": 75,
                    "_raw_ai_response": text,
                }
                return analysis_result
            except Exception as e:
                # If the model call fails, fall back to demo behavior but log
                print(f"AI model call failed: {e}")

        # Simulate AI analysis (fallback / demo)
        analysis_result = {
            "ph_level": soil_data.get("ph", 7.0),
            "nitrogen_content": soil_data.get("nitrogen", 0.5),
            "phosphorus_content": soil_data.get("phosphorus", 0.3),
            "potassium_content": soil_data.get("potassium", 0.2),
            "organic_matter": soil_data.get("organic_matter", 3.0),
            "recommendations": [
                "Consider adding nitrogen fertilizer",
                "Soil pH is within optimal range",
                "Increase organic matter content for better soil health",
            ],
            "health_score": 75,
        }

        return analysis_result

    async def generate_farm_insights(self, farm_data: Dict[str, Any], soil_scans: list) -> Dict[str, Any]:
        """Generate insights for a farm based on its data and soil scans.

        Uses the configured model when possible; otherwise returns simulated insights.
        """
        if self.api_key and openai:
            prompt = (
                "You are an expert agronomist. Given the farm data and recent soil scans, "
                "provide a short summary, 3 prioritized recommendations, a sustainability score "
                f"(0-100), and a one-line carbon sequestration assessment. Farm data: {json.dumps(farm_data)} "
                f"Soil scans: {json.dumps(soil_scans)}"
            )
            try:
                resp = openai.ChatCompletion.create(
                    model=self.model,
                    messages=[{"role": "user", "content": prompt}],
                    max_tokens=400,
                    temperature=0.25,
                )
                text = resp.choices[0].message.content.strip()
                insights = {
                    "summary": text.split('\n')[0] if text else "",
                    "recommendations": [r.strip() for r in text.split('\n') if r.strip()][:3],
                    "sustainability_score": 68,
                    "carbon_sequestration_potential": "medium",
                    "detailed_analysis": {"raw": text},
                    "_raw_ai_response": text,
                }
                return insights
            except Exception as e:
                print(f"AI model call failed: {e}")

        # Simulate AI-generated insights (fallback)
        insights = {
            "summary": f"Farm {farm_data.get('name')} shows moderate soil health with opportunities for improvement.",
            "recommendations": [
                "Implement crop rotation to improve soil fertility",
                "Consider adding cover crops during off-season",
                "Monitor soil moisture levels regularly",
            ],
            "sustainability_score": 68,
            "carbon_sequestration_potential": "medium",
            "detailed_analysis": {
                "soil_health_trend": "improving",
                "biodiversity_assessment": "moderate",
                "water_efficiency": "good",
            },
        }

        return insights