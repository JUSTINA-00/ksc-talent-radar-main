"""
Row 7 — Resume text extraction.
Given a resume file path (PDF or DOCX), return raw text.
"""

from pathlib import Path


def extract_text(file_path: str) -> str:
    path = Path(file_path)
    suffix = path.suffix.lower()

    if suffix == ".pdf":
        return _extract_pdf(path)
    elif suffix == ".docx":
        return _extract_docx(path)
    else:
        raise ValueError(f"Unsupported file type: {suffix} (only .pdf and .docx supported)")


def _extract_pdf(path: Path) -> str:
    import pdfplumber

    text_chunks = []
    with pdfplumber.open(path) as pdf:
        for page in pdf.pages:
            page_text = page.extract_text()
            if page_text:
                text_chunks.append(page_text)
    return "\n".join(text_chunks)


def _extract_docx(path: Path) -> str:
    import docx

    doc = docx.Document(path)
    paragraphs = [p.text for p in doc.paragraphs if p.text.strip()]

    # Tables often hold skills/experience in resumes — grab those too.
    for table in doc.tables:
        for row in table.rows:
            row_text = " | ".join(cell.text.strip() for cell in row.cells if cell.text.strip())
            if row_text:
                paragraphs.append(row_text)

    return "\n".join(paragraphs)


if __name__ == "__main__":
    import sys

    if len(sys.argv) != 2:
        print("Usage: python extract_text.py <path_to_resume.pdf_or_docx>")
        sys.exit(1)

    text = extract_text(sys.argv[1])
    print(f"--- Extracted {len(text)} characters ---\n")
    print(text[:2000])
