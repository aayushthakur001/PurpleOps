# from fastapi import Depends, HTTPException
# from sqlalchemy.orm import Session
# from database import SessionLocal
# from models.user import User

# def get_db():
#     db = SessionLocal()
#     try:
#         yield db
#     finally:
#         db.close()

# def get_current_user(username: str, db: Session = Depends(get_db)):
#     user = db.query(User).filter(User.username == username).first()
#     if not user:
#         raise HTTPException(status_code=401, detail="Invalid user")
#     return user

# def require_role(required_roles: list):
#     def role_checker(user=Depends(get_current_user)):
#         if user.role not in required_roles:
#             raise HTTPException(status_code=403, detail="Access denied")
#         return user
#     return role_checker


from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from database import SessionLocal
from models.user import User
from auth.jwt_handler import decode_token

bearer_scheme = HTTPBearer()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    db: Session = Depends(get_db)
):
    token = credentials.credentials
    username = decode_token(token)

    if not username:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token"
        )

    user = db.query(User).filter(User.username == username).first()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found"
        )

    return user

def require_roles(*roles):
    def checker(current_user: User = Depends(get_current_user)):
        if current_user.role not in roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Access denied. Required roles: {list(roles)}"
            )
        return current_user
    return checker

# Ready-to-use role dependencies
AdminOnly       = Depends(require_roles("Admin"))
AdminOrAnalyst  = Depends(require_roles("Admin", "Analyst"))
AllRoles        = Depends(require_roles("Admin", "Analyst", "Viewer"))