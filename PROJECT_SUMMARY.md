# 项目总结文档

## 项目概述

**项目名称**: 人员项目管理资源仪表盘  
**GitHub 仓库**: https://github.com/DemonDamon/project-resource-dashboard  
**技术栈**: Next.js 16 + TypeScript + Prisma + PostgreSQL + Tailwind CSS + React Query + Recharts

本项目是一个完整的全栈应用,提供了项目管理、人员管理、周报上传解析和数据可视化仪表盘等功能。所有代码均可直接运行,包含完整的前后端实现、数据库设计和测试数据。

---

## 核心功能模块

### 1. 项目管理模块

**功能描述**: 支持项目的完整生命周期管理,包括创建、查看、编辑和删除项目。

**主要特性**:
- 项目基本信息管理(名称、描述、负责人、预算、时间范围、状态)
- 项目状态管理(进行中/已完成/暂停)
- 项目成员关联
- 项目周报统计

**相关文件**:
- API: `app/api/projects/route.ts`, `app/api/projects/[id]/route.ts`
- 前端: `app/projects/page.tsx`, `app/projects/[id]/page.tsx`

### 2. 人员管理模块

**功能描述**: 维护团队成员信息,支持按部门、技能等维度管理人员。

**主要特性**:
- 人员基本信息管理(姓名、工号、部门、职位、联系方式)
- 技能标签管理
- 人员项目参与统计
- 工号唯一性校验

**相关文件**:
- API: `app/api/members/route.ts`
- 前端: `app/members/page.tsx`

### 3. 周报上传与解析模块

**功能描述**: 支持批量上传 Excel/CSV 格式的周报文件,自动解析并关联到对应的人员和项目。

**主要特性**:
- 支持 Excel (.xlsx, .xls) 和 CSV 格式
- 支持中文字段名映射(工号、周次、任务标题、任务描述、状态、预计工时、实际工时)
- 自动根据工号匹配人员
- 任务状态智能识别(已完成/进行中/延迟)
- 上传结果反馈(成功/失败统计和错误详情)
- 提供示例模板下载

**相关文件**:
- API: `app/api/reports/upload/route.ts`, `app/api/reports/route.ts`
- 前端: `app/reports/upload/page.tsx`

### 4. 数据仪表盘模块

**功能描述**: 通过图表直观展示各项目的关键指标和统计数据。

**主要特性**:
- 项目总览(项目总数、总成员数、总任务数、平均完成率)
- 项目详细统计(成员数量、任务完成率、预计工时、实际工时)
- 任务状态分布饼图
- 人员任务分布柱状图
- 周工时趋势折线图
- 支持按项目筛选

**相关文件**:
- API: `app/api/dashboard/route.ts`
- 前端: `app/page.tsx`

---

## 数据库设计

**注意**: 本项目使用 Prisma 7。根据其最新规范,数据库连接 URL 已从 `prisma/schema.prisma` 文件移至 `prisma.config.ts` 文件中进行管理,以提高配置的灵活性和安全性。您只需在 `.env` 文件中正确设置 `DATABASE_URL` 即可,无需修改 schema 文件。

### 数据模型

项目使用 Prisma ORM 进行数据库管理,包含以下核心模型:

#### Project (项目)
- `id`: 主键
- `name`: 项目名称
- `description`: 项目描述
- `startDate`: 开始日期
- `endDate`: 结束日期
- `manager`: 负责人
- `status`: 状态(IN_PROGRESS/COMPLETED/PAUSED)
- `budget`: 预估预算

#### Member (人员)
- `id`: 主键
- `name`: 姓名
- `employeeId`: 工号(唯一)
- `department`: 部门
- `position`: 职位
- `contact`: 联系方式
- `skills`: 技能标签数组

#### ProjectMember (项目成员关联)
- `id`: 主键
- `projectId`: 项目ID
- `memberId`: 成员ID
- `role`: 在项目中的角色
- 唯一约束: (projectId, memberId)

#### WeeklyReport (周报)
- `id`: 主键
- `projectId`: 项目ID
- `memberId`: 成员ID
- `weekNumber`: 周次(格式: YYYYWW)
- `taskTitle`: 任务标题
- `taskDescription`: 任务描述
- `status`: 任务状态(COMPLETED/IN_PROGRESS/DELAYED)
- `estimatedHours`: 预计工时
- `actualHours`: 实际工时

---

## API 设计

所有 API 遵循 RESTful 规范,响应格式统一:

```typescript
{
  success: boolean;
  data?: any;
  error?: string;
}
```

### API 端点列表

| Method | 端点 | 功能 |
|--------|------|------|
| GET | `/api/projects` | 获取所有项目列表 |
| POST | `/api/projects` | 创建新项目 |
| GET | `/api/projects/:id` | 获取项目详情 |
| PATCH | `/api/projects/:id` | 更新项目 |
| DELETE | `/api/projects/:id` | 删除项目 |
| POST | `/api/projects/:id/members` | 添加项目成员 |
| GET | `/api/members` | 获取所有人员列表 |
| POST | `/api/members` | 创建新人员 |
| POST | `/api/reports/upload` | 上传并解析周报文件 |
| GET | `/api/reports` | 获取周报数据 |
| GET | `/api/dashboard` | 获取仪表盘统计数据 |

---

## 技术亮点

### 1. 类型安全
- 全项目使用 TypeScript,提供完整的类型定义
- Prisma 自动生成类型,确保数据库操作的类型安全

### 2. 状态管理
- 使用 React Query 进行服务端状态管理
- 自动缓存、重新验证和错误处理
- 提供 DevTools 用于调试

### 3. UI/UX
- 使用 Tailwind CSS 构建响应式界面
- 统一的设计语言和组件风格
- 友好的表单验证和错误提示

### 4. 数据可视化
- 使用 Recharts 库实现图表展示
- 支持饼图、柱状图、折线图等多种图表类型
- 响应式设计,适配不同屏幕尺寸

### 5. 文件解析
- 使用 xlsx 库解析 Excel 文件
- 支持中文字段名映射
- 智能状态识别和数据验证

---

## 快速开始

### 环境要求
- Node.js 18.17+
- pnpm
- PostgreSQL

### 安装步骤

1. **克隆仓库**
```bash
git clone https://github.com/DemonDamon/project-resource-dashboard.git
cd project-resource-dashboard
```

2. **安装依赖**
```bash
pnpm install
```

3. **配置环境变量**
```bash
# 创建 .env 文件并配置数据库连接
DATABASE_URL="postgresql://postgres:password@localhost:5432/project_dashboard?schema=public"
JWT_SECRET="your-secret-key"
NEXT_PUBLIC_API_URL="http://localhost:3000"
```

4. **数据库迁移**
```bash
pnpm prisma migrate dev --name init
```

5. **填充测试数据**
```bash
pnpm run prisma:seed
```

6. **启动开发服务器**
```bash
pnpm dev
```

访问 http://localhost:3000 即可使用应用。

---

## 项目结构

```
project-resource-dashboard/
├── app/                          # Next.js App Router
│   ├── api/                      # 后端 API 路由
│   │   ├── dashboard/            # 仪表盘统计 API
│   │   ├── members/              # 人员管理 API
│   │   ├── projects/             # 项目管理 API
│   │   └── reports/              # 周报管理 API
│   ├── members/                  # 人员管理页面
│   ├── projects/                 # 项目管理页面
│   ├── reports/                  # 周报上传页面
│   ├── layout.tsx                # 全局布局
│   ├── page.tsx                  # 仪表盘首页
│   └── providers.tsx             # React Query Provider
├── lib/                          # 工具库
│   ├── prisma.ts                 # Prisma Client 单例
│   └── types.ts                  # 类型定义
├── prisma/                       # Prisma 配置
│   ├── schema.prisma             # 数据库 Schema
│   └── seed.ts                   # 种子数据脚本
├── .env                          # 环境变量
├── package.json                  # 依赖配置
└── README.md                     # 项目说明
```

---

## 测试数据说明

运行 `pnpm run prisma:seed` 后,系统会自动创建以下测试数据:

### 人员 (3人)
- 张三 (E001) - 研发部 - 前端工程师
- 李四 (E002) - 研发部 - 后端工程师
- 王五 (E003) - 产品部 - 产品经理

### 项目 (3个)
- 项目管理仪表盘开发 (进行中)
- 公司官网改版 (进行中)
- 内部知识库系统 (已完成)

### 周报 (4条)
- 涵盖不同项目、不同成员、不同周次的任务记录

---

## 后续扩展建议

1. **身份认证**: 集成 NextAuth.js 实现用户登录和权限管理
2. **实时通知**: 使用 WebSocket 实现实时数据更新
3. **导出功能**: 支持将仪表盘数据导出为 PDF 或 Excel
4. **移动端适配**: 优化移动端体验,考虑开发 PWA
5. **多语言支持**: 使用 i18n 实现国际化
6. **单元测试**: 添加 Jest 和 React Testing Library 进行测试
7. **CI/CD**: 配置 GitHub Actions 实现自动化部署

---

## 许可证

MIT License

---

**作者**: Manus AI  
**创建日期**: 2024-12-04  
**GitHub**: https://github.com/DemonDamon/project-resource-dashboard
