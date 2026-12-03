import { NextFunction, Request, Response } from 'express';
import {z, ZodError } from 'zod';
import { ApiResponseBody, AppError } from '../utils/api-response.js';

export function errorMiddleware(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): Response {
    if (err instanceof AppError) {
        const body: ApiResponseBody<never, unknown> = {
            status: 'error',
            message: err.message,
            ...(err.errors !== undefined ? { errors: err.errors } : {}),
        };
        return res.status(err.statusCode).json(body);
    }
    else if (err instanceof ZodError) {
        const body: ApiResponseBody<never, unknown> = {
            status: 'error',
            message: 'Validation failed',
            errors: z.flattenError(err),
        };
        return res.status(400).json(body);
    }

    console.error('[Unhandled Error]', err);
    
    const body: ApiResponseBody = {
        status: 'error',
        message: 'Internal server error',
    };
    return res.status(500).json(body);
}
