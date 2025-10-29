import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable()
export class SuccessResponseInterceptor implements NestInterceptor {
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<Record<string, unknown>> {
    return next.handle().pipe(
      map((payload: unknown) => {
        if (this.isAlreadyFormatted(payload)) {
          return payload;
        }

        return { data: payload };
      }),
    );
  }

  private isAlreadyFormatted(
    payload: unknown,
  ): payload is Record<string, unknown> {
    if (!payload || typeof payload !== 'object') {
      return false;
    }

    return Boolean(Object.prototype.hasOwnProperty.call(payload, 'data'));
  }
}
