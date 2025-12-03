/**
 * 周报上传页面
 */

'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { useState } from 'react';

export default function ReportUploadPage() {
  const queryClient = useQueryClient();
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [uploadResult, setUploadResult] = useState<any>(null);

  // 获取项目列表
  const { data: projects } = useQuery({
    queryKey: ['projects'],
    queryFn: async () => {
      const response = await axios.get('/api/projects');
      return response.data.data;
    },
  });

  // 上传周报
  const uploadMutation = useMutation({
    mutationFn: async ({ projectId, file }: { projectId: string; file: File }) => {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('projectId', projectId);
      
      const response = await axios.post('/api/reports/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    },
    onSuccess: (data) => {
      setUploadResult(data.data);
      queryClient.invalidateQueries({ queryKey: ['reports'] });
      setFile(null);
      setSelectedProjectId('');
    },
    onError: (error: any) => {
      setUploadResult({
        success: 0,
        failed: 0,
        errors: [error.response?.data?.error || '上传失败'],
      });
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setUploadResult(null);
    }
  };

  const handleUpload = () => {
    if (selectedProjectId && file) {
      uploadMutation.mutate({ projectId: selectedProjectId, file });
    }
  };

  const downloadTemplate = () => {
    // 创建示例模板数据
    const templateData = [
      ['工号', '周次', '任务标题', '任务描述', '状态', '预计工时', '实际工时'],
      ['E001', '202401', '开发登录功能', '实现用户登录和注册功能', '已完成', '8', '10'],
      ['E002', '202401', '设计数据库', '设计项目数据库表结构', '进行中', '16', '12'],
      ['E001', '202402', 'API开发', '开发RESTful API接口', '延迟', '20', '15'],
    ];

    // 转换为CSV格式
    const csvContent = templateData.map(row => row.join(',')).join('\n');
    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = '周报模板.csv';
    link.click();
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">周报上传</h1>

      {/* 使用说明 */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
        <h2 className="text-lg font-semibold text-blue-900 mb-2">使用说明</h2>
        <ul className="list-disc list-inside text-sm text-blue-800 space-y-1">
          <li>支持上传 Excel (.xlsx, .xls) 或 CSV (.csv) 格式文件</li>
          <li>文件必须包含以下字段:工号、周次、任务标题、预计工时、实际工时</li>
          <li>可选字段:任务描述、状态(已完成/进行中/延迟)</li>
          <li>系统会根据工号自动匹配人员信息</li>
          <li>周次格式:YYYYWW,如202401表示2024年第1周</li>
        </ul>
        <button
          onClick={downloadTemplate}
          className="mt-3 text-blue-600 hover:text-blue-800 text-sm font-medium"
        >
          下载示例模板 →
        </button>
      </div>

      {/* 上传表单 */}
      <div className="bg-white shadow rounded-lg p-6 mb-6">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">选择项目*</label>
            <select
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 px-3 py-2 border"
            >
              <option value="">请选择项目</option>
              {projects?.map((project: any) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">上传文件*</label>
            <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md hover:border-blue-400 transition-colors">
              <div className="space-y-1 text-center">
                <svg
                  className="mx-auto h-12 w-12 text-gray-400"
                  stroke="currentColor"
                  fill="none"
                  viewBox="0 0 48 48"
                  aria-hidden="true"
                >
                  <path
                    d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <div className="flex text-sm text-gray-600">
                  <label
                    htmlFor="file-upload"
                    className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none"
                  >
                    <span>选择文件</span>
                    <input
                      id="file-upload"
                      name="file-upload"
                      type="file"
                      accept=".xlsx,.xls,.csv"
                      className="sr-only"
                      onChange={handleFileChange}
                    />
                  </label>
                  <p className="pl-1">或拖拽文件到此处</p>
                </div>
                <p className="text-xs text-gray-500">支持 XLSX, XLS, CSV 格式</p>
              </div>
            </div>
            {file && (
              <div className="mt-2 text-sm text-gray-600">
                已选择: <span className="font-medium">{file.name}</span>
              </div>
            )}
          </div>

          <div className="flex justify-end">
            <button
              onClick={handleUpload}
              disabled={!selectedProjectId || !file || uploadMutation.isPending}
              className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {uploadMutation.isPending ? '上传中...' : '开始上传'}
            </button>
          </div>
        </div>
      </div>

      {/* 上传结果 */}
      {uploadResult && (
        <div className={`rounded-lg p-6 ${uploadResult.success > 0 ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
          <h3 className={`text-lg font-semibold mb-3 ${uploadResult.success > 0 ? 'text-green-900' : 'text-red-900'}`}>
            上传结果
          </h3>
          <div className="space-y-2 text-sm">
            <p className="text-green-800">✓ 成功导入: {uploadResult.success} 条记录</p>
            {uploadResult.failed > 0 && (
              <>
                <p className="text-red-800">✗ 失败: {uploadResult.failed} 条记录</p>
                {uploadResult.errors && uploadResult.errors.length > 0 && (
                  <div className="mt-3">
                    <p className="font-medium text-red-900 mb-2">错误详情:</p>
                    <div className="bg-white rounded p-3 max-h-48 overflow-y-auto">
                      {uploadResult.errors.map((error: string, idx: number) => (
                        <p key={idx} className="text-xs text-red-700 mb-1">
                          {idx + 1}. {error}
                        </p>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
