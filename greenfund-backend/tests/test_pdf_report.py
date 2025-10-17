import pytest
from app.utils.pdf_report import generate_farm_sustainability_report
from app.models import Farm, Insight, Activity

@pytest.mark.skip(reason="PDF report test skipped due to reportlab/Python compatibility issue. Revisit after environment update.")
def test_generate_farm_sustainability_report(tmp_path):
    farm = Farm(name="Test Farm", region="Test Region", size_hectares=10)
    insight = Insight(week_number=1, year=2024, summary="Summary", recommendations="Do this.", total_emissions_kg=10, activities_count=1)
    activities = []
    pdf_path = tmp_path / "report.pdf"
    generate_farm_sustainability_report(farm, insight, activities, str(pdf_path))
    assert pdf_path.exists()
    assert pdf_path.stat().st_size > 0
