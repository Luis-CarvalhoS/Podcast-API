import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsOptional, IsString, MaxLength } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';

export class PodcastQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: 'Search on title and description' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  @Transform(({ value }): string | undefined => {
    if (typeof value !== 'string') {
      return undefined;
    }

    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : undefined;
  })
  q?: string;
}
