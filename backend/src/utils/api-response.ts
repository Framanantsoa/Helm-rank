export interface ApiResponseBody<T = unknown, E = unknown> {
    status: 'success' | 'error';
    message: string;
    data?: T;
    errors?: E;
}

export class AppError extends Error 
{
    public readonly statusCode: number;
    public readonly errors?: unknown;

    constructor(message: string, statusCode = 400, errors?: unknown) {
        super(message);
        this.name = 'AppError';
        this.statusCode = statusCode;
        this.errors = errors;
        Object.setPrototypeOf(this, new.target.prototype);
    }
}
