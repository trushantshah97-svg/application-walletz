# WalletZ - Create .env File Script

Write-Host "=== WalletZ .env File Setup ===" -ForegroundColor Cyan
Write-Host ""

# Check if .env already exists
if (Test-Path .env) {
    Write-Host "⚠️  .env file already exists!" -ForegroundColor Yellow
    $overwrite = Read-Host "Do you want to overwrite it? (y/N)"
    if ($overwrite -ne "y" -and $overwrite -ne "Y") {
        Write-Host "Cancelled. Using existing .env file." -ForegroundColor Yellow
        exit
    }
}

# Check if .env.example exists
if (-not (Test-Path .env.example)) {
    Write-Host "❌ .env.example file not found!" -ForegroundColor Red
    Write-Host "Creating .env.example file..." -ForegroundColor Yellow
    # Create .env.example content
    $envExample = @"
# Server Configuration
PORT=3000
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=walletz
DB_USER=postgres
DB_PASSWORD=your_password

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRES_IN=7d

# Encryption
ENCRYPTION_KEY=your_32_character_encryption_key_here

# Administrator Bank Account
ADMIN_BANK_ACCOUNT_NUMBER=admin_account_number
ADMIN_BANK_ROUTING_NUMBER=admin_routing_number
ADMIN_BANK_NAME=WalletZ_Administrator_Bank

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
"@
    $envExample | Out-File -FilePath .env.example -Encoding utf8
    Write-Host "✅ Created .env.example file" -ForegroundColor Green
}

# Copy .env.example to .env
Copy-Item .env.example .env
Write-Host "✅ Created .env file from .env.example" -ForegroundColor Green
Write-Host ""

# Generate secrets
Write-Host "Generating secure secrets..." -ForegroundColor Yellow

# Generate JWT Secret
$jwtSecret = -join ((48..57) + (65..90) + (97..122) | Get-Random -Count 64 | ForEach-Object {[char]$_})
$jwtSecret = (New-Object System.Security.Cryptography.RNGCryptoServiceProvider).GetBytes(32) | ForEach-Object { $_.ToString("x2") } | Join-String

# Generate Encryption Key
$encryptionKey = (New-Object System.Security.Cryptography.RNGCryptoServiceProvider).GetBytes(32) | ForEach-Object { $_.ToString("x2") } | Join-String

Write-Host ""
Write-Host "=== Configuration Required ===" -ForegroundColor Cyan
Write-Host ""
Write-Host "Please edit .env file and set the following:" -ForegroundColor Yellow
Write-Host ""
Write-Host "1. DB_PASSWORD - Your PostgreSQL password" -ForegroundColor White
Write-Host "2. JWT_SECRET - Use this generated value:" -ForegroundColor White
Write-Host "   $jwtSecret" -ForegroundColor Green
Write-Host "3. ENCRYPTION_KEY - Use this generated value:" -ForegroundColor White
Write-Host "   $encryptionKey" -ForegroundColor Green
Write-Host ""

# Try to open .env file
$openFile = Read-Host "Do you want to open .env file in Notepad? (Y/n)"
if ($openFile -ne "n" -and $openFile -ne "N") {
    notepad .env
}

Write-Host ""
Write-Host "✅ Setup complete! Edit .env file with your configuration." -ForegroundColor Green
Write-Host ""

