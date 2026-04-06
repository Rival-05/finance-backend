import { RecordType } from "@prisma/client";
import { z } from "zod";

export const recordFilterSchema = z.object({
    type: z.nativeEnum(RecordType).optional(),
    category: z.string().min(1).optional(),
    startDate: z.string().datetime().optional(),
    endDate: z.string().datetime().optional(),
});

export type RecordFilterInput = z.infer<typeof recordFilterSchema>;