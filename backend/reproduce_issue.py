import requests
import json

BASE_URL = "http://localhost:8000"

def test_auth(name, pin):
    print(f"Testing auth for {name} with PIN {pin}...")
    try:
        response = requests.post(
            f"{BASE_URL}/authenticate", 
            json={"name": name, "pin_number": pin}
        )
        print(f"Status: {response.status_code}")
        print(f"Response: {response.text}")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    # Test correct credentials
    test_auth("Alice", "1234")
    
    # Test lowercase
    test_auth("alice", "1234")
    
    # Test wrong PIN
    test_auth("Alice", "0000")
