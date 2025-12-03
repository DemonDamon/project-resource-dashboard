/**
 * 项目详情页面
 */

'use client';

import { useQuery, useMutation, useQueryClient } from '@tantml:parameter>
import axios from 'axios';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import Link from 'next/link';

export default function ProjectDetailPage() {
  const params = useParams();
  const projectId = params.id as string;
  const queryClient = useQueryClient();
  const [showAddMember, setShowAddMember] = useState(false);
  const [selectedMemberId, setSelectedMemberId] = useState('');
  const [memberRole, setMemberRole] = useState('');

  // 获取项目详情
  const { data: project, isLoading } = useQuery({
    queryKey: ['project', projectId],
    queryFn: async () => {
      const response = await axios.get(`/api/projects/${projectId}`);
      return response.data.data;
    },
  });

  // 获取所有成员
  const { data: allMembers } = useQuery({
    queryKey: ['members'],
    queryFn: async () => {
      const response = await axios.get('/api/members');
      return response.data.data;
    },
  });

  // 添加成员到项目
  const addMemberMutation = useMutation({
    mutationFn: async (data: { memberId: string; role: string }) => {
      const response = await axios.post(`/api/projects/${projectId}/members`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project', projectId] });
      setShowAddMember(false);
      setSelectedMemberId('');
      setMemberRole('');
    },
  });

  const handleAddMember = () => {
    if (selectedMemberId) {
      addMemberMutation.mutate({ memberId: selectedMemberId, role: memberRole });
    }
  };

  const statusMap: Record<string, string> = {
    IN_PROGRESS: '进行中',
    COMPLETED: '已完成',
    PAUSED: '暂停',
  };

  const taskStatusMap: Record<string, string> = {
    COMPLETED: '已完成',
    IN_PROGRESS: '进行中',
    DELAYED: '延迟',
  };

  const taskStatusColorMap: Record<string, string> = {
    COMPLETED: 'bg-green-100 text-green-800',
    IN_PROGRESS: 'bg-blue-100 text-blue-800',
    DELAYED: 'bg-red-100 text-red-800',
  };

  if (isLoading) {
    return <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">加载中...</div>;
  }

  if (!project) {
    return <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">项目不存在</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <Link href="/projects" className="text-blue-600 hover:text-blue-800">
          ← 返回项目列表
        </Link>
      </div>

      {/* 项目信息 */}
      <div className="bg-white shadow rounded-lg p-6 mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">{project.name}</h1>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-500">状态:</span>
            <span className="ml-2 font-medium">{statusMap[project.status]}</span>
          </div>
          <div>
            <span className="text-gray-500">负责人:</span>
            <span className="ml-2 font-medium">{project.manager}</span>
          </div>
          <div>
            <span className="text-gray-500">预算:</span>
            <span className="ml-2 font-medium">¥{Number(project.budget).toLocaleString()}</span>
          </div>
          <div>
            <span className="text-gray-500">项目周期:</span>
            <span className="ml-2 font-medium">
              {new Date(project.startDate).toLocaleDateString()} - {new Date(project.endDate).toLocaleDateString()}
            </span>
          </div>
        </div>
        {project.description && (
          <div className="mt-4">
            <span className="text-gray-500">描述:</span>
            <p className="mt-2 text-gray-700">{project.description}</p>
          </div>
        )}
      </div>

      {/* 项目成员 */}
      <div className="bg-white shadow rounded-lg p-6 mb-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold">项目成员 ({project.projectMembers?.length || 0})</h2>
          <button
            onClick={() => setShowAddMember(!showAddMember)}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 text-sm"
          >
            {showAddMember ? '取消' : '添加成员'}
          </button>
        </div>

        {showAddMember && (
          <div className="mb-4 p-4 bg-gray-50 rounded-md">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">选择成员</label>
                <select
                  value={selectedMemberId}
                  onChange={(e) => setSelectedMemberId(e.target.value)}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 px-3 py-2 border"
                >
                  <option value="">请选择</option>
                  {allMembers?.filter((m: any) => 
                    !project.projectMembers?.some((pm: any) => pm.memberId === m.id)
                  ).map((member: any) => (
                    <option key={member.id} value={member.id}>
                      {member.name} - {member.employeeId} ({member.department})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">角色</label>
                <input
                  type="text"
                  value={memberRole}
                  onChange={(e) => setMemberRole(e.target.value)}
                  placeholder="如: 开发工程师"
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 px-3 py-2 border"
                />
              </div>
            </div>
            <div className="mt-4 flex justify-end">
              <button
                onClick={handleAddMember}
                disabled={!selectedMemberId || addMemberMutation.isPending}
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
              >
                {addMemberMutation.isPending ? '添加中...' : '确认添加'}
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4">
          {project.projectMembers?.map((pm: any) => (
            <div key={pm.id} className="border rounded-lg p-4">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-medium text-gray-900">{pm.member.name}</h3>
                  <p className="text-sm text-gray-500">工号: {pm.member.employeeId}</p>
                  <p className="text-sm text-gray-500">{pm.member.department} - {pm.member.position}</p>
                  {pm.role && <p className="text-sm text-blue-600 mt-1">角色: {pm.role}</p>}
                  {pm.member.skills?.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {pm.member.skills.map((skill: string, idx: number) => (
                        <span key={idx} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
          {(!project.projectMembers || project.projectMembers.length === 0) && (
            <div className="text-center py-8 text-gray-500">暂无成员,点击"添加成员"开始添加</div>
          )}
        </div>
      </div>

      {/* 周报记录 */}
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-lg font-semibold mb-4">周报记录 ({project.weeklyReports?.length || 0})</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">周次</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">成员</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">任务</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">预计工时</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">实际工时</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {project.weeklyReports?.map((report: any) => (
                <tr key={report.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{report.weekNumber}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{report.member.name}</td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    <div className="font-medium">{report.taskTitle}</div>
                    {report.taskDescription && (
                      <div className="text-gray-500 text-xs mt-1">{report.taskDescription}</div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs rounded-full ${taskStatusColorMap[report.status]}`}>
                      {taskStatusMap[report.status]}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{Number(report.estimatedHours)}h</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{Number(report.actualHours)}h</td>
                </tr>
              ))}
            </tbody>
          </table>
          {(!project.weeklyReports || project.weeklyReports.length === 0) && (
            <div className="text-center py-8 text-gray-500">暂无周报记录</div>
          )}
        </div>
      </div>
    </div>
  );
}
