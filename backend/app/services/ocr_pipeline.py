import io
import os
import shutil
import pymupdf as fitz
from PIL import Image
import numpy as np
import cv2
import pytesseract
from app.core.config import settings

if settings.TESSERACT_CMD_PATH:
    pytesseract.pytesseract.tesseract_cmd = settings.TESSERACT_CMD_PATH
elif not shutil.which("tesseract") and os.path.exists(r"C:\Program Files\Tesseract-OCR\tesseract.exe"):
    pytesseract.pytesseract.tesseract_cmd = r"C:\Program Files\Tesseract-OCR\tesseract.exe"


class OCRPipeline:
    @staticmethod
    def extract_text_from_pdf_bytes(pdf_bytes: bytes) -> tuple[str, bool]:
        """Extract text directly from PDF if native, or return empty if image-based."""
        doc = fitz.open(stream=pdf_bytes, filetype="pdf")
        full_text = []
        is_scanned = False

        for page in doc:
            text = page.get_text().strip()
            if text:
                full_text.append(text)
            else:
                is_scanned = True

        combined_text = "\n\n".join(full_text)
        # If very little or no native text, mark as scanned for OCR
        if len(combined_text) < 50:
            is_scanned = True

        return combined_text, is_scanned

    @staticmethod
    def deskew_image(binary_img: np.ndarray, max_skew_deg: float = 15.0) -> np.ndarray:
        """Estimate text skew angle on a binary image and rotate to straighten."""
        # Invert so text foreground is white (non-zero) on black background; use (x, y) order
        inverted = cv2.bitwise_not(binary_img)
        coords = np.column_stack(np.where(inverted > 0))[:, ::-1]
        if len(coords) < 100:
            return binary_img

        (_, (w, h), angle) = cv2.minAreaRect(coords)
        if w < h:
            angle += 90.0

        # Ignore negligible jitter or extreme false-positive angles
        if abs(angle) < 0.5 or abs(angle) > max_skew_deg:
            return binary_img

        img_h, img_w = binary_img.shape[:2]
        center = (img_w // 2, img_h // 2)
        rot_matrix = cv2.getRotationMatrix2D(center, angle, 1.0)
        rotated = cv2.warpAffine(
            binary_img,
            rot_matrix,
            (img_w, img_h),
            flags=cv2.INTER_CUBIC,
            borderMode=cv2.BORDER_REPLICATE,
        )
        _, crisp = cv2.threshold(rotated, 127, 255, cv2.THRESH_BINARY)
        return crisp

    @staticmethod
    def preprocess_image_for_ocr(image_bytes: bytes) -> np.ndarray:
        """Clean up photograph or scan with OpenCV: grayscale, contrast, denoise, threshold, deskew."""
        nparr = np.frombuffer(image_bytes, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

        if img is None:
            raise ValueError("Failed to decode image bytes")

        # Convert to grayscale
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)

        # Contrast enhancement via CLAHE
        clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
        contrast = clahe.apply(gray)

        # Bilateral filter for noise reduction while keeping edges sharp
        denoised = cv2.bilateralFilter(contrast, 9, 75, 75)

        # Otsu thresholding for crisp black & white text
        _, thresh = cv2.threshold(denoised, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)

        return OCRPipeline.deskew_image(thresh)

    @staticmethod
    def extract_text_with_tesseract(preprocessed_img: np.ndarray) -> str:
        """Run Tesseract OCR on preprocessed image."""
        config = r"--oem 3 --psm 6"
        text = pytesseract.image_to_string(preprocessed_img, config=config)
        return text.strip()


ocr_pipeline = OCRPipeline()
