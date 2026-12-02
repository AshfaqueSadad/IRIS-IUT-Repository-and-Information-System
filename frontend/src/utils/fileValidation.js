// Configurable upload constraints (aligned with IRIS backend/spec 20 MB limit).
// Note: Frontend validation improves UX and does not replace backend validation.
export const MAX_UPLOAD_SIZE_MB = 20
export const MAX_UPLOAD_SIZE_BYTES = MAX_UPLOAD_SIZE_MB * 1024 * 1024

const ALLOWED_FILE_RULES = {
  '.pdf': ['application/pdf'],
  '.jpg': ['image/jpeg'],
  '.jpeg': ['image/jpeg'],
  '.png': ['image/png'],
}

export const ACCEPTED_FILE_TYPES = '.pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png'

function getFileExtension(filename) {
  if (!filename || typeof filename !== 'string') return ''
  const lastDot = filename.lastIndexOf('.')
  if (lastDot === -1) return ''
  return filename.slice(lastDot).toLowerCase()
}

export function formatFileSize(bytes) {
  if (typeof bytes !== 'number' || Number.isNaN(bytes) || bytes < 0) {
    return '0 B'
  }
  if (bytes < 1024) return `${bytes} B`
  const kb = bytes / 1024
  if (kb < 1024) return `${kb.toFixed(1)} KB`
  const mb = kb / 1024
  return `${mb.toFixed(2)} MB`
}

export function validateNoticeFile(file) {
  if (!file) {
    return { valid: false, error: 'No file was selected.' }
  }

  if (file.size === 0) {
    return {
      valid: false,
      error: 'The selected file is empty (0 bytes). Please choose a valid PDF or image.',
    }
  }

  if (file.size > MAX_UPLOAD_SIZE_BYTES) {
    return {
      valid: false,
      error: `File size (${formatFileSize(file.size)}) exceeds the ${MAX_UPLOAD_SIZE_MB} MB limit.`,
    }
  }

  const extension = getFileExtension(file.name)
  const expectedMimes = ALLOWED_FILE_RULES[extension]

  if (!expectedMimes) {
    return {
      valid: false,
      error: 'Unsupported file format. Please upload a PDF, JPG, JPEG, or PNG file.',
    }
  }

  // Validate MIME type when provided by the browser; handle empty MIME type gracefully.
  const mimeType = (file.type || '').toLowerCase().trim()
  if (mimeType && !expectedMimes.includes(mimeType)) {
    return {
      valid: false,
      error: `Invalid file type (${mimeType}) for ${extension} file. Please upload a genuine PDF, JPG, JPEG, or PNG.`,
    }
  }

  return {
    valid: true,
    error: null,
    extension,
    isPdf: extension === '.pdf' || mimeType === 'application/pdf',
  }
}

