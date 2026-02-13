import requests
import json
import time

BASE_URL = "http://localhost:8000"

def test_registration():
    print("\n--- Testing Registration ---")
    new_user = {
        "name": "David",
        "pin_number": "9999",
        "initial_deposit": 100.0
    }
    try:
        response = requests.post(f"{BASE_URL}/register", json=new_user)
        print(f"Register Status: {response.status_code}")
        print(f"Register Response: {response.json()}")
        
        if response.status_code == 200:
            print("✅ Registration successful")
        else:
            print("❌ Registration failed")
    except Exception as e:
        print(f"❌ Error: {e}")

def test_transaction_history():
    print("\n--- Testing Transaction History ---")
    # 1. Transfer from Alice to David
    transfer_data = {
        "sender_name": "Alice",
        "sender_pin": "1234",
        "recipient_name": "David",
        "amount": 50.0
    }
    
    try:
        # Perform transfer
        print("Performing transfer...")
        transfer_res = requests.post(f"{BASE_URL}/bank-transfer", json=transfer_data)
        print(f"Transfer Status: {transfer_res.status_code}")
        
        if transfer_res.status_code == 200:
            print("✅ Transfer successful")
            
            # 2. Check Alice's history (should have outgoing)
            print("\nChecking Alice's history...")
            alice_hist = requests.get(f"{BASE_URL}/transactions/Alice")
            print(f"Alice History: {json.dumps(alice_hist.json(), indent=2)}")
            
            # 3. Check David's history (should have incoming)
            print("\nChecking David's history...")
            david_hist = requests.get(f"{BASE_URL}/transactions/David")
            print(f"David History: {json.dumps(david_hist.json(), indent=2)}")
            
        else:
            print(f"❌ Transfer failed: {transfer_res.text}")
            
    except Exception as e:
        print(f"❌ Error: {e}")

if __name__ == "__main__":
    # Wait a bit for server to reload if needed
    time.sleep(2)
    test_registration()
    test_transaction_history()
