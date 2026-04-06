import { Request, Response, NextFunction } from "express";
import { verifyToken } from "../utils/token";
import { AuthenticatedRequest } from "../types/authenticated-request";

export const authenticate = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ message: "Unauthorized" });
    }

    const token = authHeader.split(" ")[1];
    try {
        req.user = verifyToken(token);
        next();
    } catch {
        return res.status(401).json({ message: "Invalid or expired token" });
    }
};
