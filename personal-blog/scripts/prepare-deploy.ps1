# PowerShell 部署准备脚本
# 用于检查项目是否准备好部署到 Netlify

Write-Host "🚀 检查部署准备情况..." -ForegroundColor Cyan
Write-Host ""

$errors = @()

# 检查 .env.example
if (Test-Path ".env.example") {
    Write-Host "✅ .env.example 文件存在" -ForegroundColor Green
} else {
    Write-Host "❌ .env.example 文件不存在" -ForegroundColor Red
    $errors += ".env.example"
}

# 检查 netlify.toml
if (Test-Path "netlify.toml") {
    Write-Host "✅ netlify.toml 文件存在" -ForegroundColor Green
} else {
    Write-Host "❌ netlify.toml 文件不存在" -ForegroundColor Red
    $errors += "netlify.toml"
}

# 检查 package.json
if (Test-Path "package.json") {
    Write-Host "✅ package.json 文件存在" -ForegroundColor Green
    
    $packageJson = Get-Content "package.json" | ConvertFrom-Json
    if ($packageJson.scripts.build) {
        Write-Host "✅ build 脚本已配置" -ForegroundColor Green
    } else {
        Write-Host "❌ build 脚本未找到" -ForegroundColor Red
        $errors += "build script"
    }
} else {
    Write-Host "❌ package.json 文件不存在" -ForegroundColor Red
    $errors += "package.json"
}

# 检查 Git 仓库
if (Test-Path ".git") {
    Write-Host "✅ Git 仓库已初始化" -ForegroundColor Green
    
    $gitStatus = git status --porcelain 2>$null
    if ($gitStatus) {
        Write-Host "⚠️  有未提交的更改，建议先提交" -ForegroundColor Yellow
    } else {
        Write-Host "✅ 所有更改已提交" -ForegroundColor Green
    }
} else {
    Write-Host "⚠️  Git 仓库未初始化" -ForegroundColor Yellow
}

# 检查 node_modules
if (Test-Path "node_modules") {
    Write-Host "✅ 依赖已安装" -ForegroundColor Green
} else {
    Write-Host "⚠️  依赖未安装，运行: npm install" -ForegroundColor Yellow
}

# 尝试构建
Write-Host ""
Write-Host "🔨 测试构建..." -ForegroundColor Cyan

$buildOutput = npm run build 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ 构建成功" -ForegroundColor Green
    
    # 检查 dist 目录
    if (Test-Path "dist") {
        Write-Host "✅ dist 目录已生成" -ForegroundColor Green
        $fileCount = (Get-ChildItem -Path "dist" -Recurse -File).Count
        Write-Host "📦 构建文件数量: $fileCount" -ForegroundColor Cyan
    } else {
        Write-Host "❌ dist 目录未生成" -ForegroundColor Red
        $errors += "dist directory"
    }
} else {
    Write-Host "❌ 构建失败，请检查错误信息" -ForegroundColor Red
    Write-Host $buildOutput
    $errors += "build"
}

Write-Host ""

if ($errors.Count -eq 0) {
    Write-Host "✨ 项目已准备好部署！" -ForegroundColor Green
    Write-Host ""
    Write-Host "下一步：" -ForegroundColor Cyan
    Write-Host "1. 确保代码已推送到 GitHub"
    Write-Host "2. 在 Netlify 中导入项目"
    Write-Host "3. 设置环境变量"
    Write-Host "4. 部署！"
    Write-Host ""
    Write-Host "详细指南请查看: NETLIFY_DEPLOY.md" -ForegroundColor Yellow
} else {
    Write-Host "❌ 发现以下问题：" -ForegroundColor Red
    foreach ($error in $errors) {
        Write-Host "  - $error" -ForegroundColor Red
    }
    exit 1
}

