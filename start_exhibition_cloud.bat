@echo off
title UniRetrieve - Exhibition Multi-Device Cloud Launcher
color 0b

echo ======================================================================
echo           UNIRETRIEVE - MULTI-DEVICE EXHIBITION CLOUD LAUNCHER
echo ======================================================================
echo.

:: 1. Check / Start MongoDB
echo [1/4] Checking MongoDB Engine...
tasklist /FI "IMAGENAME eq mongod.exe" 2>NUL | find /I /N "mongod.exe">NUL
if "%ERRORLEVEL%"=="0" (
    echo     [OK] MongoDB is already running.
) else (
    echo     Starting MongoDB Engine...
    start "UniRetrieve MongoDB" /min mongod --dbpath C:\data\db
)

:: 2. Start Python YOLOv5 CV Service
echo.
echo [2/4] Starting Python YOLOv5 Vision AI Microservice (Port 5001)...
start "UniRetrieve Python CV (YOLOv5)" /min cmd /c "cd /d E:\UniRetrieve\cv_service && python app.py"

:: 3. Start Node.js Express Backend
echo.
echo [3/4] Starting Node.js Backend & Blockchain Relayer (Port 3001)...
start "UniRetrieve Backend Engine" /min cmd /c "cd /d E:\UniRetrieve && node server.js"

:: 4. Start Vite Frontend Web Server
echo.
echo [4/4] Starting Vite Web Server with Cloud Proxy (Port 5173)...
start "UniRetrieve Vite Frontend" /min cmd /c "cd /d E:\UniRetrieve && npx vite --host"

:: 5. Launch Cloudflare Public Tunnel
echo.
echo [5/5] Launching Cloudflare Public Cloud Tunnel...
timeout /t 3 >nul
start "UniRetrieve Cloudflare Tunnel" cmd /c "cd /d E:\UniRetrieve && .\cloudflared.exe tunnel --url http://localhost:5173"

echo.
echo ======================================================================
echo                      ALL SERVICES INITIALIZED!
echo ======================================================================
echo.
echo  Access Options for Exhibition:
echo.
echo  1. Local Machine (Admin Screen):
echo     http://localhost:5173
echo.
echo  2. Local Wi-Fi / Hotspot (Phones & Tablets):
echo     http://%COMPUTERNAME%:5173  or  Check 'ipconfig' for IPv4
echo.
echo  3. Cloud Tunnel (Worldwide across ANY mobile data / 5G):
echo     Look at the 'UniRetrieve Cloudflare Tunnel' window for your
echo     free public https://*.trycloudflare.com URL!
echo.
echo ======================================================================
pause
