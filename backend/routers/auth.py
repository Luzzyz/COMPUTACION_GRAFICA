from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from database import get_db
from models import Usuario
from schemas import Token, UsuarioLogin
from security import create_access_token, verify_password

router = APIRouter(tags=["autenticación"])


@router.post("/login", response_model=Token)
def login(credentials: UsuarioLogin, db: Session = Depends(get_db)) -> Token:
    user = db.scalar(
        select(Usuario).where(Usuario.identificacion == credentials.identificacion)
    )
    unauthorized = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Identificación o contraseña incorrectas, o usuario inactivo.",
        headers={"WWW-Authenticate": "Bearer"},
    )
    if (
        user is None
        or not user.estado
        or not verify_password(credentials.password, user.hashed_password)
    ):
        raise unauthorized

    return Token(access_token=create_access_token(subject=user.identificacion))
