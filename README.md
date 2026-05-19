# Ledger 记账 Web 应用

一个可部署到公网的完整记账系统，包含 React + TypeScript 前端、Express + Prisma 后端、PostgreSQL、JWT 认证、管理员后台和 Docker Compose 部署配置。

## 目录结构

```text
.
├── client/                 # React + TypeScript + Tailwind 前端
│   ├── src/
│   │   ├── components/     # 布局和路由保护
│   │   ├── context/        # 登录态管理
│   │   ├── lib/            # API 客户端和工具
│   │   ├── pages/          # 用户端和管理端页面
│   │   └── types/          # 共享类型
│   └── Dockerfile
├── server/                 # Node.js + Express API
│   ├── prisma/
│   │   ├── schema.prisma   # 数据模型
│   │   └── seed.ts         # 默认分类和管理员账号
│   ├── src/
│   │   ├── middleware/     # JWT 和角色权限中间件
│   │   ├── routes/         # auth/categories/transactions/admin
│   │   └── index.ts
│   └── Dockerfile
├── nginx/ledger.conf.example
├── docker-compose.yml
└── .env.example
```

## 功能

- 用户注册、登录、退出
- JWT + bcrypt，密码仅保存 hash
- `role` 区分普通用户和管理员，`status` 支持禁用账号
- 普通用户只能访问自己的账单和自定义分类
- 收入/支出记录、月份筛选、月度收入支出结余
- 支出分类占比和月度趋势图
- 管理员后台查看用户、全站账单、统计数据
- 管理员可按用户、时间、类型筛选账单，并删除违规记录
- Docker Compose 一键启动 PostgreSQL、API、前端静态站点

## 环境变量

复制根目录 `.env.example` 为 `.env`：

```bash
cp .env.example .env
```

至少修改：

```env
JWT_SECRET=请替换为足够长的随机字符串
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=ChangeMe123!
POSTGRES_PASSWORD=更安全的数据库密码
```

公网部署时，如果前端和 API 同域并由 Nginx 反代，`PUBLIC_API_URL=/api` 即可。如果 API 是独立域名，设置为 `https://api.example.com/api`。

## 本地运行

### 方式一：Docker Compose

```bash
cp .env.example .env
docker compose up --build
```

启动后：

- 前端：http://localhost:8080
- API 健康检查：http://localhost:4000/api/health
- 管理员账号：使用 `.env` 中的 `ADMIN_EMAIL` / `ADMIN_PASSWORD`

如何测试：

1. 打开 `http://localhost:8080/register` 注册普通用户。
2. 新增一条支出和一条收入，检查首页统计、图表和账单列表。
3. 退出后用管理员账号登录，进入 `/admin` 查看用户和账单。
4. 用普通用户直接访问 `/admin` 应被前端重定向；直接请求 `/api/admin/stats` 应返回 403。

### 方式二：本地开发

先启动 PostgreSQL，或只启动数据库容器：

```bash
docker compose up -d db
```

后端：

```bash
cd server
npm install
npx prisma migrate dev --name init
npm run seed
npm run dev
```

前端：

```bash
cd client
npm install
npm run dev
```

开发地址：

- 前端：http://localhost:5173
- API：http://localhost:4000/api

如何测试后端模块：

- `GET /api/health` 返回 `{ ok: true }`
- `POST /api/auth/register` 创建用户并返回 token
- 带 `Authorization: Bearer <token>` 调用 `/api/transactions`、`/api/categories`
- 管理员登录后调用 `/api/admin/stats`、`/api/admin/users`

## 数据库初始化

Prisma schema 在 `server/prisma/schema.prisma`。主要表：

- `User`：`id`、`email`、`passwordHash`、`name`、`role`、`status`、`createdAt`
- `Transaction`：`id`、`userId`、`type`、`amount`、`category`、`note`、`date`、`createdAt`
- `Category`：`id`、`userId`、`name`、`type`、`createdAt`

初始化命令：

```bash
cd server
npx prisma migrate dev --name init
npm run seed
```

`seed.ts` 会创建默认分类，并根据环境变量创建或更新管理员账号。

## 安全设计

- 后端所有用户数据接口都经过 `requireAuth`
- 管理员接口额外经过 `requireRole("admin")`
- 普通用户查询账单时始终使用 `userId = req.user.id`
- 删除普通用户账单时先按 `id + userId` 查询，防止越权删除
- 管理员可删除全站账单，但不能禁用自己
- JWT 密钥、数据库连接、管理员密码均来自 `.env`

## 公网部署建议

推荐使用一台云服务器，例如 Ubuntu 22.04/24.04：

1. 安装 Docker 和 Docker Compose。
2. 将项目上传到服务器，例如 `/opt/ledger`。
3. 复制并编辑 `.env`，设置强密码和强 `JWT_SECRET`。
4. 执行 `docker compose up -d --build`。
5. 在安全组或防火墙中只开放 `80`、`443`，不直接暴露数据库端口。
6. 使用 Nginx 反向代理域名到本机服务，示例见 `nginx/ledger.conf.example`。
7. 使用 Certbot 签发 HTTPS 证书：

```bash
sudo apt install nginx certbot python3-certbot-nginx
sudo cp nginx/ledger.conf.example /etc/nginx/sites-available/ledger
sudo ln -s /etc/nginx/sites-available/ledger /etc/nginx/sites-enabled/ledger
sudo nginx -t
sudo systemctl reload nginx
sudo certbot --nginx -d example.com
```

生产环境建议：

- 使用强随机 `JWT_SECRET`
- 定期备份 PostgreSQL volume
- 为服务器启用防火墙和系统自动安全更新
- 给 API 增加限流、审计日志和更细粒度的管理员操作记录
- 将 `.env` 权限限制为仅部署用户可读

## 每个模块的测试方式

- 认证模块：注册、登录、刷新页面后 `/auth/me` 能恢复用户；禁用用户后不能登录。
- 普通用户模块：新增账单后只在本人账号出现；月份切换后列表和统计同步变化。
- 分类模块：默认分类可见，自定义分类只对创建者可见，自定义分类可删除。
- 管理员模块：管理员能看到用户、全站账单和统计；普通用户访问管理员页面或 API 会被拒绝。
- Docker 模块：`docker compose up --build` 后前端、API、数据库均健康，容器重启后数据仍保留。

