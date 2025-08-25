import { IsEmail, IsNotEmpty, IsString, MinLength, IsInt } from "class-validator";

export class RegisterDto {
  @IsNotEmpty() @IsString()
  name: string;

  @IsEmail()
  email: string;

  @IsNotEmpty() @IsString()
  phone: number;

  @IsNotEmpty() @IsString() @MinLength(6)
  password: string;
}
