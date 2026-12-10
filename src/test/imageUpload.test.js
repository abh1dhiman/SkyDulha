import { afterEach, describe, expect, it, vi } from 'vitest'
import { compressImageFile, findLegacyDuplicateUrl, getImageFingerprint, getImageFingerprintFromUrl, getImageStoragePath, uploadImageWithProgress, validateImageFile } from '../lib/imageUpload'

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('image upload preparation', () => {
  it('accepts supported raster files and rejects unsupported or oversized files', () => {
    expect(() => validateImageFile({ type: 'image/jpeg', size: 1024 })).not.toThrow()
    expect(() => validateImageFile({ type: 'image/png', size: 1024 })).not.toThrow()
    expect(() => validateImageFile({ type: 'image/webp', size: 1024 })).not.toThrow()
    expect(() => validateImageFile({ type: 'image/gif', size: 1024 })).toThrow('Animated GIF uploads are not supported')
    expect(() => validateImageFile({ type: 'image/png', size: 20 * 1024 * 1024 + 1 })).toThrow('smaller than 20 MB')
  })

  it('resizes product images and encodes JPEG input as WebP before upload', async () => {
    const drawImage = vi.fn()
    const imageBitmap = { width: 3000, height: 2000, close: vi.fn() }
    vi.stubGlobal('createImageBitmap', vi.fn().mockResolvedValue(imageBitmap))
    vi.spyOn(globalThis.HTMLCanvasElement.prototype, 'getContext').mockReturnValue({ clearRect: vi.fn(), drawImage })
    vi.spyOn(globalThis.HTMLCanvasElement.prototype, 'toBlob').mockImplementation((callback) => callback(new globalThis.Blob(['compressed'], { type: 'image/webp' })))

    const result = await compressImageFile({ type: 'image/jpeg', size: 1024, name: 'source.jpg' }, { maxDimension: 1200 })

    expect(result.width).toBe(1200)
    expect(result.height).toBe(800)
    expect(result.file.type).toBe('image/webp')
    expect(result.file.name).toMatch(/^image-.+\.webp$/)
    expect(drawImage).toHaveBeenCalledOnce()
    expect(imageBitmap.close).toHaveBeenCalledOnce()
  })

  it('produces the same fingerprint for identical optimized bytes', async () => {
    vi.stubGlobal('crypto', { subtle: undefined })
    const bytes = Uint8Array.from([1, 2, 3]).buffer
    const first = { name: 'one.webp', size: 3, lastModified: 10, arrayBuffer: async () => bytes }
    const second = { name: 'two.webp', size: 3, lastModified: 10, arrayBuffer: async () => bytes }

    expect(await getImageFingerprint(first)).toBe(await getImageFingerprint(second))
  })

  it('uses content-addressed names and reuses an image already in Storage', async () => {
    const file = { type: 'image/webp', size: 100 }
    const path = getImageStoragePath(file, 'content-hash')
    const storage = {
      list: vi.fn().mockResolvedValue({ data: [{ name: 'content-hash.webp' }], error: null }),
      getPublicUrl: vi.fn(() => ({ data: { publicUrl: 'https://store.example/assets/content-hash.webp' } })),
      createSignedUploadUrl: vi.fn(),
    }
    const client = { storage: { from: vi.fn(() => storage) } }
    const progress = vi.fn()

    const url = await uploadImageWithProgress(client, 'product-images', path, file, progress)

    expect(path).toBe('assets/content-hash.webp')
    expect(url).toContain('content-hash.webp')
    expect(storage.createSignedUploadUrl).not.toHaveBeenCalled()
    expect(progress).toHaveBeenCalledWith(file.size, file.size)
  })

  it('recognizes fingerprints in new URLs and exact legacy uploads by filename and bytes', async () => {
    const bytes = Uint8Array.from([5, 6, 7]).buffer
    const file = { name: 'look.png', arrayBuffer: async () => bytes }
    const legacyUrl = 'https://project.supabase.co/storage/v1/object/public/product-images/products/123-look.png'
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, blob: async () => ({ arrayBuffer: async () => bytes }) }))

    expect(getImageFingerprintFromUrl('https://project.supabase.co/image.webp#sha256=abc123')).toBe('abc123')
    await expect(findLegacyDuplicateUrl({ supabaseUrl: 'https://project.supabase.co' }, [legacyUrl], file)).resolves.toBe(legacyUrl)
  })
})
