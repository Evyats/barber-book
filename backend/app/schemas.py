from datetime import datetime
import uuid

from pydantic import BaseModel, ConfigDict, EmailStr


class UserCreate(BaseModel):
    email: EmailStr
    password: str
    full_name: str | None = None
    phone_number: str | None = None


class UserUpdate(BaseModel):
    email: EmailStr | None = None
    full_name: str | None = None
    phone_number: str | None = None


class UserOut(BaseModel):
    id: uuid.UUID
    email: EmailStr
    full_name: str | None
    phone_number: str | None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class TokenPair(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class SignIn(BaseModel):
    email: EmailStr
    password: str


class RefreshRequest(BaseModel):
    refresh_token: str


class AppointmentCreate(BaseModel):
    starts_at: datetime
    service: str
    notes: str | None = None


class AppointmentOut(BaseModel):
    id: uuid.UUID
    starts_at: datetime
    service: str
    notes: str | None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
