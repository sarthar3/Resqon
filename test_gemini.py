import requests
import json

payload = {
    'message': 'What are the best practices for managing a high-priority accident scene?',
    'context': 'emergency_response'
}

try:
    r = requests.post('http://127.0.0.1:8001/api/llm/chat', json=payload)
    data = r.json()
    print(f"Status: {r.status_code}")
    print(f"Model: {data.get('model')}")
    print(f"\nResponse:\n{data.get('response')}")
except Exception as e:
    print(f"Error: {e}")
