from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import SessionLocal
from models.ticket import Ticket

# ADD this import
from auth.auth import require_roles

router = APIRouter(prefix="/tickets", tags=["Tickets"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.get("/", dependencies=[Depends(require_roles("Admin", "Analyst", "Viewer"))])
def list_tickets(db: Session = Depends(get_db)):
    return db.query(Ticket).all()


@router.put("/{ticket_id}/status", dependencies=[Depends(require_roles("Admin", "Analyst"))])
def update_ticket(ticket_id: int, status: str, db: Session = Depends(get_db)):
    ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()
    if not ticket:
        return {"error": "Ticket not found"}
    ticket.status = status
    db.commit()
    return {"message": "Ticket status updated"}