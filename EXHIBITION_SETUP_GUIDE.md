# UniRetrieve — Multi-Device Exhibition & Cloud Demonstration Guide

This guide details how to exhibit **UniRetrieve** across multiple physical devices (smartphones, tablets, laptops) simultaneously with distinct role profiles (Student / Reporter vs. Admin / Campus Security).

---

## 🌐 1. Live Exhibition Access Options

### Option A: Cloud Deployment (Instant Public HTTPS URL)
* **Access Anywhere in the World** on 4G, 5G, or any external Wi-Fi.
* Currently live via secure **Cloudflare Tunnel**:
  ```
  https://cemetery-iowa-wealth-mini.trycloudflare.com
  ```
* **Advantages**:
  - Zero port forwarding required.
  - Automatic SSL / HTTPS (enables mobile camera access for live item scanning).
  - WebSockets seamlessly proxy through the tunnel in real-time.
  - To generate a new tunnel URL at any time:
    ```powershell
    .\cloudflared.exe tunnel --url http://localhost:5173
    ```

---

### Option B: Local Area Network (Same Wi-Fi or Phone Hotspot)
* If your phone and exhibition laptop are on the same Wi-Fi or Phone Hotspot:
  ```
  http://10.170.1.178:5173
  ```
* Open your mobile browser and type `http://10.170.1.178:5173`.
* Direct connection with sub-5ms local latency.

---

## 👥 2. Multi-Device Profile Configuration

| Aspect | Device 1 (Smartphone / Tablet) | Device 2 (Exhibition Laptop / Projector) |
| :--- | :--- | :--- |
| **Target Role** | **Student / Reporter** | **Admin / Campus Security** |
| **URL** | `https://cemetery-iowa-wealth-mini.trycloudflare.com` | `http://localhost:5173` |
| **Login Email** | `anush@univ.edu` *(or sign up a new student)* | `security@univ.edu` |
| **Password** | Use Quick "Demo Student" button or `Test@1234` | Use Quick "Demo Admin" button |
| **Primary Tasks** | Report lost/found items, take photo, drop GPS pin, file claim | Live telemetry heatmap, review claims, approve on blockchain |

---

## 🎭 3. Five-Minute Live Exhibition Choreography

### Step 1: Set the Stage (Both Devices Visible)
* Place **Device 2 (Laptop)** facing the judges / audience showing the **Admin Dashboard** (`/admin-dashboard`).
* Hold **Device 1 (Smartphone)** in your hand showing the **Student Feed** (`/feed` or `/home`).

### Step 2: Live Item Reporting with AI Vision (Device 1 - Mobile)
1. On your phone, tap **"Report Item"** -> Select **"Found Item"**.
2. Tap **"Upload Photo"** -> Take a photo of an object (e.g. water bottle, phone, backpack) or pick from test images.
3. **Show Judges**: The spinner runs, and **YOLOv5** auto-detects:
   - Object Category (e.g., *Personal Items / Drinkware*)
   - Confidence Percentage (e.g., *85%*)
   - Dominant Color extraction
   - Auto-generated tags
4. Use the **Google Maps** picker to drop a pin on campus (toggle between **Normal**, **Satellite**, and **3D Terrain**).
5. Tap **"Submit Report"**.

### Step 3: Instant Real-Time Sync & Telemetry (Device 2 - Laptop)
1. **Immediately look at Device 2 (Laptop)**:
   - The notification bell illuminates and dings with an instant WebSocket alert.
   - The **Campus Loss Heatmap** automatically updates its density gradient over the reported coordinate.
   - The reported item appears in the live campus audit stream with its cryptographic **Ethereum Sepolia Blockchain Hash**.

### Step 4: Cross-Matching & Two-Phase Claim (Both Devices)
1. On **Device 1 (Phone)**, navigate to **"Matches"**:
   - The platform highlights a high-confidence match with similarity breakdown.
2. Tap **"Claim This Item"**:
   - **Phase 1 (Knowledge Challenge)**: Answer item-specific descriptor questions.
   - **Phase 2 (Student ID OCR Verification)**: Upload student ID photo.
   - Tesseract OCR extracts the student's USN/roll number and cross-verifies against the registered user profile.

### Step 5: On-Chain Approval & Blockchain Certificate (Device 2 - Laptop)
1. On **Device 2 (Admin Laptop)**, open the pending claim request.
2. Review the OCR-extracted identity proof.
3. Click **"Approve Claim & Mint Certificate"**.
4. The smart contract on **Ethereum Sepolia** executes.
5. Click **"Verify on Etherscan"** to show judges the immutable on-chain transaction receipt!

---

## 🚀 4. One-Click Launcher

Whenever you want to start the complete multi-device setup:
* Simply double-click:
  ```
  E:\UniRetrieve\start_exhibition_cloud.bat
  ```
* It automatically checks MongoDB, starts the Python YOLOv5 vision service, starts the Node backend, starts the Vite web proxy, and fires up the Cloudflare Tunnel.

---

## 🔒 5. Demo Credentials Cheat-Sheet

* **Student Account**:
  - Email: `anush@univ.edu`
  - Password: click **"Demo Student"** on `/login`
* **Admin / Security Account**:
  - Email: `security@univ.edu`
  - Password: click **"Demo Admin"** on `/login`
* **New Student Registration**:
  - Allowed Campus: `SDMIT Ujire`, `Srinivas University`, `AJIET`, `SMVITM`, `KLS VDIT`, `KLE Tech Hubli`
