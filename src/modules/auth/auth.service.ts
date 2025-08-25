import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/common/prisma/prisma.service';
import { RegisterDto } from './interfaces/register.dto';
import { MailService } from 'src/common/mail/mail.service';
import { RedisService } from 'src/common/redis/redis.service';
import { LoginDto } from './interfaces/login.dto';
import * as bcrypt from "bcrypt"
import { JwtService } from '@nestjs/jwt';
import { JwtAccessToken, JWtRefreshToken } from 'src/common/utils/jwt-utils';
import { VerificationDto } from './interfaces/verify.dto';
interface JwtPayload {
    id: number,
}

@Injectable()
export class AuthService {
    constructor(private prismaService: PrismaService, private mailService: MailService, private redisService: RedisService, private jwtService : JwtService) { }


    private async generateToken(payload: JwtPayload, accessTokenOnly = false) {
        const accessToken = await this.jwtService.signAsync(payload, JwtAccessToken);
        if (accessTokenOnly) {
            return { accessToken };
        }

        const refreshToken = await this.jwtService.signAsync(
            { id: payload.id },
            JWtRefreshToken
        );

        return { accessToken, refreshToken };
    }

    async register(payload: Required<RegisterDto>) {
        let username = await this.prismaService.user.findFirst({ where: { name: payload.name } })
        if (username) throw new ConflictException(`${payload.name} is already registered!`)
        let email = await this.prismaService.user.findFirst({ where: { email: payload.email } })
        if (email) throw new ConflictException(`${payload.email} is already exists!`)

        let code = Math.floor((Math.random() * 100000))
        await this.mailService.sendMail(payload.email, 'Verification', code)

        await this.redisService.set(`register:${payload.email}`, JSON.stringify({ ...payload, code }), 600)
    console.log('register payload:', payload);
        
        return {
            message: `Verification Successfully send to ${payload.email}`
        }
    }

    async verify(payload: Required<VerificationDto>) {
    let stored = await this.redisService.get(`register:${payload.email}`)
    if (!stored) throw new BadRequestException("Otp expire or not Found")

    let userData = JSON.parse(stored)
    if (userData.code != payload.code) throw new BadRequestException("Otp invalide")
    console.log('userData from redis:', userData);

    await this.redisService.del(`register:${payload.email}`)
    delete userData.code

    let hash = await bcrypt.hash(userData.password, 10)

    
    let user = await this.prismaService.user.create({
        data: {
            name: userData.name,
            email: userData.email,
            phone: userData.phone,
            password: hash,
        }
    })

    let token = await this.generateToken({ id: user.id })
    return { message: "SuccessFully Registered", token }
}


    async login(payload: Required<LoginDto>) {
        let exists = await this.prismaService.user.findFirst({
            where: {
                email: payload.email
            }
        })
        if (!exists) throw new NotFoundException(`this ${payload.email} is not match`)
        let compare = await bcrypt.compare(payload.password, exists.password)
        if (!compare) throw new NotFoundException(`this ${payload.password} is not match`)

        let token = await this.generateToken({ id: exists.id, })
        return { success: true, data: exists, token: token }
    }
    async getUsers() {
        return await this.prismaService.user.findMany()
    }
}
