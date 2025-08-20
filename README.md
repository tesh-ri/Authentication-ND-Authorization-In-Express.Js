# Authentication And Authorization Concepts we are learning

### How does Bcrypt hash the password ?
#### 1st create a salt , then combbine both salt +pswd , then hash the combine string using algorithm{bcrypt, Argon , etc}, then after attach the salt+hashedpswd ===your_new_hashed_pswd

#### so while bcrypt.compare(pswd , hasedpswd)---> first extract the salt from hasedpswd and then using this salt again hash the enterd password and check existing password(already hased ) and new hased pswd are same or not , if yes?then true :false


# 🔐 HMAC in Express for OTP Security

## What is HMAC?
HMAC (**Hash-based Message Authentication Code**) is a mechanism used to verify both the **integrity** and **authenticity** of data.  
It uses a **cryptographic hash function (like SHA256)** combined with a **secret key** to generate a secure signature.

---

## Why Use HMAC in OTP Sender Function?
When generating and sending OTPs, security is critical. A normal OTP stored directly in the database could be at risk if the database is hacked.  
With **HMAC**, even if attackers get access to the database, they cannot reverse-engineer the OTP.

---

## How It Works
1. **User requests OTP** → Backend generates OTP (e.g., `123456`).
2. Backend uses **HMAC with a secret key** to generate a **digital signature** for the OTP.
3. Store the **HMAC signature** in the database instead of the raw OTP.
4. Send the raw OTP to the user (via email/SMS).
5. When the user submits OTP:
   - Hash it again with the same secret key.
   - Compare with the stored HMAC signature.
   - ✅ If match → OTP valid  
   - ❌ If not match → OTP invalid/expired.

---

## Benefits
- 🔒 **Prevents OTP leaks** (raw OTP never stored in DB).  
- 🛡️ **Protects against database hacks** (attackers can’t regenerate OTP from HMAC).  
- ⚡ **Ensures OTP integrity** (detects tampering).  

---

## Example Flow
- User requests OTP.  
- Backend:  
  - Generates `123456`.  
  - Signs it with HMAC → `hash123abc...`.  
  - Stores only `hash123abc...`.  
- User submits `123456`.  
- Backend re-hashes and verifies.  
- Result:  
  - ✅ If same → Access granted.  
  - ❌ If mismatch → Invalid OTP.
