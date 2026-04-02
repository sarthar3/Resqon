import requests

# Updated API endpoints to include the correct prefix
url = "http://127.0.0.1:8000/api/auth/register"
payload = {
    "name": "Test User",
    "phone": "1234567890",
    "password": "password123",
    "role": "citizen"
}
response = requests.post(url, json=payload)
print("Registration Response:", response.status_code, response.text)

url = "http://127.0.0.1:8000/api/auth/login"
payload = {
    "phone": "1234567890",
    "password": "password123"
}
response = requests.post(url, json=payload)
print("Login Response:", response.status_code, response.text)

def test_registration():
    url = "http://127.0.0.1:8000/api/auth/register"
    payload = {
        "name": "Test User",
        "phone": "1234567890",
        "password": "password123",
        "role": "citizen"
    }
    response = requests.post(url, json=payload)
    print("Registration Response:", response.status_code, response.text)

def test_login():
    url = "http://127.0.0.1:8000/api/auth/login"
    payload = {
        "phone": "1234567890",
        "password": "password123"
    }
    response = requests.post(url, json=payload)
    print("Login Response:", response.status_code, response.text)

if __name__ == "__main__":
    print("Testing Registration...")
    test_registration()

    print("\nTesting Login...")
    test_login()