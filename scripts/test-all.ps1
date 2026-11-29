# Run all unit and integration tests across all microservices
$root = Resolve-Path "$PSScriptRoot\.."
$mvn = "$root\tools\apache-maven-3.9.9\bin\mvn.cmd"

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "  BuildAsset Logistics: Running All Unit & Integration Tests" -ForegroundColor Yellow
Write-Host "==========================================================" -ForegroundColor Cyan

Set-Location $root
& $mvn test

if ($LASTEXITCODE -eq 0) {
    Write-Host "`n[SUCCESS] All unit and integration tests passed across all microservice modules!" -ForegroundColor Green
} else {
    Write-Host "`n[ERROR] Tests failed with exit code $LASTEXITCODE" -ForegroundColor Red
}
