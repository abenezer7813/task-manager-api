
import {
  Injectable,
  NotFoundException,
  ConflictException,
  OnModuleInit,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import { User, UserRole } from './interfaces/user.interface.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import * as bcrypt from 'bcrypt';

import { ConfigService } from '@nestjs/config';
@Injectable()
export class UsersService implements OnModuleInit {
  private users: User[] = [];
  


constructor(private readonly configService: ConfigService) {}

async onModuleInit(): Promise<void> {
  const email = this.configService.get<string>('ADMIN_EMAIL');
  const password = this.configService.get<string>('ADMIN_PASSWORD');

  if (!email && !password) {
    return;
  }

  if (!email || !password) {
    throw new Error('Both ADMIN_EMAIL and ADMIN_PASSWORD are required');
  }

  const existingAdmin = this.users.find(
    (user) => user.email === email,
  );

  if (existingAdmin) {
    return;
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const admin: User = {
    id: randomUUID(),
    name: 'Administrator',
    email,
    password: hashedPassword,
    role: UserRole.ADMIN,
    createdAt: new Date(),
  };

  this.users.push(admin);
}


  async create(createUserDto: CreateUserDto): Promise<Omit<User, 'password'>> {
    const existingUser = this.users.find(
      (user) => user.email === createUserDto.email,
    );

    if (existingUser) {
      throw new ConflictException('Email already exists');
    }
    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);

    const newUser: User = {
      id: randomUUID(),
      name: createUserDto.name,
      email: createUserDto.email,
      password:hashedPassword,
      role: UserRole.USER,
      createdAt: new Date(),
    };

    this.users.push(newUser);
const { password, ...safeUser } = newUser;
    return safeUser;
  }

  findAll(): Omit<User, 'password'>[] {
    return this.users.map(({ password, ...user }) => user);
  }

  findOne(id: string): Omit<User, 'password'> {
    const user = this.users.find((user) => user.id === id);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const { password, ...safeUser } = user;

    return safeUser;
  }

  findByEmail(email: string): User | undefined {
    return this.users.find((user) => user.email === email);
  }

  update(
    id: string,
    updateData: Partial<Pick<User, 'name' | 'email'>>,
  ): Omit<User, 'password'> {
    const user = this.users.find((user) => user.id === id);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (updateData.email) {
      const existingUser = this.users.find(
        (item) => item.email === updateData.email && item.id !== id,
      );

      if (existingUser) {
        throw new ConflictException('Email already exists');
      }
    }

    Object.assign(user, updateData);

    const { password, ...safeUser } = user;

    return safeUser;
  }

  remove(id: string): { message: string } {
    const userIndex = this.users.findIndex((user) => user.id === id);

    if (userIndex === -1) {
      throw new NotFoundException('User not found');
    }

    this.users.splice(userIndex, 1);

    return { message: 'User deleted successfully' };
  }
}
