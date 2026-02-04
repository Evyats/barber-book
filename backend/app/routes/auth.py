import logging
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from .. import auth, models, schemas
from ..db import get_db
from ..deps import get_current_user

router = APIRouter(prefix="/auth", tags=["auth"])
logger = logging.getLogger("barberbook.db")


@router.post("/signup", response_model=schemas.UserOut)
def signup(payload: schemas.UserCreate, db: Session = Depends(get_db)):
    existing = db.query(models.User).filter(models.User.email == payload.email).first()
    if existing:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Email already registered")

    user = models.User(
        email=payload.email,
        phone_number=payload.phone_number,
        hashed_password=auth.hash_password(payload.password),
        full_name=payload.full_name,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    logger.info("db_update user_created user_id=%s email=%s", user.id, user.email)
    return user


@router.post("/signin", response_model=schemas.TokenPair)
def signin(payload: schemas.SignIn, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == payload.email).first()
    if not user or not auth.verify_password(payload.password, user.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")

    access_token = auth.create_access_token(str(user.id))
    refresh_token, jti, expires_at = auth.create_refresh_token(str(user.id))

    token_row = models.RefreshToken(user_id=user.id, jti=jti, expires_at=expires_at)
    db.add(token_row)
    db.commit()
    logger.info("db_update refresh_token_created user_id=%s jti=%s", user.id, jti)

    return schemas.TokenPair(access_token=access_token, refresh_token=refresh_token)


@router.post("/refresh", response_model=schemas.TokenPair)
def refresh_token(payload: schemas.RefreshRequest, db: Session = Depends(get_db)):
    token_value = payload.refresh_token
    payload = auth.decode_token(token_value)
    jti = payload.get("jti")
    sub = payload.get("sub")
    if not jti or not sub:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid refresh token")

    token_row = (
        db.query(models.RefreshToken)
        .filter(models.RefreshToken.jti == jti, models.RefreshToken.revoked.is_(False))
        .first()
    )
    if not token_row:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Refresh token revoked")

    if token_row.expires_at.replace(tzinfo=timezone.utc) < datetime.now(timezone.utc):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Refresh token expired")

    access_token = auth.create_access_token(sub)
    new_refresh_token, new_jti, new_expires_at = auth.create_refresh_token(sub)

    token_row.revoked = True
    db.add(models.RefreshToken(user_id=token_row.user_id, jti=new_jti, expires_at=new_expires_at))
    db.commit()
    logger.info(
        "db_update refresh_token_rotated user_id=%s old_jti=%s new_jti=%s",
        token_row.user_id,
        jti,
        new_jti,
    )

    return schemas.TokenPair(access_token=access_token, refresh_token=new_refresh_token)


@router.get("/me", response_model=schemas.UserOut)
def me(current_user: models.User = Depends(get_current_user)):
    return current_user


@router.put("/me", response_model=schemas.UserOut)
def update_me(
    payload: schemas.UserUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    if payload.email and payload.email != current_user.email:
        existing = db.query(models.User).filter(models.User.email == payload.email).first()
        if existing:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Email already registered")
        current_user.email = payload.email

    if payload.full_name is not None:
        current_user.full_name = payload.full_name

    if payload.phone_number is not None:
        current_user.phone_number = payload.phone_number

    db.commit()
    db.refresh(current_user)
    logger.info("db_update user_updated user_id=%s", current_user.id)
    return current_user
