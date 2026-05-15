@echo off
setlocal

cd /d "%~dp0"

echo Dang khoi dong ung dung phien dich Viet-Han...
echo Neu muon tat ung dung, dong cua so nay hoac bam Ctrl+C.
echo.

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0serve_app.ps1" -Port 4173

endlocal
