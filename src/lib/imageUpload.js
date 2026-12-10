const MAX_INPUT_BYTES = 20 * 1024 * 1024
const TARGET_BYTES = 250 * 1024
const ACCEPTED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])

export function validateImageFile(file) {
  if (!ACCEPTED_TYPES.has(file.type)) {
    throw new Error('Choose a JPG, PNG, or WebP image. Animated GIF uploads are not supported.')
  }
  if (file.size > MAX_INPUT_BYTES) {
    throw new Error('Choose an image smaller than 20 MB before compression.')
  }
}

function canvasBlob(canvas, type, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob)
      else reject(new Error('This browser could not encode the selected image.'))
    }, type, quality)
  })
}

export async function compressImageFile(file, { maxDimension, onProgress = () => {} }) {
  validateImageFile(file)
  if (typeof globalThis.createImageBitmap !== 'function') {
    throw new Error('Image compression is not supported by this browser. Try a recent version of Chrome, Edge, Firefox, or Safari.')
  }

  onProgress(0)
  const bitmap = await globalThis.createImageBitmap(file)
  try {
    if (bitmap.width > 12000 || bitmap.height > 12000 || bitmap.width * bitmap.height > 80000000) {
      throw new Error('This image has unusually large dimensions. Resize it before uploading.')
    }

    const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height))
    let width = Math.max(1, Math.round(bitmap.width * scale))
    let height = Math.max(1, Math.round(bitmap.height * scale))
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('2d', { alpha: true })
    if (!context) throw new Error('Image compression could not start in this browser.')
    let bestBlob
    let webpSupported = true

    for (let resizeAttempt = 0; resizeAttempt < 5; resizeAttempt += 1) {
      canvas.width = width
      canvas.height = height
      context.clearRect(0, 0, width, height)
      context.drawImage(bitmap, 0, 0, width, height)

      const outputType = webpSupported ? 'image/webp' : file.type
      const qualities = outputType === 'image/png' ? [undefined] : [0.86, 0.82, 0.78, 0.74, 0.7, 0.66]
      for (let index = 0; index < qualities.length; index += 1) {
        bestBlob = await canvasBlob(canvas, outputType, qualities[index])
        if (webpSupported && bestBlob.type !== 'image/webp') {
          webpSupported = false
          bestBlob = await canvasBlob(canvas, file.type, qualities[index])
        }
        onProgress(Math.min(95, 20 + resizeAttempt * 12 + (index + 1) * 8))
        if (bestBlob.size <= TARGET_BYTES || outputType === 'image/png') break
      }
      if (bestBlob.size <= TARGET_BYTES || Math.min(width, height) <= Math.min(640, maxDimension)) break
      width = Math.max(1, Math.round(width * 0.86))
      height = Math.max(1, Math.round(height * 0.86))
    }

    const extension = bestBlob.type === 'image/webp' ? 'webp' : bestBlob.type === 'image/png' ? 'png' : 'jpg'
    const safeId = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`
    const optimized = new globalThis.File([bestBlob], `image-${safeId}.${extension}`, {
      type: bestBlob.type,
      lastModified: Date.now(),
    })
    onProgress(100)
    return { file: optimized, width, height, originalBytes: file.size, outputBytes: optimized.size }
  } finally {
    bitmap.close()
  }
}

export async function getImageFingerprint(file) {
  if (globalThis.crypto?.subtle) {
    const digest = await globalThis.crypto.subtle.digest('SHA-256', await file.arrayBuffer())
    return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
  }
  if (typeof file.arrayBuffer === 'function') {
    const bytes = new Uint8Array(await file.arrayBuffer())
    let hash = 14695981039346656037n
    for (const byte of bytes) hash = BigInt.asUintN(64, (hash ^ BigInt(byte)) * 1099511628211n)
    return `${bytes.byteLength}-${hash.toString(16).padStart(16, '0')}`
  }
  return `${file.name}:${file.size}:${file.lastModified}`
}

export function getImageStoragePath(file, fingerprint) {
  const extension = file.type === 'image/webp' ? 'webp' : file.type === 'image/png' ? 'png' : 'jpg'
  return `assets/${fingerprint}.${extension}`
}

export function getImageFingerprintFromUrl(url) {
  try {
    const marker = new globalThis.URL(url).hash.match(/^#sha256=(.+)$/)
    return marker?.[1] || ''
  } catch {
    return ''
  }
}

export async function findLegacyDuplicateUrl(client, urls, file) {
  if (!file || typeof file.arrayBuffer !== 'function') return ''
  const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, '-')
  const supabaseOrigin = new globalThis.URL(client.supabaseUrl).origin
  const candidates = urls.filter((url) => {
    try {
      const parsed = new globalThis.URL(url)
      const fileName = decodeURIComponent(parsed.pathname.split('/').pop())
      return parsed.origin === supabaseOrigin && fileName.endsWith(`-${safeName}`)
    } catch {
      return false
    }
  })
  if (!candidates.length) return ''

  const selectedBytes = new Uint8Array(await file.arrayBuffer())
  for (const url of candidates) {
    try {
      const response = await globalThis.fetch(url)
      if (!response.ok) continue
      const storedBytes = new Uint8Array(await (await response.blob()).arrayBuffer())
      if (storedBytes.length !== selectedBytes.length) continue
      if (storedBytes.every((byte, index) => byte === selectedBytes[index])) return url
    } catch {
      // Older objects may be inaccessible; normal content-addressed upload remains available.
    }
  }
  return ''
}

async function imageObjectExists(client, bucket, path) {
  try {
    const separator = path.lastIndexOf('/')
    const folder = path.slice(0, separator)
    const name = path.slice(separator + 1)
    const { data, error } = await client.storage.from(bucket).list(folder, { search: name, limit: 100 })
    return !error && Boolean(data?.some((item) => item.name === name))
  } catch {
    return false
  }
}

export async function uploadImageWithProgress(client, bucket, path, file, onProgress) {
  const storage = client.storage.from(bucket)
  const fileFingerprint = path.slice(path.lastIndexOf('/') + 1).replace(/\.[^.]+$/, '')
  const publicUrl = () => `${storage.getPublicUrl(path).data.publicUrl}#sha256=${fileFingerprint}`
  if (await imageObjectExists(client, bucket, path)) {
    onProgress(file.size, file.size)
    return publicUrl()
  }
  const { data, error } = await storage.createSignedUploadUrl(path, { upsert: false })
  if (error) {
    if (await imageObjectExists(client, bucket, path)) return publicUrl()
    throw error
  }

  return new Promise((resolve, reject) => {
    const request = new globalThis.XMLHttpRequest()
    request.open('PUT', data.signedUrl)
    request.setRequestHeader('content-type', file.type)
    request.setRequestHeader('cache-control', 'max-age=3600')
    request.setRequestHeader('x-upsert', 'false')
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(event.loaded, event.total)
    }
    request.onerror = async () => {
      if (await imageObjectExists(client, bucket, path)) resolve(publicUrl())
      else reject(new Error('Image upload failed due to a network error. Please retry.'))
    }
    request.onabort = () => reject(new Error('Image upload was cancelled.'))
    request.onload = async () => {
      if (request.status >= 200 && request.status < 300) {
        onProgress(file.size, file.size)
        resolve(publicUrl())
        return
      }
      if (await imageObjectExists(client, bucket, path)) {
        onProgress(file.size, file.size)
        resolve(publicUrl())
        return
      }
      let message = 'Image upload failed. Please retry.'
      try {
        message = JSON.parse(request.responseText)?.message || message
      } catch {
        // Keep the generic error if Storage did not return JSON.
      }
      reject(new Error(message))
    }
    request.send(file)
  })
}
