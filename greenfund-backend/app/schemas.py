from typing import Generic, List, Optional, TypeVar
from pydantic import BaseModel, EmailStr, Field
from datetime import datetime

T = TypeVar('T')

# Authentication schemas
class Token(BaseModel):
    access_token: str
    token_type: str
    
class TokenData(BaseModel):
    email: Optional[str] = None
    user_id: Optional[int] = None

class UserBase(BaseModel):
    email: EmailStr
    full_name: str

class UserCreate(UserBase):
    password: str

class UserUpdate(BaseModel):
    email: Optional[EmailStr] = None
    full_name: Optional[str] = None
    password: Optional[str] = None

class UserRead(UserBase):
    id: int
    role: str
    is_active: bool
    created_at: datetime

    class Config:
        orm_mode = True

# Farm schemas
class FarmBase(BaseModel):
    name: str
    region: str
    latitude: float
    longitude: float
    size_hectares: Optional[float] = None
    main_crop: Optional[str] = None
    description: Optional[str] = None
    
# SoilScan schemas
class SoilScanBase(BaseModel):
    scan_date: datetime
    location_on_farm: str
    depth: float
    notes: Optional[str] = None

class SoilScanCreate(SoilScanBase):
    farm_id: int

class SoilScanUpdate(SoilScanBase):
    scan_date: Optional[datetime] = None
    location_on_farm: Optional[str] = None
    depth: Optional[float] = None
    
class SoilScanRead(SoilScanBase):
    id: int
    farm_id: int
    result_json: Optional[str] = None
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        orm_mode = True

class FarmCreate(FarmBase):
    pass

class FarmUpdate(FarmBase):
    name: Optional[str] = None
    region: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    size_hectares: Optional[float] = None
    main_crop: Optional[str] = None

class FarmRead(FarmBase):
    id: int
    user_id: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        orm_mode = True

# Pagination schema
class PaginationMeta(BaseModel):
    total: int
    page: int
    size: int
    pages: int

class PaginatedResponse(BaseModel, Generic[T]):
    items: List[T]
    total: int
    page: int
    size: int
    pages: int
    
# Activity schemas
class ActivityBase(BaseModel):
    title: str
    description: str
    date: datetime
    activity_type: str
    
class ActivityCreate(ActivityBase):
    farm_id: int
    
class ActivityUpdate(ActivityBase):
    title: Optional[str] = None
    description: Optional[str] = None
    date: Optional[datetime] = None
    activity_type: Optional[str] = None
    
class ActivityRead(ActivityBase):
    id: int
    farm_id: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        orm_mode = True
        
# Insight schemas
class InsightBase(BaseModel):
    title: str
    summary: str
    
class InsightCreate(InsightBase):
    farm_id: int
    
class InsightUpdate(InsightBase):
    title: Optional[str] = None
    summary: Optional[str] = None
    
class InsightRead(InsightBase):
    id: int
    farm_id: int
    full_report_json: Optional[str] = None
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        orm_mode = True
        
# Badge schemas
class BadgeBase(BaseModel):
    name: str
    description: str
    criteria: str
    image_url: str
    
class BadgeCreate(BadgeBase):
    pass
    
class BadgeUpdate(BadgeBase):
    name: Optional[str] = None
    description: Optional[str] = None
    criteria: Optional[str] = None
    image_url: Optional[str] = None
    
class BadgeRead(BadgeBase):
    id: int
    created_at: datetime
    
    class Config:
        orm_mode = True
        
# Credit schemas
class CreditBase(BaseModel):
    amount: float
    status: str
    verification_date: Optional[datetime] = None
    
class CreditCreate(CreditBase):
    farm_id: int
    
class CreditUpdate(CreditBase):
    amount: Optional[float] = None
    status: Optional[str] = None
    verification_date: Optional[datetime] = None
    
class CreditRead(CreditBase):
    id: int
    farm_id: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        orm_mode = True
        
# Forum schemas
class PostBase(BaseModel):
    title: str
    content: str
    tags: Optional[str] = None
    
class PostCreate(PostBase):
    pass
    
class PostUpdate(PostBase):
    title: Optional[str] = None
    content: Optional[str] = None
    tags: Optional[str] = None
    
# Aliases for forum router compatibility
class ForumPostBase(PostBase):
    pass
    
class ForumPostCreate(PostCreate):
    pass
    
class ForumPostUpdate(PostUpdate):
    pass
    
class CommentBase(BaseModel):
    content: str
    
class CommentCreate(CommentBase):
    post_id: int
    
class CommentUpdate(CommentBase):
    content: Optional[str] = None
    
class CommentRead(CommentBase):
    id: int
    post_id: int
    user_id: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        orm_mode = True
        
class PostRead(BaseModel):
    id: int
    user_id: int
    title: str
    content: str
    # Use model's 'tags' field for responses; requests use 'category'
    tags: Optional[str] = None
    comments: List[CommentRead] = []
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        orm_mode = True
        
# Aliases for forum router compatibility
class ForumCommentBase(CommentBase):
    pass
    
class ForumCommentCreate(CommentCreate):
    pass
    
class ForumCommentUpdate(CommentUpdate):
    pass
    
class ForumCommentRead(CommentRead):
    pass
    
class ForumPostRead(PostRead):
    pass
        
# AI schemas
class AIRecommendationRequest(BaseModel):
    farm_id: int
    crop_type: Optional[str] = None
    
class AIRecommendationResponse(BaseModel):
    recommendations: List[str]
    sustainability_score: int
    carbon_sequestration_potential: str