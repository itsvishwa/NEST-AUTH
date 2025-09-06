import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  Post,
  Request,
  UseGuards,
  ValidationPipe,
} from '@nestjs/common';
import { CreateUserDto } from './create-users.dto';
import { UsersService } from './users.service';
import { User } from './users.schema';
import { AuthGuard } from 'src/auth/auth.guard';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @UseGuards(AuthGuard)
  @Get(':user_name')
  async findOne(@Param('user_name') user_name: string, @Request() req: any) {
    console.log('Authenticated user:', req.user);
    const user: User | null = await this.usersService.findOne(user_name);
    if (user) {
      return user;
    } else {
      throw new NotFoundException('User not found');
    }
  }

  @Post()
  create(@Body(ValidationPipe) createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }
}
