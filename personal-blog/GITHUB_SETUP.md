# GitHub 仓库设置指南

## ✅ 已完成

1. ✅ Git 仓库已初始化
2. ✅ 代码已提交到本地仓库
3. ✅ GitHub 仓库已创建：`https://github.com/pengyixuan2023015771/personal-blog`
4. ✅ 远程仓库已添加

## 📤 推送代码到 GitHub

### 方法一：使用 HTTPS（推荐）

如果推送失败，可以手动执行：

```bash
# 确认远程仓库
git remote -v

# 推送代码（如果遇到认证问题，会提示输入 GitHub 用户名和 Personal Access Token）
git push -u origin main
```

**如果提示需要认证：**
1. GitHub 已不再支持密码认证
2. 需要使用 **Personal Access Token (PAT)**
3. 创建 PAT：GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
4. 生成新 token，勾选 `repo` 权限
5. 推送时，用户名输入你的 GitHub 用户名，密码输入 token

### 方法二：使用 SSH

如果你配置了 SSH 密钥：

```bash
# 更改远程仓库地址为 SSH
git remote set-url origin git@github.com:pengyixuan2023015771/personal-blog.git

# 推送
git push -u origin main
```

### 方法三：使用 GitHub Desktop

1. 下载 [GitHub Desktop](https://desktop.github.com/)
2. 登录你的 GitHub 账号
3. 添加本地仓库
4. 点击 "Publish repository"

## 🔗 仓库信息

- **仓库地址**: https://github.com/pengyixuan2023015771/personal-blog
- **仓库名称**: personal-blog
- **描述**: 个人博客系统 - 使用 Vue 3 + Supabase + Netlify 构建的多作者博客平台
- **可见性**: 公开（Public）

## 📝 后续操作

推送成功后，你可以：

1. **在 GitHub 上查看代码**
   - 访问：https://github.com/pengyixuan2023015771/personal-blog

2. **继续开发**
   ```bash
   # 修改代码后
   git add .
   git commit -m "描述你的更改"
   git push
   ```

3. **部署到 Netlify**
   - 参考 [NETLIFY_DEPLOY.md](./NETLIFY_DEPLOY.md)
   - 在 Netlify 中导入这个 GitHub 仓库

## 🔐 创建 Personal Access Token

如果推送时遇到认证问题：

1. 访问：https://github.com/settings/tokens
2. 点击 **Generate new token** → **Generate new token (classic)**
3. 填写说明（如：Personal Blog Deployment）
4. 选择过期时间
5. 勾选权限：**repo**（完整仓库访问权限）
6. 点击 **Generate token**
7. **复制 token**（只显示一次，请保存好）
8. 推送时，密码输入这个 token

## ⚠️ 注意事项

- ✅ `.env` 文件已在 `.gitignore` 中，不会被提交
- ✅ `node_modules` 和 `dist` 不会被提交
- ✅ 敏感信息（如 API 密钥）不要提交到仓库
- ✅ 使用 `.env.example` 作为环境变量模板

## 🚀 下一步

代码推送成功后，继续：

1. **部署到 Netlify**
   - 登录 [Netlify](https://app.netlify.com/)
   - 导入 GitHub 仓库
   - 配置环境变量
   - 部署！

2. **查看详细部署指南**
   - [NETLIFY_DEPLOY.md](./NETLIFY_DEPLOY.md)
