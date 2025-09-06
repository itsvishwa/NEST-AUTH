import {
  Body,
  Controller,
  Post,
  Req,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { SignInDto } from './sign-in.dto';
import type { Request, Response } from 'express';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('signin')
  async signIn(
    @Body() signInDto: SignInDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { access_token, refresh_token } =
      await this.authService.signIn(signInDto);
    res.cookie('refresh_token', refresh_token, {
      httpOnly: true, // can't be accessed with JS
      secure: true, // only over HTTPS
      sameSite: 'strict', // prevents CSRF
      maxAge: 5 * 60 * 60 * 1000, // 5 hours
    });
    return { access_token };
  }

  @Post('refresh')
  async refresh(@Req() req: Request) {
    const refreshToken = req.cookies['refresh_token'];
    if (!refreshToken) {
      throw new UnauthorizedException('No refresh token found');
    }
    return this.authService.refreshTokens(refreshToken);
  }
}
