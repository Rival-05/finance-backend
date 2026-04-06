import { Request, Response } from "express";
import * as financialService from "../services/financial.service";
import { recordFilterSchema } from "../validators/record-filter.validator";
import { AuthenticatedRequest } from "../types/authenticated-request";

const getIdParam = (value: string | string[] | undefined): string => {
  if (Array.isArray(value)) {
    return value[0] ?? "";
  }
  return value ?? "";
};

export const createRecord = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const result = await financialService.createRecord(req.body, req.user!);
    return res.status(201).json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not create record";
    return res.status(400).json({ message });
  }
};

export const getRecords = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const filtersResult = recordFilterSchema.safeParse(req.query);
    if (!filtersResult.success) {
      return res.status(400).json({
        message: "Validation failed",
        errors: filtersResult.error.issues.map((issue) => issue.message),
      });
    }

    const result = await financialService.getRecords(req.user!, filtersResult.data);
    return res.status(200).json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not fetch records";
    return res.status(400).json({ message });
  }
};

export const getRecordById = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const result = await financialService.getRecordById(getIdParam(req.params.id), req.user!);
    return res.status(200).json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not fetch record";
    const status = message === "Forbidden" ? 403 : 404;
    return res.status(status).json({ message });
  }
};

export const updateRecord = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const result = await financialService.updateRecord(getIdParam(req.params.id), req.body, req.user!);
    return res.status(200).json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not update record";
    const status = message === "Forbidden" ? 403 : 404;
    return res.status(status).json({ message });
  }
};

export const deleteRecord = async (req: AuthenticatedRequest, res: Response) => {
  try {
    await financialService.deleteRecord(getIdParam(req.params.id), req.user!);
    return res.status(204).send();
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not delete record";
    const status = message === "Forbidden" ? 403 : 404;
    return res.status(status).json({ message });
  }
};

export const getDashboardSummary = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const filtersResult = recordFilterSchema.safeParse(req.query);
    if (!filtersResult.success) {
      return res.status(400).json({
        message: "Validation failed",
        errors: filtersResult.error.issues.map((issue) => issue.message),
      });
    }

    const summary = await financialService.getDashboardSummary(req.user!, filtersResult.data);
    return res.status(200).json(summary);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not fetch dashboard summary";
    return res.status(400).json({ message });
  }
};
