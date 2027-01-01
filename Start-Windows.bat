@echo off
title Padmodaya Secondary School - Local App
echo.
echo ====================================================
echo   Padmodaya Secondary School - Web App (Version 1)
echo ====================================================
echo.
where python >nul 2>&1
if %errorlevel%==0 (
  echo Starting local server on http://localhost:8080 ...
  start "" "http://localhost:8080"
  echo Keep this window open while using the app.
  echo Press Ctrl+C to stop.
  python -m http.server 8080
) else (
  echo Opening index.html directly in your browser...
  start "" "index.html"
)
