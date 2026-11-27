@echo off
setlocal
cd /d "%~dp0"
echo ======================================
echo        BLUECORD WINDOWS BUILDER
echo ======================================
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is required. Install the current LTS from https://nodejs.org/
  pause
  exit /b 1
)
echo Installing desktop build dependencies...
call npm install
if errorlevel 1 goto failed
echo Building the Windows installer...
call npm run dist:win
if errorlevel 1 goto failed
echo.
echo BUILD COMPLETE. Your installer is in the dist folder.
explorer "%~dp0dist"
pause
exit /b 0
:failed
echo.
echo Build failed. Check the error above and try again.
pause
exit /b 1
