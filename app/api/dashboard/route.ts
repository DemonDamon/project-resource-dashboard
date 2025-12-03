/**
 * 仪表盘统计API路由
 * GET /api/dashboard - 获取仪表盘统计数据
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { successResponse, errorResponse } from '@/lib/types';

// GET /api/dashboard - 获取仪表盘统计数据
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const startWeek = searchParams.get('startWeek');
    const endWeek = searchParams.get('endWeek');

    // 项目统计
    const projectStats = await prisma.project.findMany({
      where: projectId ? { id: projectId } : undefined,
      include: {
        projectMembers: {
          include: {
            member: true,
          },
        },
        weeklyReports: {
          where: {
            weekNumber: {
              gte: startWeek ? parseInt(startWeek) : undefined,
              lte: endWeek ? parseInt(endWeek) : undefined,
            },
          },
        },
      },
    });

    // 计算每个项目的统计数据
    const dashboardData = projectStats.map(project => {
      const reports = project.weeklyReports;
      
      // 任务完成率
      const totalTasks = reports.length;
      const completedTasks = reports.filter(r => r.status === 'COMPLETED').length;
      const completionRate = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

      // 工时统计
      const totalEstimatedHours = reports.reduce((sum, r) => sum + Number(r.estimatedHours), 0);
      const totalActualHours = reports.reduce((sum, r) => sum + Number(r.actualHours), 0);

      // 人员分布
      const memberDistribution = project.projectMembers.map(pm => ({
        name: pm.member.name,
        department: pm.member.department,
        position: pm.member.position,
        taskCount: reports.filter(r => r.memberId === pm.memberId).length,
      }));

      // 任务状态分布
      const statusDistribution = {
        completed: reports.filter(r => r.status === 'COMPLETED').length,
        inProgress: reports.filter(r => r.status === 'IN_PROGRESS').length,
        delayed: reports.filter(r => r.status === 'DELAYED').length,
      };

      // 周工时趋势
      const weeklyHoursTrend = reports.reduce((acc, report) => {
        const week = report.weekNumber;
        if (!acc[week]) {
          acc[week] = {
            weekNumber: week,
            estimatedHours: 0,
            actualHours: 0,
          };
        }
        acc[week].estimatedHours += Number(report.estimatedHours);
        acc[week].actualHours += Number(report.actualHours);
        return acc;
      }, {} as Record<number, any>);

      return {
        projectId: project.id,
        projectName: project.name,
        projectStatus: project.status,
        memberCount: project.projectMembers.length,
        completionRate: Math.round(completionRate * 100) / 100,
        totalTasks,
        completedTasks,
        totalEstimatedHours: Math.round(totalEstimatedHours * 100) / 100,
        totalActualHours: Math.round(totalActualHours * 100) / 100,
        memberDistribution,
        statusDistribution,
        weeklyHoursTrend: Object.values(weeklyHoursTrend).sort((a, b) => a.weekNumber - b.weekNumber),
      };
    });

    return NextResponse.json(successResponse(dashboardData));
  } catch (error) {
    console.error('获取仪表盘数据失败:', error);
    return NextResponse.json(
      errorResponse('获取仪表盘数据失败'),
      { status: 500 }
    );
  }
}
