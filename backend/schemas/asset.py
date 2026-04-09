from pydantic import BaseModel

class AssetCreate(BaseModel):
    name: str
    target: str
    asset_type: str
    criticality: str

class AssetOut(AssetCreate):
    id: int

    class Config:
     from_attributes = True

