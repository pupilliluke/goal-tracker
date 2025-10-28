import { Request, Response, NextFunction } from "express";
import { auth } from "@/lib/firebase";
import { sendError } from "@/lib/utils/response";
import { AuthenticatedRequest } from "@/types";

/**
 * Middleware to verify Firebase ID token and attach user to request
 */
export async function authenticate(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      sendError(res, "Missing or invalid authorization header", 401, "UNAUTHORIZED");
      return;
    }

    const idToken = authHeader.split("Bearer ")[1];

    if (!idToken) {
      sendError(res, "Missing ID token", 401, "UNAUTHORIZED");
      return;
    }

    // Verify the ID token
    const decodedToken = await auth.verifyIdToken(idToken);

    // Attach user info to request
    (req as AuthenticatedRequest).user = {
      uid: decodedToken.uid,
      email: decodedToken.email,
    };

    next();
  } catch (error) {
    console.error("Authentication error:", error);
    sendError(res, "Invalid or expired token", 401, "UNAUTHORIZED");
  }
}

/**
 * Get authenticated user ID from request
 */
export function getAuthUserId(req: Request): string {
  const authReq = req as AuthenticatedRequest;
  if (!authReq.user?.uid) {
    throw new Error("User not authenticated");
  }
  return authReq.user.uid;
}
