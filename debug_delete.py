import requests
import time

BASE_URL = "http://localhost:8000/api"

def debug_delete_consistency():
    print("--- Debugging Delete Consistency ---")
    
    # 1. Get a user ID (from previous dumps or create one)
    # Let's create a temp user to be safe
    user_payload = {"name": "Delete Tester", "email": f"del_{time.time()}@test.com", "provider": "email"}
    u_res = requests.post(f"{BASE_URL}/users/auth/email/", json=user_payload)
    if u_res.status_code not in [200, 201]:
        print(f"Failed to create user: {u_res.text}")
        return
    
    try:
        user_id = u_res.json().get('id')
    except:
         print(f"Failed to parse user response: {u_res.text}")
         return
    print(f"User ID: {user_id}")
    
    # 2. Create a Journey
    j_payload = {
        "name": "To Be Deleted",
        "spots": [],
        "user_id": user_id,
        "spot_ids": [1] 
    }
    j_res = requests.post(f"{BASE_URL}/journeys/", json=j_payload)
    if j_res.status_code != 201:
        print("Failed to create journey")
        return
    
    journey_id = j_res.json()['id']
    print(f"Created Journey ID: {journey_id}")
    
    # 3. Verify it's in the list
    list_res = requests.get(f"{BASE_URL}/journeys/?userId={user_id}")
    journeys = list_res.json()
    ids = [j['id'] for j in journeys]
    print(f"List before delete: {ids}")
    
    if journey_id not in ids:
        print("❌ Error: Created journey not in list!")
        return
        
    # 4. Delete the Journey
    print(f"Deleting Journey {journey_id}...")
    del_res = requests.delete(f"{BASE_URL}/journeys/{journey_id}/")
    print(f"Delete Status: {del_res.status_code}")
    
    # 5. Verify it's GONE from the list IMMEDIATELY
    list_res_2 = requests.get(f"{BASE_URL}/journeys/?userId={user_id}")
    journeys_2 = list_res_2.json()
    ids_2 = [j['id'] for j in journeys_2]
    print(f"List after delete: {ids_2}")
    
    if journey_id in ids_2:
        print("❌ CRITICAL: Journey still in list after delete!")
    else:
        print("✅ SUCCESS: Journey removed from list.")

if __name__ == "__main__":
    debug_delete_consistency()
