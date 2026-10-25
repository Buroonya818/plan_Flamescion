@echo off
setlocal
chcp 65001 >nul
title Flamescion - Local Website
pushd "%~dp0"
if errorlevel 1 (
  echo Unable to open the project folder.
  pause
  exit /b 1
)
where node >nul 2>&1
if errorlevel 1 (
  echo Node.js was not found. Install Node.js 24 LTS, then double-click this file again.
  pause
  popd
  exit /b 1
)
node "%~dp0scripts\start-site.mjs" %*
set "RESULT=%ERRORLEVEL%"
if not "%RESULT%"=="0" pause
popd
exit /b %RESULT%
