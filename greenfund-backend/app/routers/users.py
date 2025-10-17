from typing import Any, List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select

from app.database import get_session
from app.models import User
from app.schemas import UserRead, UserUpdate
from app.utils.security import get_current_active_user, get_admin_user, get_password_hash

router = APIRouter(prefix="/users", tags=["users"])


@router.get("/me", response_model=UserRead)
def get_current_user_info(
    current_user: User = Depends(get_current_active_user)
) -> Any:
    """
    Get current user information
    """
    return current_user


@router.put("/me", response_model=UserRead)
def update_current_user(
    user_data: UserUpdate,
    db: Session = Depends(get_session),
    current_user: User = Depends(get_current_active_user)
) -> Any:
    """
    Update current user information
    """
    # Update user data
    user_data_dict = user_data.dict(exclude_unset=True)
    
    # Don't allow role updates through this endpoint
    if "role" in user_data_dict:
        del user_data_dict["role"]
    
    for key, value in user_data_dict.items():
        # If password is being updated, hash it first
        if key == "password" and value:
            setattr(current_user, "password", get_password_hash(value))
        else:
            setattr(current_user, key, value)
    
    db.add(current_user)
    db.commit()
    db.refresh(current_user)
    
    return current_user


@router.get("", response_model=List[UserRead])
def get_users(
    db: Session = Depends(get_session),
    current_user: User = Depends(get_admin_user)
) -> Any:
    """
    Get all users (admin only)
    """
    users = db.exec(select(User)).all()
    return users


@router.get("/{user_id}", response_model=UserRead)
def get_user(
    user_id: int,
    db: Session = Depends(get_session),
    current_user: User = Depends(get_current_active_user)
) -> Any:
    """
    Get a specific user by ID
    """
    # Regular users can only see their own profile
    if current_user.role != "admin" and current_user.id != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions"
        )
    
    user = db.get(User, user_id)
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    return user


@router.put("/{user_id}", response_model=UserRead)
def update_user(
    user_id: int,
    user_data: UserUpdate,
    db: Session = Depends(get_session),
    current_user: User = Depends(get_admin_user)
) -> Any:
    """
    Update a user (admin only)
    """
    user = db.get(User, user_id)
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Update user data
    user_data_dict = user_data.dict(exclude_unset=True)
    for key, value in user_data_dict.items():
        # Hash password when admin updates a user's password
        if key == "password" and value:
            setattr(user, "password", get_password_hash(value))
        else:
            setattr(user, key, value)
    
    db.add(user)
    db.commit()
    db.refresh(user)
    
    return user


@router.delete("/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_user(
    user_id: int,
    db: Session = Depends(get_session),
    current_user: User = Depends(get_admin_user)
) -> None:
    """
    Delete a user (admin only)
    """
    user = db.get(User, user_id)
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Prevent deleting yourself
    if user.id == current_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot delete your own user account"
        )
    
    db.delete(user)
    db.commit()