# 部署检查清单

在部署到 Netlify 之前，请确保完成以下步骤：

## ✅ 代码准备

- [ ] 所有代码已提交到 Git
- [ ] 已创建 `.env.example` 文件（已创建 ✅）
- [ ] `.env` 文件已添加到 `.gitignore`（已添加 ✅）
- [ ] `netlify.toml` 配置文件已就绪（已配置 ✅）

## ✅ GitHub 仓库

- [ ] 代码已推送到 GitHub 仓库
- [ ] 仓库是公开的，或已授权 Netlify 访问私有仓库
- [ ] 主分支名称正确（通常是 `main` 或 `master`）

## ✅ Supabase 配置

- [ ] Supabase 项目已创建
- [ ] 已获取 `VITE_SUPABASE_URL`
- [ ] 已获取 `VITE_SUPABASE_ANON_KEY`
- [ ] 数据库表结构已创建
- [ ] RLS（行级安全）策略已配置

## ✅ 本地测试

- [ ] 运行 `npm install` 成功
- [ ] 运行 `npm run build` 成功
- [ ] 本地预览 `npm run preview` 正常
- [ ] 所有功能在本地测试通过

## ✅ Netlify 配置

- [ ] 已创建 Netlify 账号
- [ ] 已连接 GitHub 账号
- [ ] 已选择正确的仓库
- [ ] 已设置环境变量：
  - [ ] `VITE_SUPABASE_URL`
  - [ ] `VITE_SUPABASE_ANON_KEY`
- [ ] 构建设置已确认（从 `netlify.toml` 自动读取）

## ✅ 部署后验证

- [ ] 网站可以正常访问
- [ ] 首页加载正常
- [ ] 文章列表显示正常
- [ ] 文章详情页正常
- [ ] 登录/注册功能正常
- [ ] 评论功能正常
- [ ] 路由跳转正常（刷新页面不出现 404）

## 🚀 快速部署命令

如果使用 Netlify CLI：

```bash
# 1. 安装 Netlify CLI
npm install -g netlify-cli

# 2. 登录
netlify login

# 3. 初始化（首次部署）
netlify init

# 4. 设置环境变量
netlify env:set VITE_SUPABASE_URL "https://your-project.supabase.co"
netlify env:set VITE_SUPABASE_ANON_KEY "your-anon-key"

# 5. 部署
netlify deploy --prod
```

## 📝 常见问题

### 构建失败
- 检查环境变量是否设置
- 查看 Netlify 构建日志
- 确认 `package.json` 中的脚本正确

### 404 错误
- 确认 `netlify.toml` 中的重定向规则
- 检查路由配置

### 环境变量未生效
- 确认变量名以 `VITE_` 开头
- 重新触发部署
- 检查变量作用域设置

