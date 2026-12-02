import { Response } from 'express';
import { ApiResponseBody } from '../utils/api-response.js';

export abstract class ApiController 
{
    protected ok<T>(res: Response, data: T, message = 'OK', statusCode = 200): Response {
        const body: ApiResponseBody<T> = {
            status: 'success',
            message,
            data,
        };
        return res.status(statusCode).json(body);
    }

    protected created<T>(res: Response, data: T, message = 'Created'): Response {
        return this.ok(res, data, message, 201);
    }

    protected fail<E = unknown>(
        res: Response,
        message: string,
        statusCode = 400,
        errors?: E,
    ): Response {
        const body: ApiResponseBody<never, E> = {
            status: 'error',
            message,
            ...(errors !== undefined ? { errors } : {}),
        };
        return res.status(statusCode).json(body);
    }
}
