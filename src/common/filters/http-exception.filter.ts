import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';

interface ErrorResponse {
  error: {
    statusCode: number;
    message: string | string[];
    timestamp: string;
    path: string;
    details?: unknown;
  };
}

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const isHttpException = exception instanceof HttpException;
    const status = isHttpException
      ? exception.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR;

    const payload: ErrorResponse = {
      error: {
        statusCode: status,
        message: this.resolveMessage(exception),
        timestamp: new Date().toISOString(),
        path: request.url,
      },
    };

    if (isHttpException) {
      const responseBody = exception.getResponse();
      if (typeof responseBody === 'object') {
        payload.error.details = responseBody;
      }
    }

    response.status(status).json(payload);
  }

  private resolveMessage(exception: unknown): string | string[] {
    if (exception instanceof HttpException) {
      const response = exception.getResponse();
      if (
        response &&
        typeof response === 'object' &&
        'message' in response &&
        response.message
      ) {
        return response.message as string | string[];
      }

      return exception.message;
    }

    if (exception instanceof Error) {
      return exception.message;
    }

    return 'Unexpected error';
  }
}
