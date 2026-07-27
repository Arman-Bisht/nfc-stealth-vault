/**
 * Checks if the browser hardware supports the Web NFC API
 */
export const isNfcSupported = () => 'NDEFReader' in window;

/**
 * Writes the encrypted payload to an NFC tag or fallback storage
 */
export async function writeSecret(payloadBase64, isSimulated = false) {
  if (isSimulated || !isNfcSupported()) {
    // Simulated Mode: Save locally and to clipboard for testing
    localStorage.setItem('simulated_nfc_payload', payloadBase64);
    navigator.clipboard.writeText(`http://localhost:5173/#payload=${payloadBase64}`);
    return true;
  }

  try {
    const ndef = new window.NDEFReader();
    // Build the deep link URL so tapping the tag opens the web app automatically
    const deepLinkUrl = `${window.location.origin}/#payload=${payloadBase64}`;
    
    // NDEFReader handles both scanning and writing in the modern W3C spec
    await ndef.write({
      records: [{ 
        recordType: "url", 
        data: deepLinkUrl 
      }]
    });
    return true;
  } catch (error) {
    console.error("NFC Write Error:", error);
    throw new Error(`Write failed. Ensure tag is close and unlocked.`);
  }
}

/**
 * Listens for an NFC tap or retrieves from simulated storage
 * Returns a Promise that resolves with the encrypted Base64 string
 */
export async function readSecret(isSimulated = false) {
  return new Promise(async (resolve, reject) => {
    if (isSimulated || !isNfcSupported()) {
      const payload = localStorage.getItem('simulated_nfc_payload');
      if (payload) resolve(payload);
      else reject(new Error("No simulated payload found in Local Storage."));
      return;
    }

    try {
      const ndef = new window.NDEFReader();
      await ndef.scan();
      
      ndef.onreading = (event) => {
        const urlRecord = event.message.records.find(r => r.recordType === "url");
        if (urlRecord) {
          const textDecoder = new TextDecoder();
          const urlString = textDecoder.decode(urlRecord.data);
          
          // Extract the payload hash fragment from the URL string
          const hashIndex = urlString.indexOf('#payload=');
          if (hashIndex !== -1) {
            resolve(urlString.substring(hashIndex + 9));
          } else {
            reject(new Error("NFC tag is valid URL, but contains no secure payload."));
          }
        } else {
          reject(new Error("NFC tag format not recognized by NFC Vault."));
        }
      };

      ndef.onreadingerror = () => {
        reject(new Error("Failed to read NFC tag. It might be corrupted."));
      };

    } catch (error) {
      reject(new Error(`NFC Scan Error: ${error.message}`));
    }
  });
}
