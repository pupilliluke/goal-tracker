import { Request, Response, NextFunction } from "express";
import { sendError } from "@/lib/utils/response";

/**
 * Global error handler middleware
 */
export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void {
  console.error("Error:", {
    message: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
  });

  // Don't send error if response already sent
  if (res.headersSent) {
    return next(err);
  }

  // Handle known error types
  if (err.message.includes("Unauthorized")) {
    sendError(res, err.message, 403, "FORBIDDEN");
    return;
  }

  if (err.message.includes("not found") || err.message.includes("Not found")) {
    sendError(res, err.message, 404, "NOT_FOUND");
    return;
  }

  // Default to 500 internal server error
  sendError(res, "Internal server error", 500, "INTERNAL_ERROR");
}
