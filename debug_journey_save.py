import requests
import json
import datetime

BASE_URL = "http://localhost:8000/api"

def debug_save():
    print("--- Debugging Journey Save ---")
    
    # 1. Create a valid user first to get a REAL ID
    user_payload = {
        "name": "Debug User",
        "email": f"debug_{datetime.datetime.now().timestamp()}@example.com",
        "provider": "email"
    }
    
    # Create User
    try:
        res = requests.post(f"{BASE_URL}/users/auth/email/", json=user_payload)
        if res.status_code in [200, 201]:
            user = res.json()
            real_id = user['id']
            print(f"✅ Created/Found User with Real ID: {real_id}")
        else:
            print(f"❌ Failed to create user: {res.text}")
            return
    except Exception as e:
        print(f"❌ Connection Error creating user: {e}")
        return

    # 2. Try to create Journey with VALID User ID
    print(f"\n[Test 1] Creating Journey with Valid User ID: {real_id}")
    journey_payload_valid = {
        "name": "Valid Journey",
        "start_date": "2024-05-01",
        "end_date": "2024-05-05",
        "status": "planned",
        "user_id": real_id,
        "spot_ids": [1, 2] # Assuming these exist from seed
    }
    
    try:
        res = requests.post(f"{BASE_URL}/journeys/", json=journey_payload_valid)
        if res.status_code == 201:
            print("✅ Success: Journey created with valid ID.")
        else:
            print(f"❌ Failed (Unexpected): {res.status_code} - {res.text}")
    except Exception as e:
        print(f"❌ Exception: {e}")

    # 3. Try to create Journey with FAKE/MOCK User ID (Simulator Frontend Stale State)
    fake_id = 99999999 # Likely not in DB
    print(f"\n[Test 2] Creating Journey with Fake User ID: {fake_id}")
    journey_payload_invalid = {
        "name": "Invalid User Journey",
        "start_date": "2024-05-01",
        "end_date": "2024-05-05",
        "status": "planned",
        "user_id": fake_id,
        "spot_ids": [1, 2]
    }
    
    try:
        res = requests.post(f"{BASE_URL}/journeys/", json=journey_payload_invalid)
        if res.status_code == 400:
            print(f"✅ Caught Expected Error: {res.status_code}")
            print(f"   Response: {res.text}")
            if "Invalid pk" in res.text or "object does not exist" in res.text:
                print("   -> CONFIRMED: Invalid User ID causes 400 Error.")
        elif res.status_code == 201:
            print("⚠️ Warning: It actually succeeded? (Did not expect this for fake ID)")
        else:
            print(f"❌ Failed with code: {res.status_code} - {res.text}")
    except Exception as e:
        print(f"❌ Exception: {e}")

if __name__ == "__main__":
    debug_save()
