@echo off
chcp 65001 >nul
title Mana Rythu - Netlify Direct Deploy
echo ====================================================
echo Mana Rythu - Direct Netlify Deployer
echo Target Site: https://beautiful-cucurucho-6efc01.netlify.app/
echo ====================================================
echo.
cd /d "%~dp0"
echo Uploading and deploying latest files directly to your Netlify site...
call npx --yes netlify-cli deploy --prod --dir . --site beautiful-cucurucho-6efc01
echo.
echo ====================================================
echo Deployment Complete!
echo Open or refresh: https://beautiful-cucurucho-6efc01.netlify.app/
echo ====================================================
pause
