import { Module } from '@nestjs/common';
import { AuthModule } from './modules/auth/auth.module';
import { PrismaModule } from './common/prisma/prisma.module';
import { MailModule } from './common/mail/mail.module';
import { RedisModule } from './common/redis/redis.module';

@Module({
  imports: [AuthModule, PrismaModule, MailModule, RedisModule],
})
export class AppModule {}
