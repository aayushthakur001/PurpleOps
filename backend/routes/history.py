from fastapi import APIRouter,Depends
from database import SessionLocal
from models.scan_history import ScanHistory

router = APIRouter(
 prefix="/history",
 tags=["History"]
)

def get_db():
 db=SessionLocal()
 try:
  yield db
 finally:
  db.close()

@router.get("/")
def history(db=Depends(get_db)):

 return db.query(
  ScanHistory
 ).all()