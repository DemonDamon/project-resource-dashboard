/**
 * 周报API路由
 * GET /api/reports - 获取周报数据
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { successResponse, errorResponse } from '@/lib/types';

// GET /api/reports - 获取周报数据
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const memberId = searchParams.get('memberId');
    const weekNumber = searchParams.get('weekNumber');

    const where: any = {};
    if (projectId) where.projectId = projectId;
    if (memberId) where.memberId = memberId;
    if (weekNumber) where.weekNumber = parseInt(weekNumber);

    const reports = await prisma.weeklyReport.findMany({
      where,
      include: {
        project: true,
        member: true,
      },
      orderBy: [
        { weekNumber: 'desc' },
        { createdAt: 'desc' },
      ],
    });

    return NextResponse.json(successResponse(reports));
  } catch (error) {
    console.error('获取周报数据失败:', error);
    return NextResponse.json(
      errorResponse('获取周报数据失败'),
      { status: 500 }
    );
  }
}
