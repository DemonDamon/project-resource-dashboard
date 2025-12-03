# 人员项目管理资源仪表盘

这是一个基于 Next.js, TypeScript, Prisma 和 PostgreSQL 的全栈项目管理仪表盘应用。它提供了项目管理、人员管理、周报上传与解析以及数据可视化仪表盘功能。

## 功能特性

- **项目管理**: 新增、编辑、删除项目,管理项目基本信息。
- **人员管理**: 维护团队成员列表,支持按部门、技能等进行管理。
- **周报系统**: 支持上传 Excel/CSV 格式的周报,自动解析并关联到对应的人员和项目。
- **数据仪表盘**: 通过图表直观展示各项目的人员分布、任务完成率、工时对比等关键指标。
- **技术栈**: Next.js (App Router), TypeScript, Tailwind CSS, Prisma, React Query, Recharts。

## 目录结构

```
/project-resource-dashboard
├── app/                      # Next.js App Router
│   ├── api/                  # 后端 API 路由
│   │   ├── projects/         # 项目相关 API
│   │   ├── members/          # 人员相关 API
│   │   └── reports/          # 周报相关 API
│   ├── projects/             # 项目管理页面
│   ├── members/              # 人员管理页面
│   ├── reports/              # 周报上传页面
│   ├── layout.tsx            # 主布局
│   ├── page.tsx              # 仪表盘首页
│   └── providers.tsx         # React Query Provider
├── lib/                      # 公共库和工具函数
│   ├── prisma.ts             # Prisma Client 实例
│   └── types.ts              # API 类型定义
├── prisma/                   # Prisma 相关文件
│   ├── schema.prisma         # 数据库模型定义
│   └── seed.ts               # 数据填充脚本
├── public/                   # 静态资源
├── .env                      # 环境变量
├── package.json              # 项目依赖和脚本
└── README.md                 # 项目说明
```

## 技术栈

- **前端**: Next.js, React, TypeScript, Tailwind CSS, React Query, Recharts, Axios
- **后端**: Next.js API Routes, Node.js
- **数据库 ORM**: Prisma 7
- **数据库**: PostgreSQL (通过 Prisma dev 本地数据库)
- **文件解析**: `xlsx` (for Excel)

## 本地运行指南

**注意**: 本项目使用 Prisma 7 和 Prisma dev 本地数据库。Prisma dev 提供了一个开箱即用的本地 PostgreSQL 数据库,无需手动安装和配置 PostgreSQL。

### 1. 环境准备

- [Node.js](https://nodejs.org/) (v18.17 或更高版本)
- [pnpm](https://pnpm.io/)

### 2. 安装依赖

克隆项目后,在项目根目录运行以下命令安装依赖:

```bash
pnpm install
```

### 3. 启动 Prisma dev 本地数据库

在一个终端窗口中运行:

```bash
pnpm prisma dev
```

这将启动一个本地 PostgreSQL 数据库服务器。保持此终端窗口打开。

按 `t` 键查看 TCP 连接字符串,复制 `DATABASE_URL` 的值。

### 4. 配置环境变量

在项目根目录创建一个 `.env` 文件,并填写以下内容:

```env
# 数据库连接字符串 (从 prisma dev 获取)
DATABASE_URL="postgres://postgres:postgres@localhost:51214/template1?sslmode=disable&connection_limit=1&connect_timeout=0&max_idle_connection_lifetime=0&pool_timeout=0&single_use_connections=true&socket_timeout=0"

# JWT Secret (用于身份验证, 可选)
JWT_SECRET="your-super-secret-key-change-in-production"

# Next.js API 地址
NEXT_PUBLIC_API_URL="http://localhost:3000"
```

**重要**: 端口号(如 `51214`)可能每次运行 `prisma dev` 时都不同,请使用实际显示的端口号。

### 5. 数据库迁移

在另一个终端窗口中运行以下命令来创建数据库表结构:

```bash
pnpm prisma migrate dev --name init
```

这会根据 `prisma/schema.prisma` 文件在你的数据库中创建相应的表。

### 6. 填充测试数据 (可选)

运行以下命令来填充一些初始的测试数据:

```bash
pnpm run prisma:seed
```

该脚本会创建一些示例项目、成员和周报记录。

### 7. 启动项目

完成以上步骤后,运行以下命令启动开发服务器:

```bash
pnpm dev
```

应用将在 [http://localhost:3000](http://localhost:3000) 上运行。

## 使用生产数据库

如果你想使用自己的 PostgreSQL 数据库而不是 Prisma dev:

1. 安装并配置 PostgreSQL
2. 创建数据库
3. 在 `.env` 文件中设置 `DATABASE_URL` 为你的数据库连接字符串
4. 运行迁移: `pnpm prisma migrate dev --name init`

## API 路由设计

| Method | URL                      | 描述                     |
|--------|--------------------------|--------------------------|
| `GET`  | `/api/projects`          | 获取所有项目列表         |
| `POST` | `/api/projects`          | 创建新项目               |
| `GET`  | `/api/projects/:id`      | 获取单个项目详情         |
| `PATCH`| `/api/projects/:id`      | 更新项目信息             |
| `DELETE`| `/api/projects/:id`      | 删除项目                 |
| `POST` | `/api/projects/:id/members`| 为项目添加成员           |
| `GET`  | `/api/members`           | 获取所有人员列表         |
| `POST` | `/api/members`           | 创建新人员               |
| `POST` | `/api/reports/upload`    | 上传并解析周报文件       |
| `GET`  | `/api/reports`           | 根据条件获取周报数据     |
| `GET`  | `/api/dashboard`         | 获取仪表盘统计数据       |

所有 API 响应都遵循统一格式:

```json
{
  "success": true,
  "data": { ... },
  "error": null
}
```

## Prisma 7 配置说明

本项目使用 Prisma 7,其配置方式与之前版本有所不同:

- **数据库连接**: 通过 `prisma.config.ts` 文件管理,而不是在 `schema.prisma` 中
- **PrismaClient**: 需要使用 `adapter` 配置(本项目使用 `@prisma/adapter-pg`)
- **环境变量**: 所有敏感配置通过 `.env` 文件管理

## 常见问题

### Q: 为什么需要运行 `prisma dev`?
A: Prisma dev 提供了一个本地 PostgreSQL 数据库,无需手动安装和配置数据库,使项目可以开箱即用。

### Q: 端口号每次都不同怎么办?
A: 每次运行 `prisma dev` 后,按 `t` 键查看最新的连接字符串,并更新 `.env` 文件中的 `DATABASE_URL`。

### Q: 可以使用其他数据库吗?
A: 可以。只需在 `.env` 中配置你自己的数据库连接字符串,并确保数据库服务器正在运行。

## 许可证

MIT License
