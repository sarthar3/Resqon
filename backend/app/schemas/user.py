from pydantic import BaseModel

class UserCreate(BaseModel):
    name: str
    phone: str
    password: str
    role: str
    rescue_id: str | None = None
    department: str | None = None
