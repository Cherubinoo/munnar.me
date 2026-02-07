import requests
import time
import json

BASE_URL = "http://localhost:8000/api"

def verify_creation():
    print("--- Verifying Journey Creation & Structure ---")
    
    # 1. Create User
    user_payload = {"name": "Vis Tester", "email": f"vis_{time.time()}@test.com", "provider": "email"}
    u_res = requests.post(f"{BASE_URL}/users/auth/email/", json=user_payload)
    if u_res.status_code not in [200, 201]:
        print(f"❌ User create failed: {u_res.text}")
        return
    user_id = u_res.json()['id']
    print(f"User ID: {user_id}")
    
    # 2. Create Journey with Spots
    print("Creating Journey with spots [1, 2]...")
    j_payload = {
        "name": "Visible Trip",
        "start_date": "2025-01-01",
        "end_date": "2025-01-05",
        "user_id": user_id,
        "spot_ids": [1, 2], # Assuming IDs 1 and 2 exist (seeded)
        "status": "planned"
    }
    
    j_res = requests.post(f"{BASE_URL}/journeys/", json=j_payload)
    if j_res.status_code != 201:
        print(f"❌ Create failed: {j_res.text}")
        return
    
    journey_id = j_res.json()['id']
    print(f"✅ Created Journey ID: {journey_id}")
    
    # 3. Fetch List
    print("Fetching Journey List...")
    list_res = requests.get(f"{BASE_URL}/journeys/?userId={user_id}")
    if list_res.status_code != 200:
        print(f"❌ List fetch failed: {list_res.text}")
        return
        
    data = list_res.json()
    journeys = data if isinstance(data, list) else data.get('results', [])
    
    if len(journeys) == 0:
        print("❌ List is empty!")
        return
        
    my_journey = next((j for j in journeys if j['id'] == journey_id), None)
    if not my_journey:
        print("❌ Journey not found in list!")
        return
        
    print("✅ Journey found in list.")
    
    # 4. Check Spots Structure
    spots = my_journey.get('spots', [])
    print(f"Spots count: {len(spots)}")
    
    if len(spots) == 0:
        print("❌ Error: Valid spot_ids were sent but returned spots list is empty.")
    else:
        first_spot = spots[0]
        print("First Spot Structure:", json.dumps(first_spot, indent=2))
        
        if 'spot' in first_spot and 'name' in first_spot['spot']:
            print("✅ Spot structure looks correct (nested 'spot' object found).")
        else:
            print("❌ Spot structure invalid! Missing nested 'spot' data.")

if __name__ == "__main__":
    verify_creation()
