import { Type } from 'class-transformer';
import { IsInt, IsISBN, IsPositive, IsString, MinLength } from 'class-validator';
export class CreateBookDto {
  @IsString() @MinLength(1) title!: string;
  @IsString() @MinLength(1) author!: string;
  @IsISBN() isbn!: string;
  @Type(() => Number) @IsInt() @IsPositive() totalCopies!: number;
  @Type(() => Number) @IsInt() @IsPositive() genreId!: number;
}
