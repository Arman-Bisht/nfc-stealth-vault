/**
 * Utility to convert raw ArrayBuffer to a Base64 string
 */
function arrayBufferToBase64(buffer) {
  let binary = '';
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return window.btoa(binary);
}

/**
 * Utility to convert a Base64 string back to an ArrayBuffer
 */
function base64ToArrayBuffer(base64) {
  const binary_string = window.atob(base64);
  const len = binary_string.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary_string.charCodeAt(i);
  }
  return bytes.buffer;
}

/**
 * Derives a base key from a raw string password
 */
async function getPasswordKey(password) {
  const enc = new TextEncoder();
  return window.crypto.subtle.importKey(
    "raw",
    enc.encode(password),
    "PBKDF2",
    false,
    ["deriveKey"]
  );
}

/**
 * Derives the final AES-GCM encryption key using the password key and salt
 */
async function deriveAesKey(passwordKey, salt) {
  return window.crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: salt,
      iterations: 200000, 
      hash: "SHA-256",
    },
    passwordKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

/**
 * Encrypts a message and returns a Base64 string containing [Salt + IV + Ciphertext]
 */
export async function encryptMessage(plaintext, password) {
  const salt = window.crypto.getRandomValues(new Uint8Array(16));
  const iv = window.crypto.getRandomValues(new Uint8Array(12));
  
  const passwordKey = await getPasswordKey(password);
  const aesKey = await deriveAesKey(passwordKey, salt);
  
  const enc = new TextEncoder();
  const encryptedContent = await window.crypto.subtle.encrypt(
    { name: "AES-GCM", iv: iv },
    aesKey,
    enc.encode(plaintext)
  );
  
  // Pack Salt (16B), IV (12B), and Ciphertext into a single flat array
  const encryptedContentArr = new Uint8Array(encryptedContent);
  const payloadBuffer = new Uint8Array(salt.byteLength + iv.byteLength + encryptedContentArr.byteLength);
  
  payloadBuffer.set(salt, 0);
  payloadBuffer.set(iv, salt.byteLength);
  payloadBuffer.set(encryptedContentArr, salt.byteLength + iv.byteLength);
  
  return arrayBufferToBase64(payloadBuffer);
}

/**
 * Decrypts the Base64 payload back to plaintext
 */
export async function decryptMessage(base64Payload, password) {
  const payloadBuffer = base64ToArrayBuffer(base64Payload);
  const payloadArray = new Uint8Array(payloadBuffer);
  
  // Extract the exact byte lengths we set during encryption
  const salt = payloadArray.slice(0, 16);
  const iv = payloadArray.slice(16, 28);
  const ciphertext = payloadArray.slice(28);
  
  const passwordKey = await getPasswordKey(password);
  const aesKey = await deriveAesKey(passwordKey, salt);
  
  const decryptedContent = await window.crypto.subtle.decrypt(
    { name: "AES-GCM", iv: iv },
    aesKey,
    ciphertext
  );
  
  const dec = new TextDecoder();
  return dec.decode(decryptedContent);
}
