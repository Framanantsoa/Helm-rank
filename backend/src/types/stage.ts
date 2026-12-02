import { z } from 'zod';

export interface StageResult {
    id: number;
    name: string;
    scheduledAt: Date | string;
    timezoneOffset: string;
    starting: string;
    finishing: string;
}

export interface StageDetailResult {
    id: number;
    name: string;
    scheduledAt: Date | string;
    timezoneOffset: string;
    starting: string;
    finishing: string;
    type: string;
    createdAt: Date;
    updatedAt: Date;
}

export const stageIdParamSchema = z.object({
    id: z.coerce
     .number({ message: 'Stage ID must be a valid number' })
     .int({ message: 'Stage ID must be an integer' })
     .positive({ message: 'Stage ID must be greater than 0' }),
});

export const stageTypeSchema = z.enum(['Heat', 'Semifinal', 'Final'], {
    message: 'Stage type must be one of: Heat, Semifinal, Final',
});

const isoDateTimeWithTzSchema = z
    .string({ message: 'Scheduled date and time is required' })
    .trim()
    .regex(/^(\d{4}-\d{2}-\d{2}T([01]\d|2[0-3]):[0-5]\d:[0-5]\d(\.\d+)?)(Z|[+-]([01]\d|2[0-3]):[0-5]\d)$/,
     {
        message: 'Must be a valid ISO 8601 datetime with timezone (e.g. 2026-12-15T09:00:00+03:00 or 2026-12-15T09:00:00Z)',
     },
    )
    .transform((raw, ctx) => {
        const parsedDate = new Date(raw);
        if (Number.isNaN(parsedDate.getTime())) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: 'Invalid calendar date or time',
            });
            return z.NEVER;
        }

    const offsetMatch = raw.match(/(Z|[+-]([01]\d|2[0-3]):[0-5]\d)$/);
    const offset = offsetMatch?.[0] === 'Z' ? '+00:00' : (offsetMatch?.[0] ?? '+00:00');

    return {
        scheduledAt: parsedDate,
        timezoneOffset: offset,
    };
});


const baseCreateStageSchema = z.object({
  name: z
    .string({ message: 'Stage name is required and must be a string' })
    .trim()
    .min(1, { message: 'Stage name cannot be empty' })
    .max(50, { message: 'Stage name must be at most 50 characters' }),
  scheduledAt: isoDateTimeWithTzSchema,
  startingPortId: z.coerce
    .number({ message: 'Starting port ID must be a valid number' })
    .int({ message: 'Starting port ID must be an integer' })
    .positive({ message: 'Starting port ID must be greater than 0' }),
  finishingPortId: z.coerce
    .number({ message: 'Finishing port ID must be a valid number' })
    .int({ message: 'Finishing port ID must be an integer' })
    .positive({ message: 'Finishing port ID must be greater than 0' }),
  stageType: stageTypeSchema.default('Heat'),
});

const distinctPortsMessage = 'Starting port and finishing port must be different';

export const createStageSchema = baseCreateStageSchema.refine(
  (data) => data.startingPortId !== data.finishingPortId,
  {
    message: distinctPortsMessage,
    path: ['finishingPortId'],
  },
);

export const updateStageSchema = baseCreateStageSchema.partial().refine(
  (data) =>
    data.startingPortId === undefined ||
    data.finishingPortId === undefined ||
    data.startingPortId !== data.finishingPortId,
  {
    message: distinctPortsMessage,
    path: ['finishingPortId'],
  },
);

export type CreateStageInput = z.infer<typeof createStageSchema>;
export type UpdateStageInput = z.infer<typeof updateStageSchema>;
