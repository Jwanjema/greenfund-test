from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select, func
from math import ceil
from typing import List, Optional
from datetime import datetime

from ..database import get_session
from ..models import ForumPost, ForumComment, User
from ..schemas import ForumPostCreate, ForumPostRead, ForumPostUpdate
from ..schemas import ForumCommentCreate, ForumCommentRead, ForumCommentUpdate
from ..schemas import PaginatedResponse
from ..utils.security import get_current_user
from ..utils.pagination import paginate

router = APIRouter(prefix="/forum", tags=["Forum"])

# Forum Posts
@router.post("/posts", response_model=ForumPostRead)
def create_post(
    post: ForumPostCreate,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    """Create a new forum post"""
    # Map schema fields to model fields
    db_post = ForumPost(
        title=post.title,
        content=post.content,
        tags=getattr(post, "category", None)
    )
    db_post.user_id = current_user.id
    db_post.created_at = datetime.now()

    session.add(db_post)
    session.commit()
    session.refresh(db_post)
    return db_post

@router.get("/posts", response_model=PaginatedResponse[ForumPostRead])
def get_posts(
    page: int = 1,
    size: int = 10,
    category: Optional[str] = None,
    search: Optional[str] = None,
    session: Session = Depends(get_session)
):
    """Get all forum posts with optional filtering and pagination"""
    base_filter = None
    if category:
        base_filter = ForumPost.tags == category
    if search:
        search_filter = (ForumPost.title.contains(search) | ForumPost.content.contains(search))
        base_filter = search_filter if base_filter is None else (base_filter & search_filter)

    count_query = select(func.count()).select_from(ForumPost)
    items_query = select(ForumPost)
    if base_filter is not None:
        count_query = count_query.where(base_filter)
        items_query = items_query.where(base_filter)

    # Order by most recent
    items_query = items_query.order_by(ForumPost.created_at.desc())

    total = session.exec(count_query).one()
    items = session.exec(items_query.offset((page - 1) * size).limit(size)).all()
    pages = ceil(total / size) if total > 0 else 1
    return {"items": items, "total": total, "page": page, "size": size, "pages": pages}

@router.get("/posts/{post_id}", response_model=ForumPostRead)
def get_post(
    post_id: int,
    session: Session = Depends(get_session)
):
    """Get a forum post by ID"""
    post = session.get(ForumPost, post_id)
    if not post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Forum post not found"
        )
    return post

@router.put("/posts/{post_id}", response_model=ForumPostRead)
def update_post(
    post_id: int,
    post_update: ForumPostUpdate,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    """Update a forum post"""
    db_post = session.get(ForumPost, post_id)
    if not db_post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Forum post not found"
        )
    
    # Check if user is the author or an admin
    if db_post.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to update this post"
        )
    
    post_data = post_update.dict(exclude_unset=True)
    for key, value in post_data.items():
        if key == "category":
            setattr(db_post, "tags", value)
        else:
            setattr(db_post, key, value)
    
    db_post.updated_at = datetime.now()
    
    session.add(db_post)
    session.commit()
    session.refresh(db_post)
    return db_post

@router.delete("/posts/{post_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_post(
    post_id: int,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    """Delete a forum post"""
    post = session.get(ForumPost, post_id)
    if not post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Forum post not found"
        )
    
    # Check if user is the author or an admin
    if post.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to delete this post"
        )
    
    session.delete(post)
    session.commit()
    return None

# Forum Comments
@router.post("/posts/{post_id}/comments", response_model=ForumCommentRead)
def create_comment(
    post_id: int,
    comment: ForumCommentCreate,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    """Create a new comment on a forum post"""
    # Check if post exists
    post = session.get(ForumPost, post_id)
    if not post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Forum post not found"
        )
    
    db_comment = ForumComment(content=comment.content)
    db_comment.post_id = post_id
    db_comment.user_id = current_user.id
    db_comment.created_at = datetime.now()
    
    session.add(db_comment)
    session.commit()
    session.refresh(db_comment)
    return db_comment

@router.get("/posts/{post_id}/comments", response_model=PaginatedResponse[ForumCommentRead])
def get_comments(
    post_id: int,
    page: int = 1,
    size: int = 50,
    session: Session = Depends(get_session)
):
    """Get all comments for a forum post with pagination"""
    # Check if post exists
    post = session.get(ForumPost, post_id)
    if not post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Forum post not found"
        )

    count_query = select(func.count()).select_from(ForumComment).where(ForumComment.post_id == post_id)
    items_query = select(ForumComment).where(ForumComment.post_id == post_id)
    items_query = items_query.order_by(ForumComment.created_at)

    total = session.exec(count_query).one()
    items = session.exec(items_query.offset((page - 1) * size).limit(size)).all()
    pages = ceil(total / size) if total > 0 else 1
    return {"items": items, "total": total, "page": page, "size": size, "pages": pages}

@router.put("/comments/{comment_id}", response_model=ForumCommentRead)
def update_comment(
    comment_id: int,
    comment_update: ForumCommentUpdate,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    """Update a comment"""
    db_comment = session.get(ForumComment, comment_id)
    if not db_comment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Comment not found"
        )
    
    # Check if user is the author or an admin
    if db_comment.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to update this comment"
        )
    
    comment_data = comment_update.dict(exclude_unset=True)
    for key, value in comment_data.items():
        setattr(db_comment, key, value)
    
    db_comment.updated_at = datetime.now()
    
    session.add(db_comment)
    session.commit()
    session.refresh(db_comment)
    return db_comment

@router.delete("/comments/{comment_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_comment(
    comment_id: int,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    """Delete a comment"""
    comment = session.get(ForumComment, comment_id)
    if not comment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Comment not found"
        )
    
    # Check if user is the author or an admin
    if comment.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to delete this comment"
        )
    
    session.delete(comment)
    session.commit()
    return None