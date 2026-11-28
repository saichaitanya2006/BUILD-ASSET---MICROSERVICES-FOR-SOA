# Start all microservices for BuildAsset Logistics Platform
param(
    [switch]$BuildFirst,
    [switch]$OpenBrowser
)

$root = Resolve-Path "$PSScriptRoot\.."
$mvn = "$root\tools\apache-maven-3.9.9\bin\mvn.cmd"
$logDir = "$root\logs"

if (-not (Test-Path $logDir)) {
    New-Item -ItemType Directory -Path $logDir | Out-Null
}

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "  BuildAsset Logistics: Microservices Platform Launcher   " -ForegroundColor Yellow
Write-Host "==========================================================" -ForegroundColor Cyan

if ($BuildFirst) {
    Write-Host "`n[Build] Building all microservices with Maven..." -ForegroundColor Yellow
    Set-Location $root
    if (Test-Path $mvn) {
        & $mvn clean package -DskipTests
    } else {
        mvn clean package -DskipTests
    }
    if ($LASTEXITCODE -ne 0) {
        Write-Host "[ERROR] Build failed. Aborting startup." -ForegroundColor Red
        exit 1
    }
}

function Start-JavawService {
    param(
        [string]$ServiceName,
        [string]$ModuleDir,
        [int]$Port,
        [string]$JarName
    )

    $jarPath = "$root\$ModuleDir\target\$JarName"
    $serviceLog = "$logDir\$ModuleDir.log"

    if (-not (Test-Path $jarPath)) {
        # Check if any jar exists in target
        $existing = Get-ChildItem -Path "$root\$ModuleDir\target" -Filter "*.jar" -ErrorAction SilentlyContinue | Where-Object { $_.Name -notlike "*plain.jar" -and $_.Name -notlike "*sources.jar" } | Select-Object -First 1
        if ($existing) {
            $jarPath = $existing.FullName
        } else {
            Write-Host "Packaging $ModuleDir..." -ForegroundColor Yellow
            Set-Location "$root\$ModuleDir"
            if (Test-Path $mvn) {
                & $mvn package -DskipTests
            } else {
                mvn package -DskipTests
            }
            $existing = Get-ChildItem -Path "$root\$ModuleDir\target" -Filter "*.jar" -ErrorAction SilentlyContinue | Where-Object { $_.Name -notlike "*plain.jar" -and $_.Name -notlike "*sources.jar" } | Select-Object -First 1
            if ($existing) {
                $jarPath = $existing.FullName
            }
        }
    }

    Write-Host "Launching $ServiceName on port $Port..." -ForegroundColor Green
    
    $startInfo = New-Object System.Diagnostics.ProcessStartInfo
    $startInfo.FileName = "javaw.exe"
    $startInfo.Arguments = "-Dlogging.file.name=`"$serviceLog`" -jar `"$jarPath`""
    $startInfo.WorkingDirectory = "$root\$ModuleDir"
    $startInfo.UseShellExecute = $true
    $startInfo.WindowStyle = [System.Diagnostics.ProcessWindowStyle]::Hidden
    [System.Diagnostics.Process]::Start($startInfo) | Out-Null
}

# 1. Start Eureka Server (Service Registry)
Write-Host "`n>>> [1/7] Starting Service Registry (Eureka on :8761)..." -ForegroundColor Cyan
Start-JavawService -ServiceName "Eureka Service Registry" -ModuleDir "eureka-server" -Port 8761 -JarName "eureka-server-0.0.1-SNAPSHOT.jar" | Out-Null

Write-Host "Waiting for Eureka Registry to respond..." -ForegroundColor Gray
$retries = 0
while ($retries -lt 35) {
    try {
        $res = Invoke-WebRequest -Uri "http://localhost:8761" -UseBasicParsing -TimeoutSec 2 -ErrorAction Stop
        if ($res.StatusCode -eq 200) {
            Write-Host "[READY] Eureka Server is online on http://localhost:8761" -ForegroundColor Green
            break
        }
    } catch {
        Start-Sleep -Seconds 1
        $retries++
    }
}

# 2. Start Core Domain Services
Write-Host "`n>>> [2/7] Starting Auth Service (:8081)..." -ForegroundColor Cyan
Start-JavawService -ServiceName "Auth Service"        -ModuleDir "auth-service"       -Port 8081 -JarName "auth-service-0.0.1-SNAPSHOT.jar" | Out-Null

Write-Host ">>> [3/7] Starting Contractor Service (:8082)..." -ForegroundColor Cyan
Start-JavawService -ServiceName "Contractor Service"  -ModuleDir "contractor-service" -Port 8082 -JarName "contractor-service-0.0.1-SNAPSHOT.jar" | Out-Null

Write-Host ">>> [4/7] Starting Equipment Service (:8083)..." -ForegroundColor Cyan
Start-JavawService -ServiceName "Equipment Service"   -ModuleDir "equipment-service"  -Port 8083 -JarName "equipment-service-0.0.1-SNAPSHOT.jar" | Out-Null

Write-Host ">>> [5/7] Starting Dispatch Service (:8084)..." -ForegroundColor Cyan
Start-JavawService -ServiceName "Dispatch Service"    -ModuleDir "dispatch-service"   -Port 8084 -JarName "dispatch-service-0.0.1-SNAPSHOT.jar" | Out-Null

Write-Host ">>> [6/7] Starting Rental Service (:8085)..." -ForegroundColor Cyan
Start-JavawService -ServiceName "Rental Service"      -ModuleDir "rental-service"     -Port 8085 -JarName "rental-service-0.0.1-SNAPSHOT.jar" | Out-Null

Write-Host "`nWaiting 10 seconds for domain services to initialize..." -ForegroundColor Gray
Start-Sleep -Seconds 10

# 3. Start API Gateway
Write-Host "`n>>> [7/7] Starting API Gateway (:8080)..." -ForegroundColor Cyan
Start-JavawService -ServiceName "API Gateway"         -ModuleDir "api-gateway"        -Port 8080 -JarName "api-gateway-0.0.1-SNAPSHOT.jar" | Out-Null

Write-Host "`nWaiting for API Gateway to respond..." -ForegroundColor Gray
$retries = 0
while ($retries -lt 35) {
    try {
        $res = Invoke-WebRequest -Uri "http://localhost:8080" -UseBasicParsing -TimeoutSec 2 -ErrorAction Stop
        if ($res.StatusCode -eq 200) {
            Write-Host "[READY] API Gateway & UI are online on http://localhost:8080" -ForegroundColor Green
            break
        }
    } catch {
        Start-Sleep -Seconds 1
        $retries++
    }
}

Write-Host "`n==========================================================" -ForegroundColor Cyan
Write-Host "  BuildAsset Platform Successfully Started!" -ForegroundColor Green
Write-Host "  - Web Portal & API Gateway: http://localhost:8080" -ForegroundColor Yellow
Write-Host "  - Eureka Registry Dashboard: http://localhost:8761" -ForegroundColor Yellow
Write-Host "  - Auth Service API:         http://localhost:8081" -ForegroundColor Gray
Write-Host "  - Contractor Service API:   http://localhost:8082" -ForegroundColor Gray
Write-Host "  - Equipment Service API:    http://localhost:8083" -ForegroundColor Gray
Write-Host "  - Dispatch Service API:     http://localhost:8084" -ForegroundColor Gray
Write-Host "  - Rental Service API:       http://localhost:8085" -ForegroundColor Gray
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "To stop all services, run: .\scripts\stop-all.ps1" -ForegroundColor Cyan

if ($OpenBrowser) {
    Start-Process "http://localhost:8080"
}
