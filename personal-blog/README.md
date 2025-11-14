# Personal Blog (Vue + Supabase)

一个使用 Vue 3、Supabase 和 Netlify 搭建的多页面个人博客示例。项目包含文章列表、文章详情（含评论）、关于页、邮箱密码登录/注册以及简单的后台仪表盘。

## 功能概览

- 前台页面：`/` 文章列表、`/posts/:slug` 文章详情、`/about` 关于页
- 后台页面：`/auth/login` 登录、`/auth/register` 注册、`/dashboard` 仪表盘（需登录）
- Supabase 中的表结构：`profiles`、`categories`、`posts`、`comments`
- 在文章详情页提交评论（匿名昵称制）
- 自适应的基础页面布局与主题色
- Netlify 部署配置与 SPA 重写规则

## 前置条件

- Node.js ≥ 18
- Supabase 项目 & 匿名 API Key（并启用 Email 密码登录）
- Netlify 账号（或其他支持静态托管的平台）

## 本地开发

1. 复制 `.env.example` 为 `.env`，并填写 Supabase 项目的 URL 与匿名 Key。

   ```bash
   cp .env.example .env
   # 编辑 .env
   VITE_SUPABASE_URL=你的-supabase-url
   VITE_SUPABASE_ANON_KEY=你的-anon-key
   ```

2. 安装依赖并启动开发服务器：

   ```bash
   npm install
   npm run dev
   ```

3. 打开浏览器访问 `http://localhost:5173`。

4. 访问 `http://localhost:5173/auth/register` 创建账号，然后用 `http://localhost:5173/auth/login` 登录查看 `/dashboard`。

> **提示**：在 Supabase 后台 `Authentication → Providers` 中开启 Email 登录，必要时设置邮箱发信地址（或关闭邮箱确认，默认无需验证即可登录）。

## Supabase 表结构

我们已通过 Supabase SQL 创建以下数据表（重复执行 SQL 也能保持幂等）：

- `profiles`：作者或用户基础资料（用户名、头像、简介等）
- `categories`：文章分类
- `posts`：文章主体，关联作者与分类
- `comments`：文章评论，关联到 `posts`

如需插入演示数据，可在 Supabase SQL 编辑器中执行：

```sql
insert into profiles (username, full_name, bio)
values ('blogger', '示例作者', '欢迎来到我的个人博客！分享前端、后端与生活随想。')
on conflict (username) do nothing;

insert into categories (name, description)
values ('开发笔记', '记录学习与开发心得'),
       ('生活随笔', '点滴生活感悟与摄影分享'),
       ('工具分享', '整理好用的工具与效率手册')
on conflict (name) do nothing;

insert into posts (title, slug, excerpt, content, author_id, category_id, published_at)
select 'Vue 3 与 Supabase 搭建个人博客', 'build-blog-vue-supabase', '一步步搭建 Vue + Supabase 个人博客的经验总结。',
       '欢迎来到新的博客平台！\n\n在这篇文章中，我记录了如何使用 Vue 3、Vite、Supabase 和 Netlify 快速搭建个人博客。\n\n主要步骤包括：\n\n1. 通过 Vite 初始化 Vue 项目。\n2. 在 Supabase 中设计数据表结构。\n3. 使用 Supabase JavaScript 客户端读取与写入数据。\n4. 使用 Netlify 部署上线。',
       p.id,
       c.id,
       now()
from profiles p
join categories c on c.name = '开发笔记'
where p.username = 'blogger'
limit 1
on conflict (slug) do nothing;

insert into posts (title, slug, excerpt, content, author_id, category_id, published_at)
select '记录一次周末徒步', 'weekend-hiking-notes', '周末去郊外徒步，记录一些沿途风景与感受。',
       '天气晴朗，适合户外。\n\n从城市出发来到山脚下，一路上和朋友们聊了很多。\n\n一路的风景让我想起很多往事，也重新整理了未来的计划。',
       p.id,
       c.id,
       now() - interval '3 days'
from profiles p
join categories c on c.name = '生活随笔'
where p.username = 'blogger'
limit 1
on conflict (slug) do nothing;

with post as (
  select id from posts where slug = 'build-blog-vue-supabase' limit 1
)
insert into comments (post_id, author_name, author_email, content)
select post.id, '访客A', 'guest@example.com', '写得很详细，已经照着搭了一遍，感谢分享！'
from post
union all
select post.id, '小王', null, '期待后续更多 Vue + Supabase 的文章～'
from post
on conflict do nothing;
```

## 部署到 Netlify

### 快速开始

1. **准备环境变量文件**
   ```bash
   cp .env.example .env
   # 编辑 .env 文件，填入你的 Supabase 配置
   ```

2. **推送到 GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/your-username/your-repo.git
   git push -u origin main
   ```

3. **在 Netlify 中部署**
   - 登录 [Netlify](https://app.netlify.com/)
   - 点击 **Add new site** → **Import an existing project**
   - 选择 GitHub 并授权
   - 选择你的仓库
   - 确认构建设置（已自动从 `netlify.toml` 读取）
   - 在 **Environment variables** 中添加：
     - `VITE_SUPABASE_URL`
     - `VITE_SUPABASE_ANON_KEY`
   - 点击 **Deploy site**

### 详细部署指南

查看 [NETLIFY_DEPLOY.md](./NETLIFY_DEPLOY.md) 获取完整的部署指南，包括：
- 详细的步骤说明
- 自定义域名配置
- 环境变量管理
- 故障排查
- 性能优化建议

### 自动部署

连接 GitHub 后，Netlify 会自动：
- ✅ 监听 `main` 分支的推送
- ✅ 自动触发构建和部署
- ✅ 为每个 Pull Request 创建预览部署

部署完成后，访问站点即可看到博客主页。

## 后续扩展建议

- 为 `comments` 表启用 RLS（行级安全）并创建匿名插入策略
- 在 Supabase Edge Functions 中实现更复杂的业务逻辑
- 在 Dashboard 中新增文章 CRUD、草稿/发布切换等功能
- 引入富文本编辑器或 Markdown 渲染
- 使用 Netlify Forms / Functions 实现订阅或联系表单
- 使用 `@vueuse/head` 管理页面 SEO 元信息

欢迎根据自己的博客主题继续完善这个示例项目！
