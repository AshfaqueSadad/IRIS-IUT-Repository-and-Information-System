"""
Generates synthetic yet authentic IUT notice PDFs with ground-truth metadata
for benchmarking the IRIS OCR and AI extraction pipeline.
"""

import os
import json
import pymupdf as fitz

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, "data", "sample_notices", "digital")
GROUND_TRUTH_FILE = os.path.join(BASE_DIR, "data", "ground_truth.json")

os.makedirs(DATA_DIR, exist_ok=True)
os.makedirs(os.path.join(BASE_DIR, "data", "sample_notices", "photos"), exist_ok=True)

NOTICES_DATA = [
    {
        "filename": "notice_01_fee_payment.pdf",
        "ground_truth": {
            "title": "Payment of Semester Fees for Winter Semester 2026",
            "category": "Administrative & Financial",
            "subCategory": "Fee Notice",
            "department": "All",
            "targetAudience": {
                "programs": ["B.Sc.", "H.D."],
                "batches": ["2022", "2023", "2024", "2025"],
                "halls": ["All"]
            },
            "sender": {
                "office": "Office of the Comptroller",
                "signatory": "Comptroller, IUT",
                "rawSignatureDetected": True
            },
            "publishedDate": "2026-11-20",
            "deadlines": [
                {
                    "title": "Payment of Semester Fees without Fine",
                    "dueDate": "2026-12-05T23:59:59Z",
                    "actionRequired": "Pay dues via Comptroller portal or bank counter"
                },
                {
                    "title": "Payment of Semester Fees with Late Fine ($25)",
                    "dueDate": "2026-12-15T23:59:59Z",
                    "actionRequired": "Pay dues with late penalty"
                }
            ]
        },
        "lines": [
            "ISLAMIC UNIVERSITY OF TECHNOLOGY (IUT)",
            "ORGANISATION OF ISLAMIC COOPERATION (OIC)",
            "BOARD BAZAR, GAZIPUR, BANGLADESH",
            "",
            "OFFICE OF THE COMPTROLLER",
            "Ref: IUT/COMP/FEES/2026/104",
            "Date: 20 November 2026",
            "",
            "NOTICE: PAYMENT OF SEMESTER FEES FOR WINTER SEMESTER 2026",
            "",
            "This is for the information of all undergraduate students (Batches 2022, 2023, 2024, and 2025)",
            "that the payment of semester fees for the upcoming Winter Semester 2026 must be completed",
            "according to the following schedule:",
            "",
            "1. Payment without late fine: Up to 05 December 2026 (Saturday).",
            "2. Payment with late fine (USD 25.00 / BDT equivalent): From 06 December 2026 to 15 December 2026.",
            "",
            "Students are instructed to deposit their dues through the designated university bank account",
            "or via the university online payment portal. Failure to clear dues within the deadline will",
            "result in cancellation of course registration.",
            "",
            "Prof. Dr. M. A. Rahman",
            "Comptroller, IUT"
        ]
    },
    {
        "filename": "notice_02_exam_schedule.pdf",
        "ground_truth": {
            "title": "Final Examination Schedule for Winter Semester 2026",
            "category": "Academic",
            "subCategory": "Exam Routine",
            "department": "All",
            "targetAudience": {
                "programs": ["B.Sc."],
                "batches": ["2022", "2023", "2024", "2025"],
                "halls": ["All"]
            },
            "sender": {
                "office": "Office of the Controller of Examinations",
                "signatory": "Controller of Examinations",
                "rawSignatureDetected": True
            },
            "publishedDate": "2026-11-21",
            "deadlines": [
                {
                    "title": "Commencement of Semester Final Examinations",
                    "dueDate": "2026-12-20T09:00:00Z",
                    "actionRequired": "Attend examinations according to routine"
                }
            ]
        },
        "lines": [
            "ISLAMIC UNIVERSITY OF TECHNOLOGY (IUT)",
            "ORGANISATION OF ISLAMIC COOPERATION (OIC)",
            "",
            "OFFICE OF THE CONTROLLER OF EXAMINATIONS",
            "Ref: IUT/EXAM/W26/FINAL/01",
            "Date: 21 November 2026",
            "",
            "CIRCULAR: FINAL EXAMINATION SCHEDULE FOR WINTER SEMESTER 2026",
            "",
            "All students and faculty members are hereby informed that the Semester Final Examinations",
            "for the Winter Semester 2026 will commence on Sunday, 20 December 2026.",
            "",
            "The detailed hall-wise routine and seating arrangements will be published on the university",
            "bulletin boards and the student portal by 10 December 2026.",
            "",
            "Admit cards must be collected from respective departmental offices prior to the examination date.",
            "",
            "Controller of Examinations",
            "Islamic University of Technology"
        ]
    },
    {
        "filename": "notice_03_cse_seminar.pdf",
        "ground_truth": {
            "title": "Departmental Seminar on Deep Learning in Medical Imaging",
            "category": "Opportunities & Events",
            "subCategory": "General Circular",
            "department": "CSE",
            "targetAudience": {
                "programs": ["B.Sc.", "M.Sc."],
                "batches": ["All"],
                "halls": ["All"]
            },
            "sender": {
                "office": "Department of Computer Science and Engineering",
                "signatory": "Head of CSE Department",
                "rawSignatureDetected": True
            },
            "publishedDate": "2026-11-22",
            "deadlines": [
                {
                    "title": "Registration Deadline for Seminar",
                    "dueDate": "2026-11-28T17:00:00Z",
                    "actionRequired": "Submit online registration form"
                }
            ]
        },
        "lines": [
            "ISLAMIC UNIVERSITY OF TECHNOLOGY (IUT)",
            "DEPARTMENT OF COMPUTER SCIENCE AND ENGINEERING",
            "",
            "Ref: CSE/SEM/2026/09",
            "Date: 22 November 2026",
            "",
            "NOTICE: DEPARTMENTAL SEMINAR ON DEEP LEARNING IN MEDICAL IMAGING",
            "",
            "The Department of Computer Science and Engineering (CSE) is organizing an invited lecture",
            "on 'Advances in Deep Learning for Medical Imaging and Diagnostics'.",
            "",
            "Date: Monday, 30 November 2026",
            "Time: 02:30 PM - 04:30 PM",
            "Venue: IUT Auditorium",
            "",
            "All interested CSE students and faculty members are invited to attend.",
            "Interested participants must complete registration by 28 November 2026 at 05:00 PM.",
            "",
            "Prof. Dr. Abu Raihan",
            "Head, Department of CSE"
        ]
    }
]


def create_sample_pdfs():
    truth_registry = {}

    for item in NOTICES_DATA:
        doc = fitz.open()
        page = doc.new_page(width=595, height=842)  # Standard A4 size

        # Write text lines
        y_pos = 72
        full_text_lines = []

        for line in item["lines"]:
            fontsize = 12
            fontname = "helv"

            if "ISLAMIC UNIVERSITY OF TECHNOLOGY" in line:
                fontsize = 15
                fontname = "hebo"
            elif line.startswith("NOTICE") or line.startswith("CIRCULAR"):
                fontsize = 13
                fontname = "hebo"
                y_pos += 8
            elif line.startswith("OFFICE OF") or line.startswith("DEPARTMENT OF"):
                fontsize = 12
                fontname = "hebo"

            page.insert_text(
                fitz.Point(72, y_pos),
                line,
                fontsize=fontsize,
                fontname=fontname,
                color=(0, 0, 0)
            )
            y_pos += fontsize + 6
            full_text_lines.append(line)

        pdf_path = os.path.join(DATA_DIR, item["filename"])
        doc.save(pdf_path)
        doc.close()

        # Update ground truth record with extracted full text reference
        record = item["ground_truth"]
        record["full_text"] = "\n".join(full_text_lines)
        truth_registry[item["filename"]] = record

    with open(GROUND_TRUTH_FILE, "w", encoding="utf-8") as f:
        json.dump(truth_registry, f, indent=2)

    print(f"Successfully generated {len(NOTICES_DATA)} sample notices in {DATA_DIR}")
    print(f"Ground truth written to {GROUND_TRUTH_FILE}")


if __name__ == "__main__":
    create_sample_pdfs()
