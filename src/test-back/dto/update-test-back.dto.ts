import { Transform } from 'class-transformer';
import {
  IsISO8601,
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
  ValidateIf,
} from 'class-validator';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

// Only validated when present (undefined). Not @IsOptional(): it would let
// `null` through and the database would reject it with a 500.
const isPresent = (_: object, value: unknown) => value !== undefined;

export class UpdateTestBackDto {
  @ValidateIf(isPresent)
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'fecha must use YYYY-MM-DD' })
  @IsISO8601({ strict: true }, { message: 'fecha must be a valid date' })
  fecha?: string;

  @ValidateIf(isPresent)
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  nombre?: string;
}
