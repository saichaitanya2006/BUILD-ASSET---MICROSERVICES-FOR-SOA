@echo off
title BuildAsset Platform Launcher
cd /d "%~dp0\.."
echo ==========================================================
echo   Starting BuildAsset Platform in Background...
echo ==========================================================

if not exist logs mkdir logs

echo [1/7] Starting Eureka Service Registry (Port 8761)...
start "Eureka Server" /B javaw -Dlogging.file.name="logs\eureka-server.log" -jar "eureka-server\target\eureka-server-0.0.1-SNAPSHOT.jar"

timeout /t 10 /nobreak >nul

echo [2/7] Starting Auth Service (Port 8081)...
start "Auth Service" /B javaw -Dlogging.file.name="logs\auth-service.log" -jar "auth-service\target\auth-service-0.0.1-SNAPSHOT.jar"

echo [3/7] Starting Contractor Service (Port 8082)...
start "Contractor Service" /B javaw -Dlogging.file.name="logs\contractor-service.log" -jar "contractor-service\target\contractor-service-0.0.1-SNAPSHOT.jar"

echo [4/7] Starting Equipment Service (Port 8083)...
start "Equipment Service" /B javaw -Dlogging.file.name="logs\equipment-service.log" -jar "equipment-service\target\equipment-service-0.0.1-SNAPSHOT.jar"

echo [5/7] Starting Dispatch Service (Port 8084)...
start "Dispatch Service" /B javaw -Dlogging.file.name="logs\dispatch-service.log" -jar "dispatch-service\target\dispatch-service-0.0.1-SNAPSHOT.jar"

echo [6/7] Starting Rental Service (Port 8085)...
start "Rental Service" /B javaw -Dlogging.file.name="logs\rental-service.log" -jar "rental-service\target\rental-service-0.0.1-SNAPSHOT.jar"

timeout /t 10 /nobreak >nul

echo [7/7] Starting API Gateway (Port 8080)...
start "API Gateway" /B javaw -Dlogging.file.name="logs\api-gateway.log" -jar "api-gateway\target\api-gateway-0.0.1-SNAPSHOT.jar"

timeout /t 8 /nobreak >nul

echo ==========================================================
echo   BuildAsset Platform is now running in the background!
echo   Web Portal: http://localhost:8080
echo   Eureka:     http://localhost:8761
echo   Auth:       http://localhost:8081
echo   Contractor: http://localhost:8082
echo   Equipment:  http://localhost:8083
echo   Dispatch:   http://localhost:8084
echo   Rental:     http://localhost:8085
echo ==========================================================
start http://localhost:8080
