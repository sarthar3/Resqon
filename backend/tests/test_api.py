import os
import time

# force the in-memory database before any database code runs
os.environ['DATABASE_URL'] = 'sqlite:///:memory:'

from fastapi.testclient import TestClient
from app.main import app
from app.database import Base, engine

# recreate schema in memory (engine uses StaticPool now)
Base.metadata.create_all(bind=engine)

client = TestClient(app)


def create_user(phone=None, name="Test", password="pass"):
    """Register a new user and return (phone, token)."""
    if phone is None:
        phone = f"{int(time.time() * 1000)}"
    r = client.post('/auth/register', json={"name": name, "phone": phone, "password": password})
    assert r.status_code == 200
    data = r.json()
    return phone, data['access_token']


def login(phone, password="pass"):
    r = client.post('/auth/login', json={"phone": phone, "password": password})
    assert r.status_code == 200
    return r.json()['access_token']

def test_root():
    r = client.get('/')
    assert r.status_code == 200
    assert r.json()['message'] == 'RESQON backend running'


def test_register_and_login():
    # register then login with the same credentials
    phone, token = create_user()
    assert token

    # login explicitly to verify endpoint
    login_token = login(phone)
    assert login_token


def test_sos_endpoints():
    # register/login a fresh user and obtain token
    phone, token = create_user(name="SOS Tester")
    headers={"Authorization":f"Bearer {token}"}

    # create sos with explicit coordinates
    r2 = client.post('/sos/create', headers=headers, json={"lat":10.0,"lng":20.0})
    assert r2.status_code == 200
    sos = r2.json()
    assert sos['status']=='pending'
    assert sos['lat'] == 10.0 and sos['lng'] == 20.0
    # update status
    r3 = client.put(f"/sos/{sos['id']}/status?status=in_progress", headers=headers)
    assert r3.status_code == 200
    # list
    r4 = client.get('/sos/', headers=headers)
    assert r4.status_code == 200
    assert isinstance(r4.json(), list)
    # fetch individual record
    r5 = client.get(f"/sos/{sos['id']}", headers=headers)
    assert r5.status_code == 200
    assert r5.json()['id'] == sos['id']


def test_team_api_admin():
    # register a user and verify non-admin cannot access teams
    phone, token = create_user(name="Team Tester")
    headers={"Authorization":f"Bearer {token}"}
    r2 = client.get('/teams/', headers=headers)
    assert r2.status_code == 403

    # make the user an admin directly in the DB and re-login to refresh token
    from app.database import SessionLocal
    from app.models.user import User
    db = SessionLocal()
    u = db.query(User).filter(User.phone==phone).first()
    u.role='admin'
    db.commit()
    db.close()

    # obtain new token reflecting admin role
    new_token = login(phone)
    headers = {"Authorization": f"Bearer {new_token}"}

    r3 = client.get('/teams/', headers=headers)
    assert r3.status_code == 200

