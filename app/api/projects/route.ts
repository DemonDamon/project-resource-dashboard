/**
 * 项目API路由
 * GET /api/projects - 获取所有项目列表
 * POST /api/projects - 创建新项目
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { successResponse, errorResponse } from '@/lib/types';

// GET /api/projects - 获取所有项目列表
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');

    const projects = await prisma.project.findMany({
      where: status ? { status: status as any } : undefined,
      include: {
        projectMembers: {
          include: {
            member: true,
          },
        },
        _count: {
          select: {
            weeklyReports: true,
            projectMembers: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json(successResponse(projects));
  } catch (error) {
    console.error('获取项目列表失败:', error);
    return NextResponse.json(
      errorResponse('获取项目列表失败'),
      { status: 500 }
    );
  }
}

// POST /api/projects - 创建新项目
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, description, startDate, endDate, manager, status, budget } = body;

    // 验证必填字段
    if (!name || !startDate || !endDate || !manager || !budget) {
      return NextResponse.json(
        errorResponse('缺少必填字段'),
        { status: 400 }
      );
    }

    const project = await prisma.project.create({
      data: {
        name,
        description,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        manager,
        status: status || 'IN_PROGRESS',
        budget: parseFloat(budget),
      },
    });

    return NextResponse.json(successResponse(project), { status: 201 });
  } catch (error) {
    console.error('创建项目失败:', error);
    return NextResponse.json(
      errorResponse('创建项目失败'),
      { status: 500 }
    );
  }
}
