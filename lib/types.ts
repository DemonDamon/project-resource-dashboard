/**
 * API 响应类型定义
 * 统一的API响应格式
 */

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
}

/**
 * 创建成功响应
 */
export function successResponse<T>(data: T): ApiResponse<T> {
  return {
    success: true,
    data,
  };
}

/**
 * 创建错误响应
 */
export function errorResponse(error: string): ApiResponse {
  return {
    success: false,
    error,
  };
}
