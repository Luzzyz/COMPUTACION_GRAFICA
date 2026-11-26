from pydantic import BaseModel, ConfigDict, Field

from models import Cargo


class UsuarioCreate(BaseModel):
    identificacion: str = Field(min_length=1, max_length=20)
    nombre: str = Field(min_length=1, max_length=100)
    apellido: str = Field(min_length=1, max_length=100)
    email: str = Field(min_length=1, max_length=255)
    cargo: Cargo
    telefono: str | None = Field(default=None, max_length=20)
    nombre_usuario: str = Field(min_length=1, max_length=50)
    password: str = Field(min_length=8, max_length=72)


class UsuarioUpdate(BaseModel):
    nombre: str | None = Field(default=None, min_length=1, max_length=100)
    apellido: str | None = Field(default=None, min_length=1, max_length=100)
    email: str | None = Field(default=None, min_length=1, max_length=255)
    cargo: Cargo | None = None
    telefono: str | None = Field(default=None, max_length=20)
    nombre_usuario: str | None = Field(default=None, min_length=1, max_length=50)
    password: str | None = Field(default=None, min_length=8, max_length=72)
    estado: bool | None = None


class UsuarioEstadoUpdate(BaseModel):
    estado: bool


class UsuarioResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    identificacion: str
    nombre: str
    apellido: str
    email: str
    cargo: Cargo
    telefono: str | None
    nombre_usuario: str
    estado: bool


class UsuarioLogin(BaseModel):
    identificacion: str
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class TokenData(BaseModel):
    subject: str
