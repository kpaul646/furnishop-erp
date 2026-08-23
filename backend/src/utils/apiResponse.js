/**
 * Standardized API response helpers.
 * All responses follow the format:
 * {
 *   success: boolean,
 *   data?: any,
 *   error?: { code: string, message: string, details?: any, requestId?: string },
 *   meta?: { page, limit, total, totalPages }
 * }
 */

class ApiResponse {
  static success(res, data = null, meta = null, statusCode = 200) {
    const response = { success: true };
    if (data !== null) response.data = data;
    if (meta !== null) response.meta = meta;
    if (res.req?.requestId) response.requestId = res.req.requestId;
    return res.status(statusCode).json(response);
  }

  static created(res, data = null) {
    return ApiResponse.success(res, data, null, 201);
  }

  static paginated(res, data, meta) {
    return ApiResponse.success(res, data, meta);
  }

  static error(res, code, message, statusCode = 400, details = null) {
    const response = {
      success: false,
      error: { code, message },
    };
    if (details) response.error.details = details;
    if (res.req?.requestId) response.error.requestId = res.req.requestId;
    return res.status(statusCode).json(response);
  }

  static validationError(res, message, details) {
    return ApiResponse.error(res, 'VALIDATION_ERROR', message, 400, details);
  }

  static unauthorized(res, message = 'Authentication required') {
    return ApiResponse.error(res, 'UNAUTHORIZED', message, 401);
  }

  static forbidden(res, message = 'Access denied') {
    return ApiResponse.error(res, 'FORBIDDEN', message, 403);
  }

  static notFound(res, message = 'Resource not found') {
    return ApiResponse.error(res, 'NOT_FOUND', message, 404);
  }

  static conflict(res, message = 'Resource already exists') {
    return ApiResponse.error(res, 'CONFLICT', message, 409);
  }

  static rateLimited(res, message = 'Too many requests') {
    return ApiResponse.error(res, 'RATE_LIMIT_EXCEEDED', message, 429);
  }

  static internalError(res, message = 'Internal server error') {
    return ApiResponse.error(res, 'INTERNAL_ERROR', message, 500);
  }
}

module.exports = ApiResponse;
