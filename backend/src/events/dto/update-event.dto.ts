import { IsBoolean, IsDateString, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdateEventDto {
  @IsOptional() @IsString() @IsNotEmpty() @MaxLength(120) title?: string;
  @IsOptional() @IsString() @IsNotEmpty() @MaxLength(2000) description?: string;
  @IsOptional() @IsString() @IsNotEmpty() @MaxLength(160) location?: string;
  @IsOptional() @IsDateString() eventDate?: string;
  @IsOptional() @IsString() @IsNotEmpty() @MaxLength(60) category?: string;
  @IsOptional() @IsBoolean() isPublished?: boolean;
}
