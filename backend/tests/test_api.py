import sys
from pathlib import Path

sys.path.append(
    str(Path(__file__).resolve().parents[1])
)

from fastapi.testclient import TestClient

from src.api.main import app


client = TestClient(app)


response = client.get("/")

print("Status Code:")
print(response.status_code)

print("-" * 60)

print("Response:")
print(response.json())