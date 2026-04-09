# from jose import jwt
# from datetime import datetime, timedelta

# SECRET_KEY = "vulnguard_secret"
# ALGORITHM = "HS256"

# def create_token(username: str):

#     expire = datetime.utcnow() + timedelta(hours=2)

#     payload = {
#         "sub": username,
#         "exp": expire
#     }

#     token = jwt.encode(
#         payload,
#         SECRET_KEY,
#         algorithm=ALGORITHM
#     )

#     return token

#//////////////////////////////////////////////////////////////////////////

# from jose import jwt, JWTError
# from datetime import datetime, timedelta

# SECRET_KEY = "vulnguard_secret"
# ALGORITHM = "HS256"

# def create_token(username: str):
#     expire = datetime.utcnow() + timedelta(hours=2)
#     payload = {"sub": username, "exp": expire}
#     return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)

# def decode_token(token: str):
#     try:
#         payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
#         return payload.get("sub")
#     except JWTError:
#         return None


# /////////////////////////////////////////////////////////////////////////////////////


from jose import jwt, JWTError
from datetime import datetime, timedelta
from core.config import SECRET_KEY, ALGORITHM, ACCESS_TOKEN_EXPIRE_HOURS

from fastapi import Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from database import SessionLocal
from models.user import User

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")

def create_token(username: str):
    expire = datetime.utcnow() + timedelta(hours=ACCESS_TOKEN_EXPIRE_HOURS)
    payload = {"sub": username, "exp": expire}
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)

def decode_token(token: str):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload.get("sub")
    except JWTError:
        return None

def get_current_user(token: str = Depends(oauth2_scheme)):
    db = SessionLocal()
    try:
        username = decode_token(token)
        if not username:
            raise HTTPException(status_code=401, detail="Invalid token")
        user = db.query(User).filter(User.username == username).first()
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    finally:
        db.close()