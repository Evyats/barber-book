Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$backendDir = Join-Path $root "backend"
$frontendDir = Join-Path $root "frontend"

function Assert-Command {
    param([string]$Name)
    if (-not (Get-Command $Name -ErrorAction SilentlyContinue)) {
        throw "Required command not found: $Name"
    }
}

Assert-Command docker
Assert-Command python
Assert-Command npm.cmd

Write-Host "Starting Postgres (docker compose)..."
$dockerScript = @"
Set-StrictMode -Version Latest
`$ErrorActionPreference = 'Stop'
Set-Location '$root'
docker compose up
"@

$backendScript = @"
Set-StrictMode -Version Latest
`$ErrorActionPreference = 'Stop'
Set-Location '$root'

`$maxAttempts = 60
`$attempt = 0
while (`$attempt -lt `$maxAttempts) {
  try {
    docker compose exec -T postgres pg_isready -U barber -d barberbook | Out-Null
    if (`$LASTEXITCODE -eq 0) {
      Write-Host 'Postgres is ready.'
      break
    }
  } catch {
    # Keep retrying until the timeout below.
  }
  `$attempt++
  Write-Host "Waiting for Postgres... (`$attempt/`$maxAttempts)"
  Start-Sleep -Seconds 2
}

if (`$attempt -ge `$maxAttempts) {
  throw 'Postgres did not become ready in time.'
}

Set-Location '$backendDir'
if (-not (Test-Path '.venv\Scripts\python.exe')) {
  python -m venv .venv
}
if (-not (Test-Path '.env')) {
  Copy-Item '.env.example' '.env'
}
& '.\.venv\Scripts\python.exe' -m pip install -r requirements.txt
& '.\.venv\Scripts\python.exe' -m uvicorn app.main:app --reload
"@

$frontendScript = @"
Set-StrictMode -Version Latest
`$ErrorActionPreference = 'Stop'
Set-Location '$frontendDir'
if (-not (Test-Path '.env')) {
  Copy-Item '.env.example' '.env'
}
if (-not (Test-Path 'node_modules')) {
  npm.cmd install
}
npm.cmd run dev
"@

Write-Host "Launching backend server window..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", $backendScript | Out-Null

Write-Host "Launching frontend server window..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", $frontendScript | Out-Null

Write-Host "Launching docker compose window..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", $dockerScript | Out-Null

Write-Host "All services started."
