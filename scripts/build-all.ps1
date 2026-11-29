# Build all microservices with Maven
$root = Resolve-Path "$PSScriptRoot\.."
$mvn = "$root\tools\apache-maven-3.9.9\bin\mvn.cmd"

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "  BuildAsset Logistics: Building All Microservices" -ForegroundColor Yellow
Write-Host "==========================================================" -ForegroundColor Cyan

Set-Location $root
if (Test-Path $mvn) {
    & $mvn clean package -DskipTests
} else {
    mvn clean package -DskipTests
}

if ($LASTEXITCODE -eq 0) {
    Write-Host "`n[SUCCESS] All microservice JAR artifacts compiled and packaged!" -ForegroundColor Green
} else {
    Write-Host "`n[ERROR] Build failed with exit code $LASTEXITCODE" -ForegroundColor Red
}
