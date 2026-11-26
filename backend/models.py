from enum import Enum as PyEnum

from sqlalchemy import Enum, String, text
from sqlalchemy.orm import Mapped, mapped_column

from database import Base


class Cargo(PyEnum):
    DOCTOR = "Doctor"
    ESPECIALISTA = "Especialista"
    ADMINISTRATIVO = "Administrativo"


class Usuario(Base):
    __tablename__ = "usuarios"

    identificacion: Mapped[str] = mapped_column(String(20), primary_key=True)
    nombre: Mapped[str] = mapped_column(String(100), nullable=False)
    apellido: Mapped[str] = mapped_column(String(100), nullable=False)
    email: Mapped[str] = mapped_column(String(255), nullable=False)
    cargo: Mapped[Cargo] = mapped_column(
        Enum(
            Cargo,
            name="cargo_enum",
            values_callable=lambda cargos: [cargo.value for cargo in cargos],
        ),
        nullable=False,
    )
    telefono: Mapped[str | None] = mapped_column(String(20), nullable=True)
    nombre_usuario: Mapped[str] = mapped_column(
        String(50), nullable=False, unique=True
    )
    hashed_password: Mapped[str] = mapped_column(
        "password", String(255), nullable=False
    )
    estado: Mapped[bool] = mapped_column(
        nullable=False, default=True, server_default=text("1")
    )
