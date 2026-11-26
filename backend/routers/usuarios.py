from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from database import get_db
from models import Usuario
from schemas import (
    UsuarioCreate,
    UsuarioEstadoUpdate,
    UsuarioResponse,
    UsuarioUpdate,
)
from security import hash_password

router = APIRouter(prefix="/usuarios", tags=["usuarios"])


def get_usuario_or_404(identificacion: str, db: Session) -> Usuario:
    user = db.get(Usuario, identificacion)
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Usuario no encontrado.",
        )
    return user


@router.post(
    "",
    response_model=UsuarioResponse,
    status_code=status.HTTP_201_CREATED,
)
def crear_usuario(user_data: UsuarioCreate, db: Session = Depends(get_db)) -> Usuario:
    user = Usuario(
        identificacion=user_data.identificacion,
        nombre=user_data.nombre,
        apellido=user_data.apellido,
        email=user_data.email,
        cargo=user_data.cargo,
        telefono=user_data.telefono,
        nombre_usuario=user_data.nombre_usuario,
        hashed_password=hash_password(user_data.password),
    )
    db.add(user)
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="La identificación o el nombre de usuario ya existe.",
        ) from exc
    db.refresh(user)
    return user


@router.get("", response_model=list[UsuarioResponse])
def listar_usuarios(db: Session = Depends(get_db)) -> list[Usuario]:
    return list(db.scalars(select(Usuario).order_by(Usuario.identificacion)).all())


@router.get("/{id}", response_model=UsuarioResponse)
def obtener_usuario(id: str, db: Session = Depends(get_db)) -> Usuario:
    return get_usuario_or_404(id, db)


@router.put("/{id}", response_model=UsuarioResponse)
def actualizar_usuario(
    id: str, user_data: UsuarioUpdate, db: Session = Depends(get_db)
) -> Usuario:
    user = get_usuario_or_404(id, db)
    changes = user_data.model_dump(exclude_unset=True)
    password = changes.pop("password", None)
    for field, value in changes.items():
        setattr(user, field, value)
    if password is not None:
        user.hashed_password = hash_password(password)

    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="El nombre de usuario ya existe.",
        ) from exc
    db.refresh(user)
    return user


@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def eliminar_usuario(id: str, db: Session = Depends(get_db)) -> Response:
    user = get_usuario_or_404(id, db)
    db.delete(user)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.patch("/{id}/estado", response_model=UsuarioResponse)
def actualizar_estado(
    id: str, estado_data: UsuarioEstadoUpdate, db: Session = Depends(get_db)
) -> Usuario:
    user = get_usuario_or_404(id, db)
    user.estado = estado_data.estado
    db.commit()
    db.refresh(user)
    return user
