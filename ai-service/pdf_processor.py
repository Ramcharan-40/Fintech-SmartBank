
from pathlib import Path
from pypdf import PdfReader


DOCUMENTS_DIR = Path(__file__).parent / "documents"


def extract_text_from_pdf(file_path):

    reader = PdfReader(file_path)

    extracted_pages = []

    for page_number, page in enumerate(reader.pages, start=1):

        text = page.extract_text()

        if text and text.strip():

            extracted_pages.append({
                "page": page_number,
                "text": text
            })

    return extracted_pages


def chunk_text(text, chunk_size=800, overlap=100):

    words = text.split()

    chunks = []

    start = 0

    while start < len(words):

        end = start + chunk_size

        chunk = " ".join(words[start:end])

        chunks.append(chunk)

        start += chunk_size - overlap

    return chunks


def process_pdf(file_path):

    pages = extract_text_from_pdf(file_path)

    all_chunks = []

    filename = Path(file_path).name

    if "Savings_Account" in filename:
        category = "savings"

    elif "Personal_Loan" in filename:
        category = "personal_loan"

    elif "Digital_Security" in filename:
        category = "security"

    else:
        category = "general"

    for page in pages:

        chunks = chunk_text(page["text"])

        for index, chunk in enumerate(chunks):

            all_chunks.append({
                "source": filename,
                "category": category,
                "page": page["page"],
                "chunk_id": index,
                "text": chunk
            })

    return all_chunks

    pages = extract_text_from_pdf(file_path)

    all_chunks = []

    for page in pages:

        chunks = chunk_text(page["text"])

        for index, chunk in enumerate(chunks):

            all_chunks.append({
                "source": Path(file_path).name,
                "page": page["page"],
                "chunk_id": index,
                "text": chunk
            })

    return all_chunks


def process_all_pdfs():

    all_chunks = []

    pdf_files = list(DOCUMENTS_DIR.glob("*.pdf"))

    if not pdf_files:
        raise FileNotFoundError(
            f"No PDF files found in {DOCUMENTS_DIR}"
        )

    for pdf_file in pdf_files:

        print(f"\nProcessing: {pdf_file.name}")

        chunks = process_pdf(pdf_file)

        print(f"Chunks created: {len(chunks)}")

        all_chunks.extend(chunks)

    return all_chunks

if __name__ == "__main__":
    chunks = process_all_pdfs()

    print("\nChecking category metadata:\n")

    for chunk in chunks[:5]:
        print("Source:", chunk["source"])
        print("Category:", chunk["category"])
        print("Page:", chunk["page"])
        print("-" * 40)
