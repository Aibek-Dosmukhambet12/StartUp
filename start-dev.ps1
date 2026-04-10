# Set Node.js path
$NODE_PATH = "C:\nodejs\node-v20.9.0-win-x64"
$env:PATH = "$NODE_PATH;$NODE_PATH\bin;$env:PATH"

# Set working directory
Set-Location "C:\Users\ENTER7777\Desktop\StartUp-main"

Write-Host "🔧 Setting up Node.js environment..." -ForegroundColor Green
Write-Host "Node version: " -NoNewline
& "$NODE_PATH\node.exe" --version

Write-Host "npm version: " -NoNewline
& "$NODE_PATH\npm.cmd" --version

Write-Host "`n📦 Installing dependencies..." -ForegroundColor Green
& "$NODE_PATH\npm.cmd" install

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ npm install failed" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host "`n🚀 Starting development server..." -ForegroundColor Green
& "$NODE_PATH\npm.cmd" run dev
