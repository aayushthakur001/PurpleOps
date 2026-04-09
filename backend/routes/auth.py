from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import SessionLocal
from models.user import User

from auth.security import verify_password, hash_password
from auth.jwt_handler import create_token, get_current_user

router = APIRouter(prefix="/auth", tags=["Auth"])

def get_db():

    db = SessionLocal()

    try:
        yield db

    finally:
        db.close()


@router.post("/register")
def register(username:str,password:str,role:str,db:Session=Depends(get_db)):

    user = User(
        username=username,
        password_hash=hash_password(password),
        role=role
    )

    db.add(user)
    db.commit()

    return {"message":"User created"}


@router.post("/login")
def login(username:str,password:str,db:Session=Depends(get_db)):

    user = db.query(User).filter(
        User.username==username
    ).first()

    if not user:
        raise HTTPException(401,"Invalid user")

    if not verify_password(
        password,
        user.password_hash
    ):
        raise HTTPException(401,"Wrong password")

    token = create_token(user.username)

    return {
        "access_token":token,
        "token_type":"bearer"
    }

@router.get("/me")
def get_me(current_user = Depends(get_current_user)):
    return {"username": current_user.username, "role": current_user.role}