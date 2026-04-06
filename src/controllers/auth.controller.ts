import { Request, Response } from "express";
import * as authService from "../services/auth.service";

export const signup = async (req: Request, res: Response) => {
    try {
        const result = await authService.signup(req.body);
        return res.status(201).json(result);
    } catch (error) {
        const message = error instanceof Error ? error.message : "Signup failed";
        return res.status(400).json({ message });
    }
};

export const login = async (req: Request, res: Response) => {
    try {
        const result = await authService.login(req.body);
        return res.status(200).json(result);
    } catch (error) {
        const message = error instanceof Error ? error.message : "Login failed";
        return res.status(401).json({ message });
    }
};
