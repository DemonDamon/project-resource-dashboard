/**
 * 仪表盘首页
 */

'use client';

import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from 'recharts';
import Link from 'next/link';

export default function DashboardPage() {
  const [selectedProjectId, setSelectedProjectId] = useState('');

  // 获取项目列表
  const { data: projects } = useQuery({
    queryKey: ['projects'],
    queryFn: async () => {
      const response = await axios.get('/api/projects');
      return response.data.data;
    },
  });

  // 获取仪表盘数据
  const { data: dashboardData, isLoading } = useQuery({
    queryKey: ['dashboard', selectedProjectId],
    queryFn: async () => {
      const url = selectedProjectId 
        ? `/api/dashboard?projectId=${selectedProjectId}` 
        : '/api/dashboard';
      const response = await axios.get(url);
      return response.data.data;
    },
  });

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center py-12">加载中...</div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">项目资源仪表盘</h1>
        <select
          value={selectedProjectId}
          onChange={(e) => setSelectedProjectId(e.target.value)}
          className="rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 px-3 py-2 border"
        >
          <option value="">所有项目</option>
          {projects?.map((project: any) => (
            <option key={project.id} value={project.id}>
              {project.name}
            </option>
          ))}
        </select>
      </div>

      {/* 项目概览卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-sm font-medium text-gray-500">项目总数</div>
          <div className="mt-2 text-3xl font-bold text-gray-900">{dashboardData?.length || 0}</div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-sm font-medium text-gray-500">总成员数</div>
          <div className="mt-2 text-3xl font-bold text-gray-900">
            {dashboardData?.reduce((sum: number, p: any) => sum + p.memberCount, 0) || 0}
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-sm font-medium text-gray-500">总任务数</div>
          <div className="mt-2 text-3xl font-bold text-gray-900">
            {dashboardData?.reduce((sum: number, p: any) => sum + p.totalTasks, 0) || 0}
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-sm font-medium text-gray-500">平均完成率</div>
          <div className="mt-2 text-3xl font-bold text-green-600">
            {dashboardData && dashboardData.length > 0
              ? Math.round(dashboardData.reduce((sum: number, p: any) => sum + p.completionRate, 0) / dashboardData.length)
              : 0}%
          </div>
        </div>
      </div>

      {/* 项目详细统计 */}
      {dashboardData?.map((project: any) => (
        <div key={project.projectId} className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-900">{project.projectName}</h2>
            <Link
              href={`/projects/${project.projectId}`}
              className="text-blue-600 hover:text-blue-800 text-sm"
            >
              查看详情 →
            </Link>
          </div>

          {/* 项目指标 */}
          <div className="grid grid-cols-4 gap-4 mb-6">
            <div className="bg-gray-50 rounded p-4">
              <div className="text-xs text-gray-500">成员数量</div>
              <div className="text-2xl font-bold text-gray-900">{project.memberCount}</div>
            </div>
            <div className="bg-gray-50 rounded p-4">
              <div className="text-xs text-gray-500">任务完成率</div>
              <div className="text-2xl font-bold text-green-600">{project.completionRate}%</div>
            </div>
            <div className="bg-gray-50 rounded p-4">
              <div className="text-xs text-gray-500">预计工时</div>
              <div className="text-2xl font-bold text-blue-600">{project.totalEstimatedHours}h</div>
            </div>
            <div className="bg-gray-50 rounded p-4">
              <div className="text-xs text-gray-500">实际工时</div>
              <div className="text-2xl font-bold text-purple-600">{project.totalActualHours}h</div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* 任务状态分布 */}
            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-4">任务状态分布</h3>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={[
                      { name: '已完成', value: project.statusDistribution.completed },
                      { name: '进行中', value: project.statusDistribution.inProgress },
                      { name: '延迟', value: project.statusDistribution.delayed },
                    ]}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    <Cell fill="#10b981" />
                    <Cell fill="#3b82f6" />
                    <Cell fill="#ef4444" />
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* 人员任务分布 */}
            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-4">人员任务分布(Top 5)</h3>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={project.memberDistribution.slice(0, 5)}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="taskCount" fill="#3b82f6" name="任务数" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* 周工时趋势 */}
            {project.weeklyHoursTrend && project.weeklyHoursTrend.length > 0 && (
              <div className="lg:col-span-2">
                <h3 className="text-sm font-semibold text-gray-700 mb-4">周工时趋势</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={project.weeklyHoursTrend}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="weekNumber" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="estimatedHours" stroke="#3b82f6" name="预计工时" />
                    <Line type="monotone" dataKey="actualHours" stroke="#8b5cf6" name="实际工时" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      ))}

      {(!dashboardData || dashboardData.length === 0) && (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <p className="text-gray-500 mb-4">暂无数据</p>
          <Link href="/projects" className="text-blue-600 hover:text-blue-800">
            去创建项目 →
          </Link>
        </div>
      )}
    </div>
  );
}
