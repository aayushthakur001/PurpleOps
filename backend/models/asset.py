from sqlalchemy import Column, Integer, String
from database import Base

class Asset(Base):
    __tablename__ = "assets"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    target = Column(String, unique=True, index=True)  # IP or URL
    asset_type = Column(String)  # Web, Server, DB
    criticality = Column(String)  # High, Medium, Low