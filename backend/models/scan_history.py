from sqlalchemy import Column,Integer,String,DateTime
from database import Base
from datetime import datetime

class ScanHistory(Base):

    __tablename__="scan_history"

    id = Column(Integer,primary_key=True,index=True)

    asset_id = Column(Integer)

    total_vulns = Column(Integer)

    critical = Column(Integer)

    high = Column(Integer)

    medium = Column(Integer)

    low = Column(Integer)

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )