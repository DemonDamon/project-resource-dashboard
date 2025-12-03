/**
 * 项目成员API路由
 * POST /api/projects/[id]/members - 添加项目成员
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { successResponse, errorResponse } from '@/lib/types';

// POST /api/projects/[id]/members - 添加项目成员
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: projectId } = await params;
    const body = await request.json();
    const { memberId, role } = body;

    // 验证必填字段
    if (!memberId) {
      return NextResponse.json(
        errorResponse('缺少成员ID'),
        { status: 400 }
      );
    }

    // 检查项目是否存在
    const project = await prisma.project.findUnique({
      where: { id: projectId },
    });

    if (!project) {
      return NextResponse.json(
        errorResponse('项目不存在'),
        { status: 404 }
      );
    }

    // 检查成员是否存在
    const member = await prisma.member.findUnique({
      where: { id: memberId },
    });

    if (!member) {
      return NextResponse.json(
        errorResponse('成员不存在'),
        { status: 404 }
      );
    }

    // 检查是否已经添加
    const existing = await prisma.projectMember.findUnique({
      where: {
        projectId_memberId: {
          projectId,
          memberId,
        },
      },
    });

    if (existing) {
      return NextResponse.json(
        errorResponse('该成员已在项目中'),
        { status: 400 }
      );
    }

    // 添加成员到项目
    const projectMember = await prisma.projectMember.create({
      data: {
        projectId,
        memberId,
        role,
      },
      include: {
        member: true,
      },
    });

    return NextResponse.json(successResponse(projectMember), { status: 201 });
  } catch (error) {
    console.error('添加项目成员失败:', error);
    return NextResponse.json(
      errorResponse('添加项目成员失败'),
      { status: 500 }
    );
  }
}
