/**
 * 人员API路由
 * GET /api/members - 获取所有人员列表
 * POST /api/members - 创建新人员
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { successResponse, errorResponse } from '@/lib/types';

// GET /api/members - 获取所有人员列表
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const department = searchParams.get('department');

    const members = await prisma.member.findMany({
      where: department ? { department } : undefined,
      include: {
        _count: {
          select: {
            projectMembers: true,
            weeklyReports: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json(successResponse(members));
  } catch (error) {
    console.error('获取人员列表失败:', error);
    return NextResponse.json(
      errorResponse('获取人员列表失败'),
      { status: 500 }
    );
  }
}

// POST /api/members - 创建新人员
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, employeeId, department, position, contact, skills } = body;

    // 验证必填字段
    if (!name || !employeeId || !department || !position) {
      return NextResponse.json(
        errorResponse('缺少必填字段'),
        { status: 400 }
      );
    }

    // 检查工号是否已存在
    const existing = await prisma.member.findUnique({
      where: { employeeId },
    });

    if (existing) {
      return NextResponse.json(
        errorResponse('工号已存在'),
        { status: 400 }
      );
    }

    const member = await prisma.member.create({
      data: {
        name,
        employeeId,
        department,
        position,
        contact,
        skills: skills || [],
      },
    });

    return NextResponse.json(successResponse(member), { status: 201 });
  } catch (error) {
    console.error('创建人员失败:', error);
    return NextResponse.json(
      errorResponse('创建人员失败'),
      { status: 500 }
    );
  }
}
