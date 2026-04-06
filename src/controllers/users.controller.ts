import { Request, Response } from "express";
import * as authService from "../services/auth.service";

export const createUser = async (req: Request, res: Response) => {
    try {
        const result = await authService.createUser(req.body);
        return res.status(201).json(result);
    } catch (error) {
        const message = error instanceof Error ? error.message : "Could not create user";
        const status = message === "Email already in use" ? 409 : 400;
        return res.status(status).json({ message });
    }
};

export const getUsers = async (_req: Request, res: Response) => {
    try {
        const result = await authService.listUsers();
        return res.status(200).json(result);
    } catch (error) {
        const message = error instanceof Error ? error.message : "Could not fetch users";
        return res.status(400).json({ message });
    }
};