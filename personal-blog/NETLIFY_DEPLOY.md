# Netlify 部署指南

本指南将帮助你使用 Netlify 部署个人博客项目。

## 前置条件

1. ✅ GitHub 账号和仓库
2. ✅ Netlify 账号（免费版即可）
3. ✅ Supabase 项目已配置完成

## 部署步骤

### 方法一：通过 Netlify 网站界面部署（推荐）

#### 1. 准备 GitHub 仓库

确保你的代码已推送到 GitHub：

```bash
# 如果还没有初始化 Git
git init
git add .
git commit -m "Initial commit"

# 添加远程仓库（替换为你的仓库地址）
git remote add origin https://github.com/your-username/your-repo.git
git branch -M main
git push -u origin main
```

#### 2. 在 Netlify 中创建新站点

1. 登录 [Netlify](https://app.netlify.com/)
2. 点击 **Add new site** → **Import an existing project**
3. 选择 **GitHub** 作为 Git 提供商
4. 授权 Netlify 访问你的 GitHub 账号（如果首次使用）
5. 选择你的仓库

#### 3. 配置构建设置

Netlify 会自动检测 `netlify.toml` 文件，但你可以手动确认：

- **Build command**: `npm run build`
- **Publish directory**: `dist`
- **Base directory**: （留空）

#### 4. 配置环境变量

在 **Site settings** → **Environment variables** 中添加：

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

**如何获取 Supabase 配置：**
1. 登录 [Supabase Dashboard](https://app.supabase.com/)
2. 选择你的项目
3. 进入 **Settings** → **API**
4. 复制 **Project URL** 作为 `VITE_SUPABASE_URL`
5. 复制 **anon public** key 作为 `VITE_SUPABASE_ANON_KEY`

#### 5. 部署

点击 **Deploy site**，Netlify 会自动：
- 安装依赖 (`npm install`)
- 运行构建命令 (`npm run build`)
- 部署到 CDN

部署完成后，你会获得一个类似 `https://your-site-name.netlify.app` 的 URL。

### 方法二：使用 Netlify CLI 部署

#### 1. 安装 Netlify CLI

```bash
npm install -g netlify-cli
```

#### 2. 登录 Netlify

```bash
netlify login
```

#### 3. 初始化项目

```bash
netlify init
```

按照提示：
- 选择 **Create & configure a new site**
- 输入站点名称（或使用默认）
- 确认构建命令：`npm run build`
- 确认发布目录：`dist`

#### 4. 设置环境变量

```bash
netlify env:set VITE_SUPABASE_URL "https://your-project.supabase.co"
netlify env:set VITE_SUPABASE_ANON_KEY "your-anon-key-here"
```

#### 5. 部署

```bash
# 构建并部署
netlify deploy --prod
```

## 持续部署（CI/CD）

一旦连接了 GitHub 仓库，Netlify 会自动：

- ✅ 监听 `main` 分支的推送
- ✅ 自动触发构建和部署
- ✅ 为每个 Pull Request 创建预览部署

### 自定义部署分支

在 Netlify 控制台：
1. **Site settings** → **Build & deploy** → **Continuous Deployment**
2. 在 **Production branch** 中设置你的主分支（默认是 `main`）

## 自定义域名

### 添加自定义域名

1. 在 Netlify 控制台，进入 **Site settings** → **Domain management**
2. 点击 **Add custom domain**
3. 输入你的域名（如 `blog.example.com`）
4. 按照提示配置 DNS 记录

### DNS 配置

添加以下 DNS 记录：

**类型 A 记录：**
```
名称: @ 或 blog
值: 75.2.60.5
```

**或 CNAME 记录：**
```
名称: @ 或 blog
值: your-site-name.netlify.app
```

## 环境变量管理

### 生产环境变量

在 Netlify 控制台设置的环境变量会自动应用到生产环境。

### 分支部署变量

可以为不同分支设置不同的环境变量：
1. **Site settings** → **Environment variables**
2. 点击变量旁边的 **Edit**
3. 选择适用的 **Scopes**（Production、Deploy previews、Branch deploys）

## 构建优化

### 缓存配置

Netlify 会自动缓存 `node_modules`，但你可以通过 `netlify.toml` 进一步优化：

```toml
[build]
  command = "npm run build"
  publish = "dist"

# 缓存 node_modules（已在 netlify.toml 中配置）
```

### 构建时间优化

- 使用 `npm ci` 替代 `npm install`（在 CI 环境中更快）
- 考虑使用 [Netlify Build Plugins](https://docs.netlify.com/integrations/build-plugins/)

## 故障排查

### 构建失败

1. **检查构建日志**
   - 在 Netlify 控制台的 **Deploys** 标签页查看详细日志
   - 查找错误信息

2. **常见问题**
   - 环境变量未设置：确保所有 `VITE_*` 变量都已配置
   - 依赖安装失败：检查 `package.json` 和 `package-lock.json`
   - TypeScript 错误：运行 `npm run build` 本地测试

### 运行时错误

1. **检查浏览器控制台**
   - 打开开发者工具查看错误
   - 确认 Supabase 连接正常

2. **检查环境变量**
   - 确认生产环境变量已正确设置
   - 变量名必须以 `VITE_` 开头才能在前端使用

### 路由问题

如果刷新页面出现 404：
- 确认 `netlify.toml` 中的重定向规则已配置
- 所有路由应重定向到 `/index.html`

## 性能优化

### 启用 Netlify 功能

1. **Image Optimization**
   - 自动优化图片
   - 在 **Site settings** → **Build & deploy** → **Post processing** 中启用

2. **Asset Optimization**
   - 自动压缩 CSS/JS
   - 默认启用

3. **CDN 缓存**
   - Netlify 使用全球 CDN
   - 静态资源自动缓存

## 监控和分析

### Netlify Analytics

1. 在 **Site settings** → **Analytics** 中启用
2. 查看访问统计、性能指标等

### 错误监控

考虑集成：
- [Sentry](https://sentry.io/) - 错误追踪
- [LogRocket](https://logrocket.com/) - 会话重放

## 更新部署

### 自动更新

每次推送到 `main` 分支会自动触发部署。

### 手动触发

在 Netlify 控制台：
1. **Deploys** 标签页
2. 点击 **Trigger deploy** → **Deploy site**

### 回滚

1. 在 **Deploys** 标签页
2. 找到之前的部署
3. 点击 **Publish deploy**

## 安全建议

1. ✅ 不要在代码中硬编码 API 密钥
2. ✅ 使用环境变量存储敏感信息
3. ✅ 定期更新依赖包
4. ✅ 启用 Netlify 的安全头（已在 `netlify.toml` 中配置）

## 下一步

- 📖 阅读 [Netlify 文档](https://docs.netlify.com/)
- 🔧 配置 [Netlify Functions](https://docs.netlify.com/functions/overview/)（如果需要服务器端功能）
- 📊 设置 [Netlify Forms](https://docs.netlify.com/forms/setup/)（如果需要表单功能）
- 🚀 探索 [Netlify Edge Functions](https://docs.netlify.com/edge-functions/overview/)

## 支持

如遇问题：
- 📚 [Netlify 文档](https://docs.netlify.com/)
- 💬 [Netlify 社区](https://answers.netlify.com/)
- 🐛 [GitHub Issues](https://github.com/netlify/cli/issues)

