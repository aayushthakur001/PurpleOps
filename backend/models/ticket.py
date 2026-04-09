from sqlalchemy import Column, Integer, String
from database import Base

class Ticket(Base):
    __tablename__ = "tickets"

    id = Column(Integer, primary_key=True, index=True)
    asset_id = Column(Integer)
    vulnerability_id = Column(Integer)
    severity = Column(String)      # Critical / High
    title = Column(String)
    status = Column(String, default="Open")  # Open / In-Progress / Closed
