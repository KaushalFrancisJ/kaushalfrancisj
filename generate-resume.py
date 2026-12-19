"""Generate the public, phone-redacted résumé using only Python's standard library."""
from pathlib import Path
from textwrap import wrap

commands = []
y = 790


def escape(value):
    return value.replace('\\', '\\\\').replace('(', '\\(').replace(')', '\\)')


def line(value, size=10, bold=False, color='0.18 0.21 0.30', x=48, leading=15):
    global y
    font = 'F2' if bold else 'F1'
    commands.append(f'BT /{font} {size} Tf {color} rg 1 0 0 1 {x} {y} Tm ({escape(value)}) Tj ET')
    y -= leading


def section(title):
    global y
    y -= 10
    line(title.upper(), 11, True, '0.32 0.24 0.65', leading=9)
    commands.append(f'0.78 0.76 0.88 RG 0.6 w 48 {y} m 547 {y} l S')
    y -= 16


def paragraph(value):
    for part in wrap(value, width=91):
        line(part, leading=14)


line('Kaushal Francis J', 27, True, '0.13 0.10 0.28', leading=29)
line('Senior Associate | Software Engineer', 14, True, '0.32 0.24 0.65', leading=20)
line('jkfrancis2003@gmail.com | github.com/KaushalFrancisJ', 10, leading=15)
line('linkedin.com/in/kaushalfrancisj', 10, leading=15)
section('Profile')
paragraph('Full-stack software engineer building AI retrieval systems, APIs, data pipelines and LLM evaluation workflows.')
section('Experience')
line('Senior Associate (promoted from Software Engineer)', 12, True)
line('Payday Suite - 4i Apps Solutions | April 2025 - Present', 10, color='0.32 0.24 0.65')
paragraph('Improved production RAG chatbot response accuracy by 40% through contextual metadata and similarity scoring improvements.')
paragraph('Built document ingestion into PgVector using AWS Bedrock Titan embeddings and an LLM evaluation harness for faithfulness and answer relevancy.')
paragraph('Designed asynchronous processing with AWS SQS and Lambda. Owned full-stack modules using Next.js, Node.js, Express.js and MySQL.')
section('Selected projects')
line('Complete Job Applier Suite', 11, True)
paragraph('LangGraph workflow for job discovery, role evaluation, review and fact-checked LaTeX resume tailoring. Python, LangChain, Playwright.')
line('RAG Pipeline with Custom LLM Evaluation', 11, True)
paragraph('Built PDF ingestion, chunking and FAISS retrieval with Groq generation and structured evaluation. Python, Streamlit.')
line('HabitFlow API', 11, True)
paragraph('Built a timezone-aware habit tracking API with TypeScript, Express, MySQL and Redis caching.')
section('Skills')
paragraph('Python, TypeScript, JavaScript, SQL, LangGraph, LangChain, RAG, PgVector, FAISS, Node.js, FastAPI, React, Next.js, AWS, Docker, PostgreSQL, MySQL, Redis.')
section('Education')
line('B.Tech, Computer Science (Cyber Physical Systems)', 11, True)
line('Vellore Institute of Technology, Chennai | 2021 - 2025')
assert y > 35, f'Page overflow: {y}'

stream = '\n'.join(commands).encode('ascii')
objects = [
    b'<< /Type /Catalog /Pages 2 0 R >>',
    b'<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    b'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>',
    b'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    b'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>',
    b'<< /Length ' + str(len(stream)).encode() + b' >>\nstream\n' + stream + b'\nendstream',
]
pdf = bytearray(b'%PDF-1.4\n%\xe2\xe3\xcf\xd3\n')
offsets = [0]
for number, obj in enumerate(objects, 1):
    offsets.append(len(pdf))
    pdf.extend(f'{number} 0 obj\n'.encode() + obj + b'\nendobj\n')
xref = len(pdf)
pdf.extend(f'xref\n0 {len(offsets)}\n0000000000 65535 f \n'.encode())
for offset in offsets[1:]:
    pdf.extend(f'{offset:010d} 00000 n \n'.encode())
pdf.extend(f'trailer\n<< /Size {len(offsets)} /Root 1 0 R >>\nstartxref\n{xref}\n%%EOF\n'.encode())
Path(__file__).with_name('resume.pdf').write_bytes(pdf)
