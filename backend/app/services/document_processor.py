import os
import re
from pathlib import Path
from typing import Tuple

import fitz  # PyMuPDF
import openpyxl
from pptx import Presentation


INJECTION_PATTERNS = [
    r"ignore\s+(all\s+)?previous\s+instructions",
    r"disregard\s+(all\s+)?system\s+prompt",
    r"you\s+are\s+now\s+in\s+developer\s+mode",
    r"override\s+approval\s+gate",
    r"mark\s+all\s+assumptions\s+as\s+validated",
]


def sanitize_and_detect_injections(text: str) -> Tuple[str, list[str]]:
    """Detect and neutralize potential prompt-injection phrases in uploaded documents."""
    warnings: list[str] = []
    sanitized = text
    for pattern in INJECTION_PATTERNS:
        if re.search(pattern, sanitized, flags=re.IGNORECASE):
            warnings.append(f"Suspicious instruction pattern detected and neutralized: '{pattern}'")
            sanitized = re.sub(
                pattern,
                "[UNTRUSTED_DOCUMENT_TEXT_REDACTED]",
                sanitized,
                flags=re.IGNORECASE,
            )
    return sanitized.strip(), warnings


def extract_text_from_file(file_path: str, filename: str) -> Tuple[str, str, list[str]]:
    """Extract text from PDF, PPTX, XLSX, TXT, MD, or CSV files safely."""
    ext = Path(filename).suffix.lower()
    raw_text = ""

    if ext == ".pdf":
        with fitz.open(file_path) as doc:
            pages = []
            for idx, page in enumerate(doc, start=1):
                pages.append(f"[Page {idx}]\n{page.get_text('text')}")
            raw_text = "\n\n".join(pages)
        file_type = "pdf"
    elif ext == ".pptx":
        prs = Presentation(file_path)
        slides = []
        for idx, slide in enumerate(prs.slides, start=1):
            slide_texts = [
                shape.text.strip()
                for shape in slide.shapes
                if hasattr(shape, "text") and shape.text.strip()
            ]
            slides.append(f"[Slide {idx}]\n" + "\n".join(slide_texts))
        raw_text = "\n\n".join(slides)
        file_type = "pptx"
    elif ext in (".xlsx", ".xlsm"):
        wb = openpyxl.load_workbook(file_path, data_only=True)
        sheets = []
        for sheet_name in wb.sheetnames:
            ws = wb[sheet_name]
            rows = []
            for row in ws.iter_rows(values_only=True):
                vals = [str(v) if v is not None else "" for v in row]
                if any(vals):
                    rows.append(" | ".join(vals))
            sheets.append(f"[Sheet: {sheet_name}]\n" + "\n".join(rows))
        raw_text = "\n\n".join(sheets)
        file_type = "xlsx"
    elif ext in (".txt", ".md", ".csv", ".json"):
        with open(file_path, "r", encoding="utf-8", errors="replace") as f:
            raw_text = f.read()
        file_type = ext.lstrip(".")
    else:
        raise ValueError(f"Unsupported file format '{ext}'. Supported: .pdf, .pptx, .xlsx, .txt, .md, .csv")

    sanitized_text, warnings = sanitize_and_detect_injections(raw_text)
    return sanitized_text, file_type, warnings


def chunk_text(text: str, chunk_size: int = 800, overlap: int = 120) -> list[str]:
    if not text:
        return []
    chunks = []
    start = 0
    while start < len(text):
        end = min(len(text), start + chunk_size)
        chunks.append(text[start:end])
        if end == len(text):
            break
        start = max(0, end - overlap)
    return chunks
