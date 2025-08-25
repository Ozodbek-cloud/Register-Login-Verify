import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { AuthService } from "./auth.service";
import { AuthController } from "./auth.controller";
import { MailModule } from "src/common/mail/mail.module";
import { RedisModule } from "src/common/redis/redis.module";
import { PrismaModule } from "src/common/prisma/prisma.module";

@Module({
  imports: [PrismaModule,JwtModule, MailModule, RedisModule],
  providers: [AuthService],
  controllers: [AuthController],
})
export class AuthModule {}
