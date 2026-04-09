from pydantic import BaseModel

class TicketOut(BaseModel):
    id: int
    asset_id: int
    vulnerability_id: int
    severity: str
    title: str
    status: str

    class Config:
        from_attributes = True
