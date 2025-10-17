import sys
import os
from datetime import datetime, timedelta
import random

# Add parent directory to path to import app modules
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "../..")))

from sqlmodel import Session

from app.database import create_db_and_tables, get_engine
from app.models import User, Farm, Activity, SoilScan, Insight, Badge, Credit, ForumPost, ForumComment
from app.utils.security import get_password_hash


def seed_database():
    """Seed the database with demo data"""
    print("Creating database tables...")
    create_db_and_tables()
    
    engine = get_engine()
    
    with Session(engine) as session:
        # Check if database is already seeded
        existing_user = session.query(User).first()
        if existing_user:
            print("Database already contains data. Skipping seed.")
            return
        
        print("Seeding database with demo data...")
        
        # Create users
        print("Creating users...")
        admin_user = User(
            email="admin@greenfund.com",
            password=get_password_hash("admin123"),
            full_name="Admin User",
            role="admin",
            is_active=True
        )
        
        farmer_user = User(
            email="farmer@example.com",
            password=get_password_hash("farmer123"),
            full_name="John Farmer",
            role="farmer",
            is_active=True
        )
        
        investor_user = User(
            email="investor@example.com",
            password=get_password_hash("investor123"),
            full_name="Jane Investor",
            role="investor",
            is_active=True
        )
        
        session.add(admin_user)
        session.add(farmer_user)
        session.add(investor_user)
        session.commit()
        
        # Create farms
        print("Creating farms...")
        farm1 = Farm(
            name="Green Valley Farm",
            description="A sustainable farm focused on organic vegetables",
            region="California, USA",
            size_hectares=25.5,
            main_crops="Vegetables, Fruits",
            owner_id=farmer_user.id
        )
        
        farm2 = Farm(
            name="Sunrise Orchard",
            description="Family-owned orchard specializing in apples and pears",
            region="Washington, USA",
            size_hectares=15.2,
            main_crops="Apples, Pears",
            owner_id=farmer_user.id
        )
        
        session.add(farm1)
        session.add(farm2)
        session.commit()
        
        # Create soil scans
        print("Creating soil scans...")
        soil_scan1 = SoilScan(
            farm_id=farm1.id,
            scan_date=datetime.utcnow() - timedelta(days=30),
            soil_type="Loam",
            organic_content="High",
            ph_level="6.8",
            nitrogen_level=65,
            phosphorus_level=45,
            potassium_level=80,
            notes="Good soil quality with high organic content"
        )
        
        soil_scan2 = SoilScan(
            farm_id=farm2.id,
            scan_date=datetime.utcnow() - timedelta(days=15),
            soil_type="Sandy Loam",
            organic_content="Medium",
            ph_level="6.2",
            nitrogen_level=50,
            phosphorus_level=35,
            potassium_level=60,
            notes="Moderate soil quality, could use more organic matter"
        )
        
        session.add(soil_scan1)
        session.add(soil_scan2)
        session.commit()
        
        # Create activities
        print("Creating farm activities...")
        activities = [
            Activity(
                farm_id=farm1.id,
                activity_type="planting",
                description="Planted organic tomatoes",
                date_performed=datetime.utcnow() - timedelta(days=60),
                area_hectares=5.0,
                amount=None,
                emission_kg=120.5
            ),
            Activity(
                farm_id=farm1.id,
                activity_type="irrigation",
                description="Drip irrigation installation",
                date_performed=datetime.utcnow() - timedelta(days=45),
                area_hectares=10.0,
                amount=5000,
                emission_kg=50.2
            ),
            Activity(
                farm_id=farm1.id,
                activity_type="fertilizer_application",
                description="Applied organic compost",
                date_performed=datetime.utcnow() - timedelta(days=30),
                area_hectares=15.0,
                amount=2000,
                emission_kg=75.8
            ),
            Activity(
                farm_id=farm1.id,
                activity_type="harvesting",
                description="Harvested summer vegetables",
                date_performed=datetime.utcnow() - timedelta(days=15),
                area_hectares=8.0,
                amount=None,
                emission_kg=95.3
            ),
            Activity(
                farm_id=farm2.id,
                activity_type="planting",
                description="Planted new apple trees",
                date_performed=datetime.utcnow() - timedelta(days=90),
                area_hectares=3.0,
                amount=None,
                emission_kg=85.1
            ),
            Activity(
                farm_id=farm2.id,
                activity_type="pruning",
                description="Pruned apple trees",
                date_performed=datetime.utcnow() - timedelta(days=60),
                area_hectares=10.0,
                amount=None,
                emission_kg=30.5
            ),
            Activity(
                farm_id=farm2.id,
                activity_type="pest_control",
                description="Applied organic pest control",
                date_performed=datetime.utcnow() - timedelta(days=30),
                area_hectares=12.0,
                amount=500,
                emission_kg=45.2
            )
        ]
        
        for activity in activities:
            session.add(activity)
        
        session.commit()
        
        # Create insights
        print("Creating insights...")
        insight1 = Insight(
            farm_id=farm1.id,
            week_number=datetime.utcnow().isocalendar()[1] - 1,
            year=datetime.utcnow().year,
            summary="The farm is showing good progress in sustainable practices. The recent implementation of drip irrigation has reduced water usage by approximately 30%. Organic compost application has improved soil health.",
            recommendations="1. Consider expanding drip irrigation to remaining areas. 2. Implement crop rotation for better soil management. 3. Explore renewable energy options for farm operations.",
            sustainability_score=78,
            total_emissions_kg=341.8,
            activities_count=4
        )
        
        insight2 = Insight(
            farm_id=farm2.id,
            week_number=datetime.utcnow().isocalendar()[1] - 1,
            year=datetime.utcnow().year,
            summary="The orchard has maintained consistent sustainable practices. The organic pest control methods have been effective while keeping emissions low. Pruning activities have improved tree health and productivity.",
            recommendations="1. Consider installing solar panels for electricity needs. 2. Implement rainwater harvesting systems. 3. Explore carbon sequestration through additional tree planting in unused areas.",
            sustainability_score=82,
            total_emissions_kg=160.8,
            activities_count=3
        )
        
        session.add(insight1)
        session.add(insight2)
        session.commit()
        
        # Create badges
        print("Creating badges...")
        badges = [
            Badge(
                user_id=farmer_user.id,
                badge_type="sustainability_pioneer",
                description="Awarded for implementing innovative sustainable farming practices",
                date_awarded=datetime.utcnow() - timedelta(days=60)
            ),
            Badge(
                user_id=farmer_user.id,
                badge_type="carbon_reducer",
                description="Reduced carbon emissions by 20% compared to previous year",
                date_awarded=datetime.utcnow() - timedelta(days=30)
            ),
            Badge(
                user_id=investor_user.id,
                badge_type="green_investor",
                description="Invested in 5 sustainable farming projects",
                date_awarded=datetime.utcnow() - timedelta(days=45)
            )
        ]
        
        for badge in badges:
            session.add(badge)
        
        session.commit()
        
        # Create carbon credits
        print("Creating carbon credits...")
        credits = [
            Credit(
                farm_id=farm1.id,
                credit_amount=25.5,
                date_issued=datetime.utcnow() - timedelta(days=30),
                verification_status="verified",
                notes="Credits issued for sustainable farming practices and carbon sequestration"
            ),
            Credit(
                farm_id=farm2.id,
                credit_amount=18.2,
                date_issued=datetime.utcnow() - timedelta(days=15),
                verification_status="pending",
                notes="Credits pending verification for organic farming methods"
            )
        ]
        
        for credit in credits:
            session.add(credit)
        
        session.commit()
        
        # Create forum posts and comments
        print("Creating forum posts and comments...")
        post1 = ForumPost(
            user_id=farmer_user.id,
            title="Best practices for organic pest control",
            content="I've been experimenting with different organic pest control methods on my farm. What has worked best for everyone else?",
            created_at=datetime.utcnow() - timedelta(days=15)
        )
        
        post2 = ForumPost(
            user_id=investor_user.id,
            title="Investment opportunities in sustainable farming",
            content="Looking to invest in innovative sustainable farming projects. Any recommendations or experiences to share?",
            created_at=datetime.utcnow() - timedelta(days=10)
        )
        
        session.add(post1)
        session.add(post2)
        session.commit()
        
        comment1 = ForumComment(
            post_id=post1.id,
            user_id=admin_user.id,
            content="We've had great success with neem oil and beneficial insects. Happy to share more details about our implementation.",
            created_at=datetime.utcnow() - timedelta(days=14)
        )
        
        comment2 = ForumComment(
            post_id=post1.id,
            user_id=farmer_user.id,
            content="Thanks for the suggestion! I'll definitely try neem oil on my next application.",
            created_at=datetime.utcnow() - timedelta(days=13)
        )
        
        comment3 = ForumComment(
            post_id=post2.id,
            user_id=farmer_user.id,
            content="I'm currently looking for investors for my vertical farming project. It uses 90% less water than traditional methods.",
            created_at=datetime.utcnow() - timedelta(days=9)
        )
        
        session.add(comment1)
        session.add(comment2)
        session.add(comment3)
        session.commit()
        
        print("Database seeded successfully!")


if __name__ == "__main__":
    seed_database()