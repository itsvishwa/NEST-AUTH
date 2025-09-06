import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from 'src/users/users.service';
import { SignInDto } from './sign-in.dto';
import { sign } from 'crypto';
import { JwtService } from '@nestjs/jwt';
import { User } from 'src/users/users.schema';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  //   async signIn(signInDto: SignInDto): Promise<any> {
  //     const user = await this.usersService.findOne(signInDto.user_name);
  //     if (user?.password !== signInDto.password) {
  //       throw new UnauthorizedException();
  //     }
  //     const payload = { username: user.user_name, sub: user._id };
  //     return {
  //       access_token: await this.jwtService.signAsync(payload),
  //     };
  //   }

  async signIn(
    signInDto: SignInDto,
  ): Promise<{ access_token: string; refresh_token: string }> {
    const user = await this.usersService.findOne(signInDto.user_name);
    if (user?.password !== signInDto.password) {
      throw new UnauthorizedException();
    }
    const { accessToken, refreshToken } = await this.generateTokens(user);
    return {
      access_token: accessToken,
      refresh_token: refreshToken,
    };
  }

  private async generateTokens(user: User) {
    const payload = { sub: user._id, username: user.user_name };

    const accessToken = await this.jwtService.signAsync(payload, {
      secret: process.env.JWT_SECRET,
      expiresIn: '15m', // 15 minutes
    });

    const refreshToken = await this.jwtService.signAsync(payload, {
      secret: process.env.JWT_REFRESH_SECRET,
      expiresIn: '5h', // 5 hours
    });

    return { accessToken, refreshToken };
  }

  async refreshTokens(refreshToken: string): Promise<{ access_token: string }> {
    try {
      const payload = await this.jwtService.verifyAsync(refreshToken, {
        secret: process.env.JWT_REFRESH_SECRET,
      });

      const newAccessToken = await this.jwtService.signAsync(
        { sub: payload.sub, username: payload.username },
        {
          secret: process.env.JWT_SECRET,
          expiresIn: '15m',
        },
      );

      return { access_token: newAccessToken };
    } catch (err) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }
}
