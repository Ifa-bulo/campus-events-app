import { IsIn, IsOptional, IsString } from 'class-validator';
export class FindEventsQueryDto {
  @IsOptional() @IsString() category?: string;
  @IsOptional() @IsString() location?: string;
  @IsOptional() @IsString() isPublished?: string;
  @IsOptional() @IsIn(['eventDate', 'title']) sortBy?: 'eventDate' | 'title';
  @IsOptional() @IsIn(['asc', 'desc']) order?: 'asc' | 'desc';
  @IsOptional() page?: string;
  @IsOptional() limit?: string;
}
