from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select
from typing import List, Optional
from datetime import datetime

from ..database import get_session
from ..models import Credit, User, Farm
from ..schemas import CreditCreate, CreditRead, CreditUpdate, PaginatedResponse
from ..utils.security import get_current_user
from ..utils.pagination import paginate

router = APIRouter(prefix="/credits", tags=["Credits"])

@router.post("", response_model=CreditRead)
def create_credit(
    credit: CreditCreate,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    """Create a new carbon credit"""
    # Check if farm exists and user has permission
    farm = session.get(Farm, credit.farm_id)
    if not farm:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Farm not found"
        )
    
    if not current_user.is_admin and farm.owner_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to create credits for this farm"
        )
    
    db_credit = Credit.from_orm(credit)
    db_credit.created_at = datetime.now()
    session.add(db_credit)
    session.commit()
    session.refresh(db_credit)
    return db_credit

@router.get("", response_model=PaginatedResponse[CreditRead])
def get_credits(
    skip: int = 0,
    limit: int = 100,
    farm_id: Optional[int] = None,
    status: Optional[str] = None,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    """Get all credits with optional filtering"""
    # Filtering logic can be added here if needed
    return paginate(session, Credit, page=1 + skip // limit, per_page=limit)

@router.get("/{credit_id}", response_model=CreditRead)
def get_credit(
    credit_id: int,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    """Get a credit by ID"""
    credit = session.get(Credit, credit_id)
    if not credit:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Credit not found"
        )
    
    # Check if user has permission to view this credit
    farm = session.get(Farm, credit.farm_id)
    if not current_user.is_admin and farm.owner_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to view this credit"
        )
    
    return credit

@router.put("/{credit_id}", response_model=CreditRead)
def update_credit(
    credit_id: int,
    credit_update: CreditUpdate,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    """Update a credit (admin only)"""
    if not current_user.is_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only admins can update credits"
        )
    
    db_credit = session.get(Credit, credit_id)
    if not db_credit:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Credit not found"
        )
    
    credit_data = credit_update.dict(exclude_unset=True)
    for key, value in credit_data.items():
        setattr(db_credit, key, value)
    
    session.add(db_credit)
    session.commit()
    session.refresh(db_credit)
    return db_credit

@router.delete("/{credit_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_credit(
    credit_id: int,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    """Delete a credit (admin only)"""
    if not current_user.is_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only admins can delete credits"
        )
    
    credit = session.get(Credit, credit_id)
    if not credit:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Credit not found"
        )
    
    session.delete(credit)
    session.commit()
    return None

@router.post("/{credit_id}/verify", response_model=CreditRead)
def verify_credit(
    credit_id: int,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    """Verify a carbon credit (admin only)"""
    if not current_user.is_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only admins can verify credits"
        )
    
    credit = session.get(Credit, credit_id)
    if not credit:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Credit not found"
        )
    
    credit.status = "verified"
    credit.verified_at = datetime.now()
    
    session.add(credit)
    session.commit()
    session.refresh(credit)
    return credit