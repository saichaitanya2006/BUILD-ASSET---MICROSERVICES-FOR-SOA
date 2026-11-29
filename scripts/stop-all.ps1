# Stop all running microservices for BuildAsset Logistics Platform
$ports = @(8761, 8080, 8081, 8082, 8083, 8084, 8085)

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "  Stopping BuildAsset Logistics Microservices             " -ForegroundColor Yellow
Write-Host "==========================================================" -ForegroundColor Cyan

foreach ($port in $ports) {
    try {
        $netstat = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue
        if ($netstat) {
            $pids = $netstat | Select-Object -ExpandProperty OwningProcess -Unique
            foreach ($p in $pids) {
                Write-Host "Terminating process PID $p listening on port $port..." -ForegroundColor Yellow
                Stop-Process -Id $p -Force -ErrorAction SilentlyContinue
            }
            Write-Host "Port $port freed." -ForegroundColor Green
        } else {
            Write-Host "Port $port is already inactive." -ForegroundColor Gray
        }
    } catch {
        Write-Host "Could not inspect port $port : $_" -ForegroundColor Red
    }
}

Write-Host "`n[SUCCESS] All platform services stopped." -ForegroundColor Green
