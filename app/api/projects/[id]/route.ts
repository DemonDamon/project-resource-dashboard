/**
 * 项目详情API路由
 * GET /api/projects/[id] - 获取项目详情
 * PATCH /api/projects/[id] - 更新项目
 * DELETE /api/projects/[id] - 删除项目
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { successResponse, errorResponse } from '@/lib/types';

// GET /api/projects/[id] - 获取项目详情
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    const project = await prisma.project.findUnique({
      where: { id },
      include: {
        projectMembers: {
          include: {
            member: true,
          },
        },
        weeklyReports: {
          include: {
            member: true,
          },
          orderBy: {
            weekNumber: 'desc',
          },
        },
      },
    });

    if (!project) {
      return NextResponse.json(
        errorResponse('项目不存在'),
        { status: 404 }
      );
    }

    return NextResponse.json(successResponse(project));
  } catch (error) {
    console.error('获取项目详情失败:', error);
    return NextResponse.json(
      errorResponse('获取项目详情失败'),
      { status: 500 }
    );
  }
}

// PATCH /api/projects/[id] - 更新项目
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const updateData: any = {};
    
    if (body.name !== undefined) updateData.name = body.name;
    if (body.description !== undefined) updateData.description = body.description;
    if (body.startDate !== undefined) updateData.startDate = new Date(body.startDate);
    if (body.endDate !== undefined) updateData.endDate = new Date(body.endDate);
    if (body.manager !== undefined) updateData.manager = body.manager;
    if (body.status !== undefined) updateData.status = body.status;
    if (body.budget !== undefined) updateData.budget = parseFloat(body.budget);

    const project = await prisma.project.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json(successResponse(project));
  } catch (error) {
    console.error('更新项目失败:', error);
    return NextResponse.json(
      errorResponse('更新项目失败'),
      { status: 500 }
    );
  }
}

// DELETE /api/projects/[id] - 删除项目
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    await prisma.project.delete({
      where: { id },
    });

    return NextResponse.json(successResponse({ message: '项目已删除' }));
  } catch (error) {
    console.error('删除项目失败:', error);
    return NextResponse.json(
      errorResponse('删除项目失败'),
      { status: 500 }
    );
  }
}
