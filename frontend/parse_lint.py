
import json

try:
    with open('lint_final.json', 'r', encoding='utf-8') as f:
        data = json.load(f)

    errors = []
    print("Errors Found:")
    for file_result in data:
        if file_result.get('errorCount', 0) > 0:
            for msg in file_result['messages']:
                if msg['severity'] == 2:
                    print(f"{file_result['filePath']} : Line {msg['line']} : {msg['message']}")

    
except Exception as e:
    print(f"Error parsing JSON: {e}")
