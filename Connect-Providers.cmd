@echo off
cd /d "%~dp0"
node connect.js
if errorlevel 1 pause
