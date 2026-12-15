# UniRetrieve — Installation & Run Guide

## 1. Prior Installations Required

Install the following software before running the project:

1. **Node.js (v18.x or higher)** & **npm**
2. **Python (3.10 or higher)** & **pip**
3. **MongoDB Community Server** (running locally on port `27017`, or a MongoDB Atlas URI)
4. **Git** (optional, for cloning)

---

## 2. Dependency Installation

Open a terminal in the project root directory (`UniRetrieve/`) and install the Node.js and Python dependencies:

### Node.js Dependencies (Frontend, Backend, Blockchain, OCR)
```bash
npm install
```

### Python Dependencies (YOLOv5n Vision AI & PII Service)
```bash
pip install -r cv_service/requirements.txt
```
*(Installs `Flask`, `opencv-python-headless`, `numpy`, and `requests`.)*

### YOLOv5n ONNX Model Setup
If `cv_service/yolov5n.onnx` is not already present, download it with:
```bash
python cv_service/download_model.py
```

---

## 3. Environment Configuration

Copy `.env.example` to `.env` in the project root and update values as needed:
```bash
cp .env.example .env
```
*(On Windows PowerShell: `Copy-Item .env.example .env`)*

Ensure the following variables are configured in `.env`:
```env
MONGODB_URI=mongodb://127.0.0.1:27017/uniretrieve
PORT=3001
BLOCKCHAIN_RPC_URL=https://ethereum-sepolia-rpc.publicnode.com
PRIVATE_KEY=<your_sepolia_relayer_private_key>
CONTRACT_ADDRESS=0x99e7624603eE635e8c624663791f21416bA82B3A
```

---

## 4. How to Run the Project

Start all four services in separate terminals from the project root:

### Terminal 1 — Start MongoDB
```bash
mongod --dbpath C:\data\db
```
*(Or ensure the MongoDB Windows/Linux system service is running on `127.0.0.1:27017`.)*

### Terminal 2 — Start Python Computer Vision Service (Port 5001)
```bash
cd cv_service
python app.py
```

### Terminal 3 — Start Node.js Backend Server (Port 3001)
```bash
node server.js
```

### Terminal 4 — Start Vite React Frontend (Port 5173)
```bash
npm run dev
```

---

## 5. Access the Application

- **Frontend Web App:** `http://localhost:5173`
- **Backend API:** `http://localhost:3001`
- **Python CV Service:** `http://localhost:5001`

### Optional: Production Build / Docker
- Build frontend for production:
  ```bash
  npm run build
  ```
- Run with Docker Compose:
  ```bash
  docker-compose up --build
  ```
