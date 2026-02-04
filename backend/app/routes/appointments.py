import logging
import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from .. import models, schemas
from ..db import get_db
from ..deps import get_current_user

router = APIRouter(prefix="/appointments", tags=["appointments"])
logger = logging.getLogger("barberbook.db")


@router.get("/", response_model=list[schemas.AppointmentOut])
def list_appointments(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    return (
        db.query(models.Appointment)
        .filter(models.Appointment.user_id == current_user.id)
        .order_by(models.Appointment.starts_at.asc())
        .all()
    )


@router.post("/", response_model=schemas.AppointmentOut)
def create_appointment(
    payload: schemas.AppointmentCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    if payload.starts_at.minute % 30 != 0 or payload.starts_at.second != 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Appointments must start on 30-minute intervals",
        )

    existing_count = (
        db.query(models.Appointment)
        .filter(models.Appointment.user_id == current_user.id)
        .count()
    )
    if existing_count >= 3:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Maximum of 3 appointments allowed",
        )

    appointment = models.Appointment(
        user_id=current_user.id,
        starts_at=payload.starts_at,
        service=payload.service,
        notes=payload.notes,
    )
    db.add(appointment)
    db.commit()
    db.refresh(appointment)
    logger.info(
        "db_update appointment_created appointment_id=%s user_id=%s",
        appointment.id,
        current_user.id,
    )
    return appointment


@router.delete("/{appointment_id}")
def delete_appointment(
    appointment_id: str,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    try:
        appointment_uuid = uuid.UUID(appointment_id)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid appointment id") from exc

    appointment = (
        db.query(models.Appointment)
        .filter(
            models.Appointment.id == appointment_uuid,
            models.Appointment.user_id == current_user.id,
        )
        .first()
    )
    if appointment:
        db.delete(appointment)
        db.commit()
        logger.info(
            "db_update appointment_deleted appointment_id=%s user_id=%s",
            appointment_id,
            current_user.id,
        )
    return {"status": "ok"}
