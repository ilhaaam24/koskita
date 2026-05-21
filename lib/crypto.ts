const SECRET_KEY = process.env.NEXT_PUBLIC_CRYPTO_KEY || "aura-premium-house-secret-key-12345"

/**
 * Generates a simple checksum for verification
 */
function getChecksum(str: string): string {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i)
    hash |= 0 // Convert to 32bit integer
  }
  return Math.abs(hash).toString(36)
}

/**
 * Encrypts a plain-text ID using character-wise XOR and encodes to URL-safe Base64
 */
export function encryptId(id: string): string {
  if (!id) return ""
  
  // Append checksum to verify authenticity during decryption
  const payload = `${id}:${getChecksum(id)}`
  
  let result = ""
  for (let i = 0; i < payload.length; i++) {
    const charCode = payload.charCodeAt(i) ^ SECRET_KEY.charCodeAt(i % SECRET_KEY.length)
    result += String.fromCharCode(charCode)
  }
  
  // Convert to base64 and make it URL safe
  const base64 = btoa(result)
  return base64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}

/**
 * Decrypts a URL-safe Base64 string back to plain-text, validating the checksum
 */
export function decryptId(encrypted: string): string {
  if (!encrypted) return ""
  
  try {
    // Restore standard base64 padding and characters
    let base64 = encrypted.replace(/-/g, "+").replace(/_/g, "/")
    while (base64.length % 4) {
      base64 += "="
    }
    
    // Base64 decode
    const decryptedBytes = atob(base64)
    let payload = ""
    for (let i = 0; i < decryptedBytes.length; i++) {
      const charCode = decryptedBytes.charCodeAt(i) ^ SECRET_KEY.charCodeAt(i % SECRET_KEY.length)
      payload += String.fromCharCode(charCode)
    }
    
    // Parse payload and check checksum
    const parts = payload.split(":")
    if (parts.length < 2) return ""
    
    const checksum = parts.pop()
    const id = parts.join(":")
    
    if (getChecksum(id) === checksum) {
      return id
    }
    return ""
  } catch {
    return ""
  }
}

/**
 * Checks whether a given string is a valid encrypted ID
 */
export function isEncryptedId(str: string): boolean {
  if (!str) return false
  return decryptId(str) !== ""
}
