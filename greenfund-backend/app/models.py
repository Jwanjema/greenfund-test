from datetime import datetime
from typing import Optional, List
from sqlmodel import SQLModel, Field, Relationship, JSON
from pydantic import EmailStr, validator


class UserBase(SQLModel):
    """Base model for User"""
    email: EmailStr
    full_name: str
    role: str = "farmer"  # Default role is farmer


class User(UserBase, table=True):
    """User model for database"""
    __tablename__ = "users"
    
    id: Optional[int] = Field(default=None, primary_key=True)
    password: str
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    is_active: bool = True
    
    # Relationships
    farms: List["Farm"] = Relationship(back_populates="user")
    activities: List["Activity"] = Relationship(back_populates="user")
    soil_scans: List["SoilScan"] = Relationship(back_populates="user")
    badges: List["Badge"] = Relationship(back_populates="user")
    insights: List["Insight"] = Relationship(back_populates="user")
    credits: List["Credit"] = Relationship(back_populates="user")
    forum_posts: List["ForumPost"] = Relationship(back_populates="user")
    forum_comments: List["ForumComment"] = Relationship(back_populates="user")


class FarmBase(SQLModel):
    """Base model for Farm"""
    name: str
    region: str
    latitude: float
    longitude: float
    size_hectares: Optional[float] = None
    main_crop: Optional[str] = None
    description: Optional[str] = None


class Farm(FarmBase, table=True):
    """Farm model for database"""
    __tablename__ = "farms"
    
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(foreign_key="users.id")
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    # Relationships
    user: User = Relationship(back_populates="farms")
    soil_scans: List["SoilScan"] = Relationship(back_populates="farm")
    activities: List["Activity"] = Relationship(back_populates="farm")
    insights: List["Insight"] = Relationship(back_populates="farm")


class SoilScanBase(SQLModel):
    """Base model for Soil Scan"""
    ph_level: float
    nitrogen_level: float
    phosphorus_level: float
    potassium_level: float
    moisture_percentage: float
    organic_matter_percentage: Optional[float] = None
    notes: Optional[str] = None


class SoilScan(SoilScanBase, table=True):
    """Soil Scan model for database"""
    __tablename__ = "soil_scans"
    
    id: Optional[int] = Field(default=None, primary_key=True)
    farm_id: int = Field(foreign_key="farms.id")
    user_id: int = Field(foreign_key="users.id")
    created_at: datetime = Field(default_factory=datetime.utcnow)
    image_path: Optional[str] = None
    result_json: Optional[str] = Field(default=None)
    
    # Relationships
    farm: Farm = Relationship(back_populates="soil_scans")
    user: User = Relationship(back_populates="soil_scans")


class ActivityBase(SQLModel):
    """Base model for Activity"""
    activity_type: str  # fertilizer, tillage, irrigation, planting, harvesting, etc.
    description: str
    date_performed: datetime
    quantity: Optional[float] = None
    unit: Optional[str] = None  # kg, liters, hours, etc.


class Activity(ActivityBase, table=True):
    """Activity model for database"""
    __tablename__ = "activities"
    
    id: Optional[int] = Field(default=None, primary_key=True)
    farm_id: int = Field(foreign_key="farms.id")
    user_id: int = Field(foreign_key="users.id")
    created_at: datetime = Field(default_factory=datetime.utcnow)
    emission_kg: Optional[float] = None  # Carbon emission in kg
    
    # Relationships
    farm: Farm = Relationship(back_populates="activities")
    user: User = Relationship(back_populates="activities")


class InsightBase(SQLModel):
    """Base model for AI Insight"""
    week_number: int
    year: int
    summary: str
    recommendations: str
    nudge_en: str  # English nudge message
    nudge_sw: Optional[str] = None  # Swahili nudge message


class Insight(InsightBase, table=True):
    """Insight model for database"""
    __tablename__ = "insights"
    
    id: Optional[int] = Field(default=None, primary_key=True)
    farm_id: int = Field(foreign_key="farms.id")
    user_id: int = Field(foreign_key="users.id")
    created_at: datetime = Field(default_factory=datetime.utcnow)
    total_emissions_kg: float
    activities_count: int
    full_report_json: Optional[str] = Field(default=None)
    
    # Relationships
    farm: Farm = Relationship(back_populates="insights")
    user: User = Relationship(back_populates="insights")


class BadgeBase(SQLModel):
    """Base model for Badge"""
    name: str
    description: str
    badge_type: str  # emission_reduction, activity_streak, soil_health, etc.
    image_path: Optional[str] = None


class Badge(BadgeBase, table=True):
    """Badge model for database"""
    __tablename__ = "badges"
    
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(foreign_key="users.id")
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    # Relationships
    user: User = Relationship(back_populates="badges")


class CreditBase(SQLModel):
    """Base model for Green Credit"""
    amount: float
    transaction_type: str  # earn, redeem
    description: str


class Credit(CreditBase, table=True):
    """Credit model for database"""
    __tablename__ = "credits"
    
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(foreign_key="users.id")
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    # Relationships
    user: User = Relationship(back_populates="credits")


class ForumPostBase(SQLModel):
    """Base model for Forum Post"""
    title: str
    content: str
    tags: Optional[str] = None


class ForumPost(ForumPostBase, table=True):
    """Forum Post model for database"""
    __tablename__ = "forum_posts"
    
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(foreign_key="users.id")
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    is_flagged: bool = False
    moderation_notes: Optional[str] = None
    
    # Relationships
    user: User = Relationship(back_populates="forum_posts")
    comments: List["ForumComment"] = Relationship(back_populates="post")


class ForumCommentBase(SQLModel):
    """Base model for Forum Comment"""
    content: str


class ForumComment(ForumCommentBase, table=True):
    """Forum Comment model for database"""
    __tablename__ = "forum_comments"
    
    id: Optional[int] = Field(default=None, primary_key=True)
    post_id: int = Field(foreign_key="forum_posts.id")
    user_id: int = Field(foreign_key="users.id")
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    is_flagged: bool = False
    moderation_notes: Optional[str] = None
    
    # Relationships
    post: ForumPost = Relationship(back_populates="comments")
    user: User = Relationship(back_populates="forum_comments")