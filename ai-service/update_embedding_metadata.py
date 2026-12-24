import json
from pathlib import Path

FILE_PATH = Path(__file__).parent / "embeddings.json"

CATEGORY_MAPPING = {
    "SmartBank_Digital_Security_and_Fraud_Policy.pdf": "security",
    "SmartBank_Personal_Loan_Policy.pdf": "personal_loan",
    "SmartBank_Savings_Account_Policy.pdf": "savings"
}

with open(FILE_PATH, "r", encoding="utf-8") as file:
    chunks = json.load(file)

for chunk in chunks:
    chunk["category"] = CATEGORY_MAPPING.get(
        chunk["source"],
        "general"
    )

with open(FILE_PATH, "w", encoding="utf-8") as file:
    json.dump(chunks, file, ensure_ascii=False)

print("Metadata updated successfully!")
print("Total chunks:", len(chunks))

for category in CATEGORY_MAPPING.values():
    count = sum(1 for chunk in chunks if chunk["category"] == category)
    print(category, ":", count)