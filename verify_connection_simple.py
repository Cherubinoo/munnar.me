import requests
import json
import sys

BASE_URL = "http://localhost:8000/api"

def test_connection():
    print("Testing Backend Connection...")
    
    # 1. Test Spots Endpoint (Public)
    try:
        response = requests.get(f"{BASE_URL}/spots/")
        if response.status_code == 200:
            print("✅ Spots Endpoint: OK")
            spots = response.json()
            # Handle pagination result or direct list
            results = spots.get('results', spots) if isinstance(spots, dict) else spots
            print(f"   Found {len(results)} spots.")
        else:
            print(f"❌ Spots Endpoint: FAILED ({response.status_code})")
            return False
    except Exception as e:
        print(f"❌ Connection Failed: {e}")
        return False

    # 2. Test Content Endpoint (Public)
    try:
        response = requests.get(f"{BASE_URL}/content/home/")
        if response.status_code == 200:
            print("✅ Home Body Endpoint: OK")
        else:
            print(f"❌ Home Body Endpoint: FAILED ({response.status_code})")
            return False
    except Exception as e:
        pass

    print("\nConnection Verification Complete.")
    return True

if __name__ == "__main__":
    success = test_connection()
    if not success:
        sys.exit(1)
