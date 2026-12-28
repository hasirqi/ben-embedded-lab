@echo off
cd /d "%~dp0"
where py >nul 2>nul
if errorlevel 1 (
  start "Ben local server" cmd /k python -m http.server 8765 --bind 127.0.0.1
) else (
  start "Ben local server" cmd /k py -3 -m http.server 8765 --bind 127.0.0.1
)
timeout /t 2 /nobreak >nul
start "" http://localhost:8765/bus-diagnostics.html
