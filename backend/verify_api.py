import requests
import json

BASE_URL = 'http://127.0.0.1:8000/api'

def test_api():
    print("1. Fetching current content...")
    try:
        r = requests.get(f'{BASE_URL}/content/')
        print(f"GET Status: {r.status_code}")
        if r.status_code != 200:
            print("Failed to get content")
            return
        
        content = r.json()
        print("Current content keys:", content.keys())
        journey_pkgs = content.get('journey', {}).get('packages', [])
        print(f"Current packages count: {len(journey_pkgs)}")

        # 2. Update content
        print("\n2. Updating content (adding a test package)...")
        if 'journey' not in content:
            content['journey'] = {}
        
        # Add a test package
        new_pkg = {
            "id": 9999,
            "title": "API Test Package",
            "desc": "Created by verification script",
            "spots": []
        }
        
        if 'packages' not in content['journey']:
            content['journey']['packages'] = []
            
        content['journey']['packages'].append(new_pkg)
        
        r = requests.put(f'{BASE_URL}/content/', json=content)
        print(f"PUT Status: {r.status_code}")
        
        # 3. Verify persistence
        print("\n3. Verifying persistence...")
        r = requests.get(f'{BASE_URL}/content/')
        new_content = r.json()
        new_pkgs = new_content.get('journey', {}).get('packages', [])
        print(f"New packages count: {len(new_pkgs)}")
        
        found = any(p['id'] == 9999 for p in new_pkgs)
        if found:
            print("SUCCESS: Test package persisted!")
        else:
            print("FAILURE: Test package NOT found!")

    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    test_api()
