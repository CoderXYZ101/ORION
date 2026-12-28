@echo off
rem ORION website: get the latest files from GitHub, then put them live on Firebase.
rem Double-click this file. It stays in the orion_web folder.
cd /d "%~dp0"
title ORION website - update and deploy
echo.
echo [1/2] Getting the latest website files from GitHub...
git pull
if errorlevel 1 (
  echo.
  echo Could not get the files. Is Git installed and are you online?
  pause
  exit /b 1
)
echo.
echo [2/2] Putting the website live on Firebase...
where firebase >nul 2>nul
if not errorlevel 1 (
  call firebase deploy --only hosting,firestore:rules
) else if exist "%~dp0firebase-tools-win.exe" (
  "%~dp0firebase-tools-win.exe" deploy --only hosting,firestore:rules
) else if exist "%USERPROFILE%\Downloads\firebase-tools-win.exe" (
  "%USERPROFILE%\Downloads\firebase-tools-win.exe" deploy --only hosting,firestore:rules
) else (
  echo Firebase tools not found. Put firebase-tools-win.exe in this folder and try again.
)
echo.
echo Done. Check the "Hosting URL" line above, then open your site.
pause
