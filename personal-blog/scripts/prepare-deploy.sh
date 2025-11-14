#!/bin/bash

# 部署准备脚本
# 用于检查项目是否准备好部署到 Netlify

echo "🚀 检查部署准备情况..."
echo ""

# 检查 .env.example
if [ ! -f ".env.example" ]; then
  echo "❌ .env.example 文件不存在"
  exit 1
else
  echo "✅ .env.example 文件存在"
fi

# 检查 netlify.toml
if [ ! -f "netlify.toml" ]; then
  echo "❌ netlify.toml 文件不存在"
  exit 1
else
  echo "✅ netlify.toml 文件存在"
fi

# 检查 package.json
if [ ! -f "package.json" ]; then
  echo "❌ package.json 文件不存在"
  exit 1
else
  echo "✅ package.json 文件存在"
fi

# 检查构建脚本
if grep -q '"build"' package.json; then
  echo "✅ build 脚本已配置"
else
  echo "❌ build 脚本未找到"
  exit 1
fi

# 检查 Git 仓库
if [ -d ".git" ]; then
  echo "✅ Git 仓库已初始化"
  
  # 检查是否有未提交的更改
  if [ -n "$(git status --porcelain)" ]; then
    echo "⚠️  有未提交的更改，建议先提交"
  else
    echo "✅ 所有更改已提交"
  fi
else
  echo "⚠️  Git 仓库未初始化"
fi

# 检查 node_modules
if [ -d "node_modules" ]; then
  echo "✅ 依赖已安装"
else
  echo "⚠️  依赖未安装，运行: npm install"
fi

# 尝试构建
echo ""
echo "🔨 测试构建..."
if npm run build > /dev/null 2>&1; then
  echo "✅ 构建成功"
  
  # 检查 dist 目录
  if [ -d "dist" ]; then
    echo "✅ dist 目录已生成"
    echo "📦 构建文件数量: $(find dist -type f | wc -l)"
  else
    echo "❌ dist 目录未生成"
    exit 1
  fi
else
  echo "❌ 构建失败，请检查错误信息"
  exit 1
fi

echo ""
echo "✨ 项目已准备好部署！"
echo ""
echo "下一步："
echo "1. 确保代码已推送到 GitHub"
echo "2. 在 Netlify 中导入项目"
echo "3. 设置环境变量"
echo "4. 部署！"
echo ""
echo "详细指南请查看: NETLIFY_DEPLOY.md"

