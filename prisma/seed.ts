/**
 * Prisma 数据填充脚本
 * 用于在数据库中创建初始的测试数据
 * 运行命令: pnpm run prisma:seed
 */

import 'dotenv/config';
import { PrismaClient, ProjectStatus, TaskStatus } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

// Prisma 7 requires adapter
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('开始填充数据...');

  // 清理旧数据
  await prisma.weeklyReport.deleteMany({});
  await prisma.projectMember.deleteMany({});
  await prisma.project.deleteMany({});
  await prisma.member.deleteMany({});

  console.log('已清理旧数据');

  // 创建人员
  const member1 = await prisma.member.create({
    data: {
      name: '张三',
      employeeId: 'E001',
      department: '研发部',
      position: '前端工程师',
      contact: 'zhangsan@example.com',
      skills: ['React', 'TypeScript', 'Next.js'],
    },
  });

  const member2 = await prisma.member.create({
    data: {
      name: '李四',
      employeeId: 'E002',
      department: '研发部',
      position: '后端工程师',
      contact: 'lisi@example.com',
      skills: ['Node.js', 'Prisma', 'PostgreSQL'],
    },
  });

  const member3 = await prisma.member.create({
    data: {
      name: '王五',
      employeeId: 'E003',
      department: '产品部',
      position: '产品经理',
      contact: 'wangwu@example.com',
      skills: ['产品设计', '用户研究'],
    },
  });

  console.log(`创建了 ${await prisma.member.count()} 个成员`);

  // 创建项目
  const project1 = await prisma.project.create({
    data: {
      name: '项目管理仪表盘开发',
      description: '开发一个用于管理项目和人员资源的仪表盘应用。',
      startDate: new Date('2024-01-01'),
      endDate: new Date('2024-06-30'),
      manager: '王五',
      status: ProjectStatus.IN_PROGRESS,
      budget: 50000.00,
    },
  });

  const project2 = await prisma.project.create({
    data: {
      name: '公司官网改版',
      description: '对公司官方网站进行全面的UI和功能升级。',
      startDate: new Date('2024-03-15'),
      endDate: new Date('2024-09-15'),
      manager: '王五',
      status: ProjectStatus.IN_PROGRESS,
      budget: 80000.00,
    },
  });

  const project3 = await prisma.project.create({
    data: {
      name: '内部知识库系统',
      description: '构建一个内部使用的知识管理和分享平台。',
      startDate: new Date('2023-05-01'),
      endDate: new Date('2023-12-31'),
      manager: '李四',
      status: ProjectStatus.COMPLETED,
      budget: 35000.00,
    },
  });

  console.log(`创建了 ${await prisma.project.count()} 个项目`);

  // 将成员添加到项目
  await prisma.projectMember.createMany({
    data: [
      { projectId: project1.id, memberId: member1.id, role: '前端开发' },
      { projectId: project1.id, memberId: member2.id, role: '后端开发' },
      { projectId: project1.id, memberId: member3.id, role: '产品经理' },
      { projectId: project2.id, memberId: member1.id, role: '前端开发' },
      { projectId: project3.id, memberId: member2.id, role: '技术负责人' },
    ],
  });

  console.log(`创建了 ${await prisma.projectMember.count()} 个项目成员关联`);

  // 创建周报
  await prisma.weeklyReport.createMany({
    data: [
      {
        projectId: project1.id,
        memberId: member1.id,
        weekNumber: 202401,
        taskTitle: '搭建项目前端框架',
        taskDescription: '使用Next.js和Tailwind CSS初始化项目结构。',
        status: TaskStatus.COMPLETED,
        estimatedHours: 16,
        actualHours: 18,
      },
      {
        projectId: project1.id,
        memberId: member2.id,
        weekNumber: 202401,
        taskTitle: '设计数据库模型',
        taskDescription: '使用Prisma设计数据库Schema。',
        status: TaskStatus.COMPLETED,
        estimatedHours: 12,
        actualHours: 10,
      },
      {
        projectId: project1.id,
        memberId: member1.id,
        weekNumber: 202402,
        taskTitle: '开发项目列表页面',
        taskDescription: '实现项目列表的展示和新建功能。',
        status: TaskStatus.IN_PROGRESS,
        estimatedHours: 24,
        actualHours: 20,
      },
      {
        projectId: project2.id,
        memberId: member1.id,
        weekNumber: 202412,
        taskTitle: '官网首页UI开发',
        taskDescription: '根据新设计稿实现首页界面。',
        status: TaskStatus.IN_PROGRESS,
        estimatedHours: 40,
        actualHours: 35,
      },
    ],
  });

  console.log(`创建了 ${await prisma.weeklyReport.count()} 条周报`);

  console.log('数据填充完成!');
}

main()
  .catch((e) => {
    console.error('错误:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
