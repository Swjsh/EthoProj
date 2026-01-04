
import sys
import os
import json

# Add src to path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), 'src')))

from template_generator import generate_template_assessment

def verify_nestle_ratings():
    print("Verifying Nestle Template External Ratings...")
    data = generate_template_assessment("Nestle")
    
    ratings = data.get("external_ratings", {})
    
    # Validation checks
    checks = {
        "CDP Score": ratings.get("cdp_score") == "C-",
        "SBTi Status": ratings.get("sbti_status") == "Committed",
        "KnowTheChain": ratings.get("know_the_chain_score") == 45,
        "CHRB Score": ratings.get("chrb_score") == 30.5
    }
    
    all_passed = True
    for label, passed in checks.items():
        status = "✅ PASS" if passed else "❌ FAIL"
        print(f"{status} - {label}: {ratings.get(label.lower().replace(' ', '_').replace('score', 'score').replace('status', 'status') if 'Score' not in label else 'cdp_score' if 'CDP' in label else 'chrb_score')}")
        if not passed:
            all_passed = False
            
    if all_passed:
        print("\nSUCCESS: All external ratings correctly populated in template.")
        sys.exit(0)
    else:
        print("\nFAILURE: Some ratings mismatch.")
        sys.exit(1)

if __name__ == "__main__":
    verify_nestle_ratings()
