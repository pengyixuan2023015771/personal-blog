# 🚀 快速开始 - GitHub 仓库准备

## ✅ 已完成

1. ✅ Git 仓库已初始化
2. ✅ 代码已提交到本地
3. ✅ GitHub 仓库已创建：**https://github.com/pengyixuan2023015771/personal-blog**
4. ✅ 远程仓库已配置

## 📤 推送代码到 GitHub

### 步骤 1: 创建 Personal Access Token

GitHub 已不再支持密码认证，需要使用 Personal Access Token：

1. 访问：https://github.com/settings/tokens
2. 点击 **Generate new token** → **Generate new token (classic)**
3. 填写说明：`Personal Blog Deployment`
4. 选择过期时间（建议选择较长时间）
5. **勾选权限**：`repo`（完整仓库访问权限）
6. 点击 **Generate token**
7. **⚠️ 重要**：复制 token 并保存（只显示一次！）

### 步骤 2: 推送代码

在项目目录下执行：

```bash
git push -u origin main
```

**当提示输入用户名和密码时：**
- **Username**: 输入你的 GitHub 用户名（`pengyixuan2023015771`）
- **Password**: 输入刚才创建的 **Personal Access Token**（不是 GitHub 密码）

### 步骤 3: 验证

推送成功后，访问以下链接查看代码：
**https://github.com/pengyixuan2023015771/personal-blog**

## 🔄 后续更新代码

以后修改代码后，使用以下命令：

```bash
# 添加更改
git add .

# 提交更改
git commit -m "描述你的更改"

# 推送到 GitHub
git push
```

## 📝 下一步：部署到 Netlify

代码推送成功后，继续：

1. 登录 [Netlify](https://app.netlify.com/)
2. 点击 **Add new site** → **Import an existing project**
3. 选择 **GitHub** 并授权
4. 选择仓库：`pengyixuan2023015771/personal-blog`
5. 配置环境变量（参考 [NETLIFY_DEPLOY.md](./NETLIFY_DEPLOY.md)）
6. 部署！

## 📚 相关文档

- **详细 GitHub 设置**: [GITHUB_SETUP.md](./GITHUB_SETUP.md)
- **Netlify 部署指南**: [NETLIFY_DEPLOY.md](./NETLIFY_DEPLOY.md)
- **部署检查清单**: [DEPLOY_CHECKLIST.md](./DEPLOY_CHECKLIST.md)

## ⚠️ 常见问题

### 推送失败：认证错误

**解决方案**：使用 Personal Access Token 而不是密码

### 推送失败：网络错误

**解决方案**：
1. 检查网络连接
2. 稍后重试
3. 或使用 GitHub Desktop 客户端

### 找不到 .env.example

**解决方案**：文件已创建，如果看不到，运行：
```bash
# Windows PowerShell
New-Item -Path .env.example -ItemType File -Force
Set-Content -Path .env.example -Value "VITE_SUPABASE_URL=https://your-project.supabase.co`nVITE_SUPABASE_ANON_KEY=your-anon-key-here"
```

