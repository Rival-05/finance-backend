import { RecordType } from "@prisma/client";
import { z } from "zod";

export const createFinancialRecordSchema = z.object({
    amount: z.number().positive(),
    type: z.nativeEnum(RecordType),
    category: z.string().min(1),
    date: z.string().datetime(),
    notes: z.string().optional(),
});

export const updateFinancialRecordSchema = z.object({
    amount: z.number().positive().optional(),
    type: z.nativeEnum(RecordType).optional(),
    category: z.string().min(1).optional(),
    date: z.string().datetime().optional(),
    notes: z.string().optional(),
});
