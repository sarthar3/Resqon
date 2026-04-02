from pydantic import BaseModel, Field

class RegisterRequest(BaseModel):
    name: str
    area: str
    mobile: str

class LoginRequest(BaseModel):
    mobile: str
