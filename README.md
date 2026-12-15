# UniRetrieve — Intelligent Campus Lost & Found Platform

UniRetrieve is a full-stack Lost & Found management platform built for university campuses. Instead of relying on scattered social media posts or manual bulletin boards, UniRetrieve brings together **computer vision**, **interactive campus mapping**, **real-time messaging**, and **verifiable claim workflows** to help students and staff recover lost belongings quickly and securely.

---

## Key Features

- **AI-Powered Image Classification & PII Redaction**
  - Automatically categorizes uploaded item photos (e.g., Electronics, Bags & Luggage, Documents & Cards, Accessories) using a **YOLOv5n ONNX** model via **OpenCV DNN**, paired with dominant color extraction and perceptual fallback analysis.
  - Protects student privacy by detecting and redacting faces on ID cards and personal items using OpenCV Haar Cascades.
- **Interactive Campus Mapping & Spatial Analytics**
  - Built with **Leaflet** and **Leaflet.heat**, allowing users to pin exact loss/recovery locations on campus and enabling administrators to visualize loss hotspots.
- **Real-Time Peer-to-Peer Chat & Multi-Channel Alerts**
  - Instant messaging powered by **Socket.io** so finders and owners can coordinate safe handovers without exposing personal contact details.
  - Configurable notifications via **Web Push (VAPID)**, **Email (Nodemailer/SMTP)**, and optional SMS/WhatsApp/Discord/Telegram webhooks.
- **Verified Claim & Dispute Resolution**
  - Structured claim verification flow with admin review, supported by an optional **Solidity / Hardhat** smart contract audit trail for high-value items.
- **Role-Based Access & Campus SSO Ready**
  - JWT-based authentication with `bcryptjs` password hashing and configurable OIDC/ERP single sign-on support.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite, Tailwind CSS, Framer Motion, React Router, Leaflet, Recharts |
| **Backend** | Node.js, Express 5, Socket.io, MongoDB (Mongoose), JWT, Web Push |
| **Computer Vision** | Python, Flask, OpenCV (`cv2.dnn`), YOLOv5n (ONNX), NumPy |
| **Blockchain (Optional)** | Solidity, Hardhat, Ethers.js |
| **Containerization** | Docker, Docker Compose |

---

## Project Structure

```text
UniRetrieve/
├── src/                  # React frontend (pages, components, utils, data)
├── cv_service/           # Python Flask + OpenCV/YOLOv5n image classification service
├── contracts/            # Solidity smart contracts for claim verification
├── models/               # Mongoose database schemas
├── services/             # Backend business logic & notification services
├── scripts/              # Utility and deployment scripts
├── server.js             # Express + Socket.io API server
├── docker-compose.yml    # Multi-service container orchestration
└── .env.example          # Environment variable template
```

---

## Getting Started

### Prerequisites
- **Node.js** (v18+)
- **Python** (3.9+)
- **MongoDB** (local instance or MongoDB Atlas URI)

### 1. Clone & Configure Environment
```bash
git clone https://github.com/Purna010/UniRetrieve.git
cd UniRetrieve
cp .env.example .env
```
Update `.env` with your local `MONGODB_URI`, `JWT_SECRET`, and any optional notification or blockchain keys.

### 2. Install & Run the Backend + Frontend
```bash
# Install Node dependencies
npm install

# Start the Express API & Socket.io server
node server.js

# In a new terminal, start the Vite development server
npm run dev
```

### 3. Install & Run the Computer Vision Service
```bash
cd cv_service
pip install -r requirements.txt
python download_model.py   # Downloads YOLOv5n ONNX weights if not present
python app.py
```

---

## Security & Privacy
- Sensitive credentials, `.env` files, local database dumps, and personal test media are excluded from version control via `.gitignore`.
- Uploaded images pass through automated PII redaction before being surfaced in public listings.
