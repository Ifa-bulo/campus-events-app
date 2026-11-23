import { IsBoolean, IsDateString, IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CreateEventDto {
  @IsString() @IsNotEmpty() @MaxLength(120) title!: string;
  @IsString() @IsNotEmpty() @MaxLength(2000) description!: string;
  @IsString() @IsNotEmpty() @MaxLength(160) location!: string;
  @IsDateString() eventDate!: string;
  @IsString() @IsNotEmpty() @MaxLength(60) category!: string;
  @IsBoolean() isPublished!: boolean;
}
