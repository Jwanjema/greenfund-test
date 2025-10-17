import os
from datetime import datetime
from io import BytesIO
from typing import Dict, Any, List, Optional

from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, Image, ListFlowable, ListItem

from app.models import Farm, Insight, Activity


def generate_farm_sustainability_report(
    farm: Farm,
    insight: Insight,
    activities: List[Activity],
    output_path: Optional[str] = None
) -> BytesIO:
    """
    Generate a PDF sustainability report for a farm
    
    Args:
        farm: Farm object
        insight: Insight object with AI-generated content
        activities: List of activities for the reporting period
        output_path: Optional file path to save the PDF
        
    Returns:
        BytesIO object containing the PDF data
    """
    # Create a buffer for the PDF
    buffer = BytesIO()
    
    # Create the PDF document
    doc = SimpleDocTemplate(
        buffer if output_path is None else output_path,
        pagesize=letter,
        rightMargin=72,
        leftMargin=72,
        topMargin=72,
        bottomMargin=72
    )
    
    # Get styles
    styles = getSampleStyleSheet()
    title_style = styles["Title"]
    heading_style = styles["Heading1"]
    subheading_style = styles["Heading2"]
    normal_style = styles["Normal"]
    
    # Create custom styles
    green_heading = ParagraphStyle(
        "GreenHeading",
        parent=heading_style,
        textColor=colors.green
    )
    
    # Build the content
    content = []
    
    # Title
    content.append(Paragraph(f"Farm Sustainability Report", title_style))
    content.append(Spacer(1, 0.25 * inch))
    
    # Farm information
    content.append(Paragraph(f"Farm: {farm.name}", green_heading))
    content.append(Paragraph(f"Region: {farm.region}", normal_style))
    content.append(Paragraph(f"Size: {farm.size_hectares} hectares", normal_style))
    content.append(Paragraph(f"Report Period: Week {insight.week_number}, {insight.year}", normal_style))
    content.append(Paragraph(f"Generated: {datetime.utcnow().strftime('%Y-%m-%d')}", normal_style))
    content.append(Spacer(1, 0.25 * inch))
    
    # Emissions summary
    content.append(Paragraph("Emissions Summary", green_heading))
    content.append(Paragraph(f"Total Emissions: {insight.total_emissions_kg:.2f} kg CO2e", normal_style))
    content.append(Paragraph(f"Activities Logged: {insight.activities_count}", normal_style))
    content.append(Spacer(1, 0.25 * inch))
    
    # AI Insights
    content.append(Paragraph("AI Insights", green_heading))
    content.append(Paragraph(insight.summary, normal_style))
    content.append(Spacer(1, 0.15 * inch))
    
    # Recommendations
    content.append(Paragraph("Recommendations", subheading_style))
    
    # Split recommendations into a list
    recommendations = insight.recommendations.split(". ")
    recommendation_list = []
    
    for rec in recommendations:
        if rec.strip():  # Skip empty strings
            if not rec.endswith("."):
                rec += "."
            recommendation_list.append(ListItem(Paragraph(rec, normal_style)))
    
    content.append(ListFlowable(recommendation_list, bulletType='bullet'))
    content.append(Spacer(1, 0.25 * inch))
    
    # Activities table
    content.append(Paragraph("Recent Activities", green_heading))
    
    if activities:
        # Create table data
        table_data = [["Date", "Activity", "Description", "Emissions (kg CO2e)"]]
        
        for activity in activities:
            table_data.append([
                activity.date_performed.strftime("%Y-%m-%d"),
                activity.activity_type,
                activity.description,
                f"{activity.emission_kg:.2f}" if activity.emission_kg else "N/A"
            ])
        
        # Create table
        activities_table = Table(table_data, colWidths=[1.2 * inch, 1.2 * inch, 2.5 * inch, 1.2 * inch])
        
        # Add table style
        activities_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.lightgreen),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.black),
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, 0), 12),
            ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
            ('BACKGROUND', (0, 1), (-1, -1), colors.white),
            ('GRID', (0, 0), (-1, -1), 1, colors.black),
        ]))
        
        content.append(activities_table)
    else:
        content.append(Paragraph("No activities recorded for this period.", normal_style))
    
    # Build the PDF
    doc.build(content)
    
    # Reset buffer position
    buffer.seek(0)
    
    # Save to file if path provided
    if output_path:
        with open(output_path, "wb") as f:
            f.write(buffer.getvalue())
    
    return buffer