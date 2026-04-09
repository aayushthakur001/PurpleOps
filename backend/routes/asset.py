# from fastapi import APIRouter, Depends
# from sqlalchemy.orm import Session
# from database import SessionLocal
# from models.asset import Asset
# from schemas.asset import AssetCreate

# router = APIRouter(prefix="/assets", tags=["Assets"])

# def get_db():
#     db = SessionLocal()
#     try:
#         yield db
#     finally:
#         db.close()

# @router.post("/")
# def add_asset(asset: AssetCreate, db: Session = Depends(get_db)):
#     new_asset = Asset(**asset.dict())
#     db.add(new_asset)
#     db.commit()
#     db.refresh(new_asset)
#     return new_asset

# @router.get("/")
# def list_assets(db: Session = Depends(get_db)):
#     return db.query(Asset).all()


from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import SessionLocal
from models.asset import Asset
from schemas.asset import AssetCreate
from auth.auth import get_current_user, require_roles

router = APIRouter(prefix="/assets", tags=["Assets"])

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.post("/", dependencies=[Depends(require_roles("Admin", "Analyst"))])
def add_asset(asset: AssetCreate, db: Session = Depends(get_db)):
    new_asset = Asset(**asset.dict())
    db.add(new_asset)
    db.commit()
    db.refresh(new_asset)
    return new_asset

@router.get("/", dependencies=[Depends(require_roles("Admin", "Analyst", "Viewer"))])
def list_assets(db: Session = Depends(get_db)):
    return db.query(Asset).all()