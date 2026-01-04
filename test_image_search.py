import sys
import os

# Add src to path
sys.path.append(os.path.join(os.getcwd(), 'src'))

from search_backends import search_images

print("Testing image search...")
results = search_images("Apple labor violation", max_results=2)

if results:
    print(f"SUCCESS: Found {len(results)} images")
    for r in results:
        print(f"- {r['image_url']}")
else:
    print("FAILURE: No images found")
