@echo off
setlocal enabledelayedexpansion

set "NODE_PATH=C:\nodejs\node-v20.9.0-win-x64"
set "PATH=%NODE_PATH%;%PATH%"

cd /d "C:\Users\ENTER7777\Desktop\StartUp-main"

%NODE_PATH%\npm.cmd install
if errorlevel 1 (
    echo npm install failed
    pause
    exit /b 1
)

%NODE_PATH%\npm.cmd run dev
pause
