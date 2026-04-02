from pydantic import BaseModel

class UserRegister(BaseModel):
    full_name: str
    mobile: str
    area: str
    password: str

class UserResponse(BaseModel):
    id: int
    full_name: str
    mobile: str
    area: str

    class Config:
        from_attributes = True
