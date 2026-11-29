@echo off
title Stop BuildAsset Platform
cd /d "%~dp0\.."
echo Stopping all microservice ports (8761, 8080, 8081, 8082, 8083, 8084, 8085)...

for %%P in (8761 8080 8081 8082 8083 8084 8085) do (
    for /f "tokens=5" %%a in ('netstat -aon ^| findstr :%%P ^| findstr LISTENING') do (
        echo Killing PID %%a on port %%P...
        taskkill /F /PID %%a >nul 2>&1
    )
)

echo All services stopped.
