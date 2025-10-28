import { Request, Response, NextFunction } from "express";
import { ZodSchema, ZodError } from "zod";
import { sendError } from "@/lib/utils/response";

/**
 * Middleware to validate request body against a Zod schema
 */
export function validateBody(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const errorMessage = error.errors
          .map((err) => `${err.path.join(".")}: ${err.message}`)
          .join(", ");
        sendError(res, `Validation error: ${errorMessage}`, 400, "VALIDATION_ERROR");
      } else {
        sendError(res, "Invalid request body", 400, "VALIDATION_ERROR");
      }
    }
  };
}

/**
 * Middleware to validate query parameters against a Zod schema
 */
export function validateQuery(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      req.query = schema.parse(req.query);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const errorMessage = error.errors
          .map((err) => `${err.path.join(".")}: ${err.message}`)
          .join(", ");
        sendError(res, `Query validation error: ${errorMessage}`, 400, "VALIDATION_ERROR");
      } else {
        sendError(res, "Invalid query parameters", 400, "VALIDATION_ERROR");
      }
    }
  };
}
