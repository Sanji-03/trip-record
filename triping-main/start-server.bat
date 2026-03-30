@echo off
cd /d "%~dp0"
echo.
echo  Vehicle app — local server
echo  In your browser open:  http://127.0.0.1:8080/
echo  (Keep this window open. Press Ctrl+C to stop.)
echo.
echo  Supabase: add this URL under Authentication -^> URL Configuration
echo  (Redirect URLs and Site URL if needed).
echo.
python -m http.server 8080
if errorlevel 1 (
    echo.
    echo Python not found. Install Python from https://www.python.org/downloads/
    echo or use another static server on port 8080.
    pause
)
