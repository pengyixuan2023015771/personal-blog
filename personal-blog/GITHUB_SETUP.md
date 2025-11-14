# GitHub 仓库准备指南

本指南将帮助你准备 GitHub 仓库并推送到 Netlify 进行部署。

## 方法一：使用 GitHub 网站创建仓库（推荐）

### 步骤 1: 在 GitHub 上创建新仓库

1. 登录 [GitHub](https://github.com)
2. 点击右上角的 **+** 号 → **New repository**
3. 填写仓库信息：
   - **Repository name**: `personal-blog`（或你喜欢的名字）
   - **Description**: `个人博客 - Vue 3 + Supabase + Netlify`
   - **Visibility**: 
     - ✅ **Public**（推荐，Netlify 免费版支持）
     - 或 **Private**（需要 Netlify Pro）
   - ⚠️ **不要**勾选 "Initialize this repository with a README"（因为本地已有代码）
4. 点击 **Create repository**

### 步骤 2: 在本地初始化 Git（如果还没有）

```bash
# 检查是否已初始化
git status

# 如果显示 "not a git repository"，则初始化
git init
```

### 步骤 3: 添加所有文件并提交

```bash
# 添加所有文件
git add .

# 提交更改
git commit -m "Initial commit: 个人博客项目"
```

### 步骤 4: 连接到 GitHub 仓库

```bash
# 添加远程仓库（替换为你的仓库地址）
git remote add origin https://github.com/你的用户名/仓库名.git

# 或者使用 SSH（如果你配置了 SSH key）
# git remote add origin git@github.com:你的用户名/仓库名.git

# 设置主分支为 main
git branch -M main

# 推送到 GitHub
git push -u origin main
```

## 方法二：使用 GitHub CLI（gh）

如果你安装了 GitHub CLI：

```bash
# 登录 GitHub
gh auth login

# 创建仓库并推送
gh repo create personal-blog --public --source=. --remote=origin --push
```

## 方法三：使用 GitHub MCP（通过 AI 助手）

我可以帮你创建 GitHub 仓库。告诉我：
- 仓库名称（例如：`personal-blog`）
- 是否公开（Public/Private）
- 仓库描述（可选）

## 验证设置

### 检查 Git 状态

```bash
# 查看当前状态
git status

# 查看远程仓库
git remote -v

# 查看提交历史
git log --oneline
```

### 检查文件是否已提交

```bash
# 查看已跟踪的文件
git ls-files

# 查看未跟踪的文件
git ls-files --others --exclude-standard
```

## 常见问题

### 1. 如果已经初始化了 Git

```bash
# 检查远程仓库
git remote -v

# 如果已有 origin，可以更新
git remote set-url origin https://github.com/你的用户名/仓库名.git

# 或者删除后重新添加
git remote remove origin
git remote add origin https://github.com/你的用户名/仓库名.git
```

### 2. 如果本地有未提交的更改

```bash
# 查看更改
git status

# 添加所有更改
git add .

# 提交
git commit -m "描述你的更改"

# 推送到 GitHub
git push
```

### 3. 如果推送失败（需要认证）

**使用 Personal Access Token：**
1. GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
2. 生成新 token，勾选 `repo` 权限
3. 推送时使用 token 作为密码

**或使用 SSH：**
```bash
# 生成 SSH key（如果还没有）
ssh-keygen -t ed25519 -C "your_email@example.com"

# 添加到 GitHub
# 复制 ~/.ssh/id_ed25519.pub 内容到 GitHub → Settings → SSH and GPG keys

# 使用 SSH URL
git remote set-url origin git@github.com:你的用户名/仓库名.git
```

### 4. 如果分支名称不匹配

```bash
# 查看当前分支
git branch

# 重命名分支为 main
git branch -M main

# 推送到 GitHub
git push -u origin main
```

## 推送后的下一步

1. ✅ 在 GitHub 上确认文件已上传
2. ✅ 在 Netlify 中导入这个仓库
3. ✅ 设置环境变量
4. ✅ 部署！

## 持续更新

以后每次更新代码：

```bash
# 1. 查看更改
git status

# 2. 添加更改
git add .

# 3. 提交
git commit -m "描述你的更改"

# 4. 推送到 GitHub（Netlify 会自动部署）
git push
```

## 有用的 Git 命令

```bash
# 查看提交历史
git log --oneline --graph

# 查看文件更改
git diff

# 撤销未提交的更改
git restore <文件名>
git restore .

# 查看远程仓库信息
git remote show origin

# 拉取最新更改
git pull
```

