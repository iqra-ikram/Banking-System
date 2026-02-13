"""
Test script for Banking API
Run this after starting the server with: uvicorn main:app --reload
"""

import requests
import json

BASE_URL = "http://localhost:8000"

def test_authenticate():
    """Test the /authenticate endpoint"""
    print("\n=== Testing /authenticate endpoint ===")
    
    # Test with Alice
    payload = {
        "name": "Alice",
        "pin_number": "1234"
    }
    
    response = requests.post(f"{BASE_URL}/authenticate", json=payload)
    print(f"Status Code: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")
    
    return response.status_code == 200

def test_bank_transfer():
    """Test the /bank-transfer endpoint"""
    print("\n=== Testing /bank-transfer endpoint ===")
    
    # Transfer $500 from Alice to Bob
    payload = {
        "sender_name": "Alice",
        "sender_pin": "1234",
        "recipient_name": "Bob",
        "amount": 500.00
    }
    
    response = requests.post(f"{BASE_URL}/bank-transfer", json=payload)
    print(f"Status Code: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")
    
    return response.status_code == 200

def test_authenticate_receiver():
    """Test authenticating as the receiver to verify balance update"""
    print("\n=== Testing /authenticate for receiver (Bob) ===")
    
    payload = {
        "name": "Bob",
        "pin_number": "5678"
    }
    
    response = requests.post(f"{BASE_URL}/authenticate", json=payload)
    print(f"Status Code: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")
    
    return response.status_code == 200

def main():
    print("Banking API Test Script")
    print("=" * 50)
    
    try:
        # Test 1: Authenticate as Alice
        if test_authenticate():
            print("✓ Authentication test passed")
        else:
            print("✗ Authentication test failed")
            return
        
        # Test 2: Transfer money from Alice to Bob
        if test_bank_transfer():
            print("✓ Bank transfer test passed")
        else:
            print("✗ Bank transfer test failed")
            return
        
        # Test 3: Authenticate as Bob to verify the transfer
        if test_authenticate_receiver():
            print("✓ Receiver authentication test passed")
        else:
            print("✗ Receiver authentication test failed")
            return
        
        print("\n" + "=" * 50)
        print("All tests passed! ✓")
        
    except requests.exceptions.ConnectionError:
        print("\n✗ Error: Could not connect to the server.")
        print("Make sure the server is running with: uvicorn main:app --reload")
    except Exception as e:
        print(f"\n✗ Error: {str(e)}")

if __name__ == "__main__":
    main()
