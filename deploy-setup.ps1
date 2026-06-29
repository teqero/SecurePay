#!/usr/bin/env pwsh

# 🚀 Script de Setup para Deploy SecurePay (Vercel + Supabase)

Write-Host "================================" -ForegroundColor Cyan
Write-Host "  SecurePay Deployment Setup" -ForegroundColor Green
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""

# Cores
$success = "Green"
$warning = "Yellow"
$error_color = "Red"

# 1. Verificar requisitos
Write-Host "📋 Verificando requisitos..." -ForegroundColor Cyan

$checks = @{
    "Node.js" = { node --version }
    "npm" = { npm --version }
    "Git" = { git --version }
}

foreach ($check in $checks.GetEnumerator()) {
    try {
        $version = & $check.Value
        Write-Host "  ✅ $($check.Name): $version" -ForegroundColor $success
    }
    catch {
        Write-Host "  ❌ $($check.Name): NÃO INSTALADO" -ForegroundColor $error_color
    }
}

Write-Host ""

# 2. Verificar ficheiros importantes
Write-Host "📁 Verificando ficheiros..." -ForegroundColor Cyan

$files = @(
    "package.json",
    "src/app.js",
    "config/database.js",
    "vercel.json",
    ".env.example"
)

foreach ($file in $files) {
    if (Test-Path $file) {
        Write-Host "  ✅ $file" -ForegroundColor $success
    } else {
        Write-Host "  ⚠️  $file não encontrado" -ForegroundColor $warning
    }
}

Write-Host ""

# 3. Gerar credenciais de teste
Write-Host "🔐 Gerando JWT_SECRET de teste..." -ForegroundColor Cyan
$jwtSecret = -join ((65..90) + (97..122) + (48..57) | Get-Random -Count 32 | % {[char]$_})
Write-Host "  Chave: $jwtSecret" -ForegroundColor $success
Write-Host ""

# 4. Menu interativo
Write-Host "🎯 O que deseja fazer?" -ForegroundColor Cyan
Write-Host "  1. Configurar .env local (com Supabase)"
Write-Host "  2. Testar conexão com base de dados"
Write-Host "  3. Instalar dependências"
Write-Host "  4. Ver instruções Vercel"
Write-Host "  5. Ver instruções Supabase"
Write-Host "  6. Sair"
Write-Host ""

$choice = Read-Host "Escolha uma opção (1-6)"

switch ($choice) {
    "1" {
        Write-Host ""
        Write-Host "⚙️  Configurando .env..." -ForegroundColor Cyan
        
        $dbHost = Read-Host "DB_HOST (ex: db.xxxxx.supabase.co)"
        $dbUser = Read-Host "DB_USER (ex: postgres)"
        $dbPassword = Read-Host "DB_PASSWORD" -AsSecureString
        $dbPassword = [System.Net.NetworkCredential]::new('', $dbPassword).Password
        
        $env_content = @"
# Database Configuration (Supabase PostgreSQL)
DB_HOST=$dbHost
DB_PORT=5432
DB_NAME=postgres
DB_USER=$dbUser
DB_PASSWORD=$dbPassword

# Server Configuration
NODE_ENV=development
PORT=3001

# Security
JWT_SECRET=$jwtSecret

# CORS Configuration
CORS_ORIGIN=http://localhost:3001,http://localhost:3000

# Logging
LOG_LEVEL=info
"@
        
        $env_content | Out-File -FilePath ".env" -Encoding UTF8
        Write-Host "  ✅ .env criado com sucesso!" -ForegroundColor $success
    }
    
    "2" {
        Write-Host ""
        Write-Host "🧪 Testando conexão com base de dados..." -ForegroundColor Cyan
        
        if (Test-Path ".env") {
            Write-Host "  ✅ .env encontrado" -ForegroundColor $success
            npm install
            npm run dev
        } else {
            Write-Host "  ❌ .env não encontrado. Configure primeiro (opção 1)" -ForegroundColor $error_color
        }
    }
    
    "3" {
        Write-Host ""
        Write-Host "📦 Instalando dependências..." -ForegroundColor Cyan
        npm install
        Write-Host "  ✅ Dependências instaladas!" -ForegroundColor $success
    }
    
    "4" {
        Write-Host ""
        Write-Host "🚀 Instruções Vercel:" -ForegroundColor Cyan
        Get-Content "DEPLOYMENT_GUIDE.md" | Select-String -Pattern "## 🚀 Passo 2" -A 50
    }
    
    "5" {
        Write-Host ""
        Write-Host "🗄️  Instruções Supabase:" -ForegroundColor Cyan
        Get-Content "DEPLOYMENT_GUIDE.md" | Select-String -Pattern "## 🗄️" -A 50
    }
    
    "6" {
        Write-Host ""
        Write-Host "Até logo! 👋" -ForegroundColor Green
        exit
    }
    
    default {
        Write-Host "  ❌ Opção inválida" -ForegroundColor $error_color
    }
}

Write-Host ""
Write-Host "================================" -ForegroundColor Cyan
Write-Host "  Documentação completa em:" -ForegroundColor Green
Write-Host "  DEPLOYMENT_GUIDE.md" -ForegroundColor Yellow
Write-Host "================================" -ForegroundColor Cyan
