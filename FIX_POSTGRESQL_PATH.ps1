# Fix PostgreSQL PATH Issue

Write-Host "=== Fixing PostgreSQL PATH ===" -ForegroundColor Cyan
Write-Host ""

# Common PostgreSQL installation paths
$possiblePaths = @(
    "C:\Program Files\PostgreSQL\16\bin",
    "C:\Program Files\PostgreSQL\15\bin",
    "C:\Program Files\PostgreSQL\14\bin",
    "C:\Program Files\PostgreSQL\13\bin",
    "C:\Program Files\PostgreSQL\12\bin"
)

Write-Host "Searching for PostgreSQL installation..." -ForegroundColor Yellow

$foundPath = $null
foreach ($path in $possiblePaths) {
    if (Test-Path $path) {
        $psqlPath = Join-Path $path "psql.exe"
        if (Test-Path $psqlPath) {
            $foundPath = $path
            Write-Host "✅ Found PostgreSQL at: $path" -ForegroundColor Green
            break
        }
    }
}

if (-not $foundPath) {
    Write-Host "❌ PostgreSQL not found in common locations." -ForegroundColor Red
    Write-Host ""
    Write-Host "Please find your PostgreSQL installation manually:" -ForegroundColor Yellow
    Write-Host "1. Check: C:\Program Files\PostgreSQL\" -ForegroundColor White
    Write-Host "2. Look for a folder with version number (14, 15, 16, etc.)" -ForegroundColor White
    Write-Host "3. Note the full path to the 'bin' folder" -ForegroundColor White
    Write-Host ""
    $manualPath = Read-Host "Enter PostgreSQL bin path (or press Enter to skip)"
    if ($manualPath -and (Test-Path $manualPath)) {
        $foundPath = $manualPath
    } else {
        Write-Host "❌ Cannot proceed without PostgreSQL path." -ForegroundColor Red
        exit 1
    }
}

Write-Host ""
Write-Host "PostgreSQL bin path: $foundPath" -ForegroundColor Cyan
Write-Host ""

# Test if psql works with full path
$psqlExe = Join-Path $foundPath "psql.exe"
if (Test-Path $psqlExe) {
    Write-Host "Testing PostgreSQL..." -ForegroundColor Yellow
    $version = & $psqlExe --version 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ PostgreSQL works: $version" -ForegroundColor Green
    }
}

Write-Host ""
Write-Host "=== Adding to PATH ===" -ForegroundColor Cyan
Write-Host ""

# Check if already in PATH
$currentPath = [Environment]::GetEnvironmentVariable("Path", "User")
if ($currentPath -like "*$foundPath*") {
    Write-Host "⚠️  PostgreSQL is already in User PATH" -ForegroundColor Yellow
} else {
    Write-Host "Adding to User PATH..." -ForegroundColor Yellow
    $newPath = $currentPath + ";" + $foundPath
    [Environment]::SetEnvironmentVariable("Path", $newPath, "User")
    Write-Host "✅ Added to User PATH" -ForegroundColor Green
}

# Also add to current session
$env:Path += ";$foundPath"
Write-Host "✅ Added to current session PATH" -ForegroundColor Green

Write-Host ""
Write-Host "=== Verification ===" -ForegroundColor Cyan
Write-Host ""

# Test psql command
Write-Host "Testing 'psql' command..." -ForegroundColor Yellow
try {
    $version = psql --version 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ SUCCESS! psql command works: $version" -ForegroundColor Green
        Write-Host ""
        Write-Host "⚠️  IMPORTANT: Close and reopen PowerShell for changes to take full effect!" -ForegroundColor Yellow
        Write-Host ""
        Write-Host "You can now use:" -ForegroundColor Cyan
        Write-Host "  psql --version" -ForegroundColor White
        Write-Host "  createdb -U postgres walletz" -ForegroundColor White
        Write-Host "  psql -U postgres -d walletz -f migrations\001_initial_schema.sql" -ForegroundColor White
    } else {
        Write-Host "⚠️  psql command found but may need PowerShell restart" -ForegroundColor Yellow
    }
} catch {
    Write-Host "⚠️  psql command may need PowerShell restart" -ForegroundColor Yellow
    Write-Host "   Close and reopen PowerShell, then test: psql --version" -ForegroundColor White
}

Write-Host ""
Write-Host "=== Alternative: Use Full Path ===" -ForegroundColor Cyan
Write-Host ""
Write-Host "If psql still doesn't work, use full path:" -ForegroundColor Yellow
Write-Host "  & `"$psqlExe`" --version" -ForegroundColor White
Write-Host "  & `"$foundPath\createdb.exe`" -U postgres walletz" -ForegroundColor White

