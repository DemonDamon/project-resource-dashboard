/**
 * 周报上传解析API路由
 * POST /api/reports/upload - 上传并解析周报文件(Excel/CSV)
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { successResponse, errorResponse } from '@/lib/types';
import * as XLSX from 'xlsx';

// POST /api/reports/upload - 上传并解析周报文件
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const projectId = formData.get('projectId') as string;

    if (!file) {
      return NextResponse.json(
        errorResponse('请上传文件'),
        { status: 400 }
      );
    }

    if (!projectId) {
      return NextResponse.json(
        errorResponse('请指定项目ID'),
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

    // 读取文件内容
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // 解析Excel/CSV文件
    const workbook = XLSX.read(buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(worksheet);

    if (data.length === 0) {
      return NextResponse.json(
        errorResponse('文件内容为空'),
        { status: 400 }
      );
    }

    // 解析并导入周报数据
    const results = {
      success: 0,
      failed: 0,
      errors: [] as string[],
    };

    for (const row of data as any[]) {
      try {
        // 支持中文字段名映射
        const employeeId = row['工号'] || row['employeeId'] || row['员工编号'];
        const weekNumber = row['周次'] || row['weekNumber'] || row['week'];
        const taskTitle = row['任务标题'] || row['taskTitle'] || row['title'] || row['任务'];
        const taskDescription = row['任务描述'] || row['taskDescription'] || row['description'] || row['描述'];
        const status = row['状态'] || row['status'];
        const estimatedHours = row['预计工时'] || row['estimatedHours'] || row['estimated'];
        const actualHours = row['实际工时'] || row['actualHours'] || row['actual'];

        // 验证必填字段
        if (!employeeId || !weekNumber || !taskTitle || !estimatedHours || !actualHours) {
          results.failed++;
          results.errors.push(`行数据缺少必填字段: ${JSON.stringify(row)}`);
          continue;
        }

        // 根据工号查找成员
        const member = await prisma.member.findUnique({
          where: { employeeId: String(employeeId) },
        });

        if (!member) {
          results.failed++;
          results.errors.push(`未找到工号为 ${employeeId} 的成员`);
          continue;
        }

        // 状态映射
        let taskStatus = 'IN_PROGRESS';
        if (status) {
          const statusStr = String(status).toLowerCase();
          if (statusStr.includes('完成') || statusStr.includes('completed')) {
            taskStatus = 'COMPLETED';
          } else if (statusStr.includes('延迟') || statusStr.includes('delayed')) {
            taskStatus = 'DELAYED';
          }
        }

        // 创建周报记录
        await prisma.weeklyReport.create({
          data: {
            projectId,
            memberId: member.id,
            weekNumber: parseInt(String(weekNumber)),
            taskTitle: String(taskTitle),
            taskDescription: taskDescription ? String(taskDescription) : null,
            status: taskStatus as any,
            estimatedHours: parseFloat(String(estimatedHours)),
            actualHours: parseFloat(String(actualHours)),
          },
        });

        results.success++;
      } catch (error) {
        results.failed++;
        results.errors.push(`处理行数据失败: ${error instanceof Error ? error.message : '未知错误'}`);
      }
    }

    return NextResponse.json(successResponse({
      message: `成功导入 ${results.success} 条记录, 失败 ${results.failed} 条`,
      ...results,
    }));
  } catch (error) {
    console.error('上传周报失败:', error);
    return NextResponse.json(
      errorResponse('上传周报失败'),
      { status: 500 }
    );
  }
}
