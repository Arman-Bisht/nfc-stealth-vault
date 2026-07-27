# NFC Vault 🔐

NFC Vault is a client-side, zero-knowledge encrypted message vault that encodes your private secrets directly onto physical NFC tags (stickers or cards) using the browser's native **Web NFC API** and **Web Crypto API**.

## ✨ Key Features

- **Zero-Knowledge Architecture**: Encryption happens entirely on your device. The plaintext secret *never* touches the NFC tag unencrypted, and no data is ever sent to a server.
- **Deep Link UX**: Encrypted payloads are written as URLs. Tapping the NFC tag to your phone instantly opens the app and prompts for the decryption password—no manual app-launch required!
- **Hardware-Optimized**: Encrypted data is aggressively packed into binary arrays (`[Salt 16B] + [IV 12B] + [Ciphertext]`) and Base64 encoded to fit inside the incredibly tight memory constraints of standard NTAGs.
- **Simulated Storage Mode**: Test the full encryption, decryption, and UI workflow on desktop browsers using Local Storage, without needing physical NFC hardware.

---

## 🚀 Quick Start (Local Development)

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start the Development Server**
   ```bash
   npm run dev
   ```

---

## 📱 Testing with Physical NFC Tags (Hardware Mode)

If you have purchased physical NFC tags (like NTAG215 stickers) and want to write secrets to them, you **MUST** follow these specific requirements due to browser hardware security limitations:

### ⚠️ Critical Requirements for NFC to Work:
1. **You MUST use an Android Phone**: Apple (iOS) does not currently allow web browsers to access the NFC chip. 
2. **You MUST use Google Chrome**: Other mobile browsers (like Edge, Firefox, or Brave) do not support the Web NFC API. Only Chrome on Android works.
3. **You MUST use a Secure Connection (HTTPS)**: Chrome will block NFC access if the site is not secure.

### How to test locally with your Android Phone:
This project is pre-configured with `vite-plugin-mkcert` to automatically generate local HTTPS certificates.

1. Ensure your computer and Android phone are on the **same Wi-Fi network**.
2. Run `npm run dev` on your computer.
3. In your terminal, you will see a "Network" address (e.g., `https://192.168.1.5:5173`).
4. Open **Google Chrome** on your Android phone and navigate to that exact `https://...` address.
5. *(Note: If Chrome gives a "Connection is not private" warning, click **Advanced > Proceed**).*
6. The app will detect your phone's NFC reader. Turn off "Simulated Mode" if it is on.
7. Enter your secret, click **Lock Secret**, and tap your physical tag to the back of your phone!

---

## 💻 Testing on Desktop (Simulated Mode)

If you don't have an NFC tag or just want to test the encryption logic on your computer, the app has a built-in **Simulated Mode**.

1. Open the app on your desktop browser (Edge, Chrome, Safari, etc.).
2. The app will realize you don't have an NFC reader and will show **"Web NFC Support: Unsupported"**.
3. **Simulated Mode** will automatically turn ON.
4. When you click "Lock Secret", instead of writing to a physical tag, the app encrypts your data and saves it to your browser's local storage.
5. It will automatically copy a "Deep Link URL" to your clipboard. You can paste that URL in a new tab to simulate "tapping" the tag and unlocking the secret!

---

## 🏷️ Hardware Recommendations

Standard NFC stickers have very limited usable memory. When buying NFC tags, consider the following:
- **NTAG213 (144 bytes)**: *Not Recommended.* You will hit the memory limit very quickly because the encryption adds overhead (16B Salt + 12B IV + Base64 expansion).
- **NTAG215 (504 bytes)**: **Recommended.** Provides enough space for standard passwords, keys, or short paragraphs of text.
- **NTAG216 (888 bytes)**: Best for maximum storage capacity if you are encrypting longer messages.

---

## 🛡️ Security Disclaimer
This project uses `AES-GCM` with a 256-bit key derived via `PBKDF2` (200,000 iterations). While the cryptographic implementation utilizes the native, highly secure browser Web Crypto API, this software is provided "as is" for educational, experimental, and personal use.
