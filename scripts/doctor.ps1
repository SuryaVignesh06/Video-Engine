$ErrorActionPreference = "Continue"
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

Write-Host "`n=== Antigravity Video Engine Doctor ===" -ForegroundColor Cyan

if (Test-Path ".venv\Scripts\python.exe") {
    & ".venv\Scripts\python.exe" -m engine.cli doctor
} else {
    Write-Host "[ERROR] Python .venv missing at $root\.venv" -ForegroundColor Red
}

Write-Host "`n--- Node / Remotion Check ---" -ForegroundColor Cyan
Write-Host ("node: " + (node -v))
if (Test-Path "node_modules\@remotion\cli\remotion-cli.js") {
    Write-Host "remotion CLI: OK" -ForegroundColor Green
    npx remotion versions
} else {
    Write-Host "remotion CLI: MISSING (run npm install)" -ForegroundColor Red
}
