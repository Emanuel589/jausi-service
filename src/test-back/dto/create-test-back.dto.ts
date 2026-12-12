import { Transform } from 'class-transformer';
import {
  IsISO8601,
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class CreateTestBackDto {
  /** Calendar date without time: 'YYYY-MM-DD'. */
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'fecha must use YYYY-MM-DD' })
  @IsISO8601({ strict: true }, { message: 'fecha must be a valid date' })
  fecha: string;

  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  nombre: string;
}
