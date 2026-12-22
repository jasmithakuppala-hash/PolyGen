@echo off
cd /d "%~dp0"
if not exist .env copy .env.example .env >nul
node server.js --open
if errorlevel 1 pause
