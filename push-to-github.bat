@echo off
chcp 65001 >nul
title Upload Mana Rythu to GitHub
echo ====================================================
echo 🌾 Mana Rythu - GitHub Uploader
echo Target: https://github.com/mohanpati/mana-rythu.git
echo ====================================================
echo.
cd /d "%~dp0"
git config http.sslBackend schannel
echo Uploading files to GitHub...
git push -u origin main
echo.
echo ====================================================
echo ✅ Upload Complete!
echo ====================================================
pause
