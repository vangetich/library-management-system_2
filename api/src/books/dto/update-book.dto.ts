import { Type } from 'class-transformer';
import { IsInt, IsISBN, IsOptional, IsPositive, IsString, MinLength } from 'class-validator';
export class UpdateBookDto {
  @IsOptional() @IsString() @MinLength(1) title?: string;
  @IsOptional() @IsString() @MinLength(1) author?: string;
  @IsOptional() @IsISBN() isbn?: string;
  @IsOptional() @Type(() => Number) @IsInt() @IsPositive() totalCopies?: number;
  @IsOptional() @Type(() => Number) @IsInt() @IsPositive() genreId?: number;
}
