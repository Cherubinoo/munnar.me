import requests
import json

BASE_URL = 'http://127.0.0.1:8000/api'

def test_services_api():
    print("1. Fetching current content...")
    try:
        r = requests.get(f'{BASE_URL}/content/')
        if r.status_code != 200:
            print(f"Failed to get content: {r.status_code}")
            return
        
        content = r.json()
        services = content.get('services', {})
        items = services.get('items', [])
        print(f"Current services items count: {len(items)}")

        # 2. Update content
        print("\n2. Updating content (adding a test service)...")
        
        if 'services' not in content:
            content['services'] = {}
        
        new_item = {
            "id": 8888,
            "title": "API Test Service",
            "icon": "🧪",
            "desc": "Created by verification script"
        }
        
        if 'items' not in content['services']:
            content['services']['items'] = []
            
        content['services']['items'].append(new_item)
        
        r = requests.put(f'{BASE_URL}/content/', json=content)
        print(f"PUT Status: {r.status_code}")
        
        if r.status_code != 200:
            print(f"Failed update: {r.text}")
            return

        # 3. Verify persistence
        print("\n3. Verifying persistence...")
        r = requests.get(f'{BASE_URL}/content/')
        new_content = r.json()
        new_items = new_content.get('services', {}).get('items', [])
        print(f"New services items count: {len(new_items)}")
        
        found = any(item['id'] == 8888 for item in new_items)
        if found:
            print("SUCCESS: Test service persisted!")
        else:
            print("FAILURE: Test service NOT found!")

    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    test_services_api()
