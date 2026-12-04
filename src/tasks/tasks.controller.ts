
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  Req,
  UseGuards,
} from '@nestjs/common';

import type { Request } from 'express';

import { TasksService } from './tasks.service.js';
import { CreateTaskDto } from './dto/create-task.dto.js';
import { UpdateTaskDto } from './dto/update-task.dto.js';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { UserRole } from '../users/interfaces/user.interface.js';

interface AuthenticatedRequest extends Request {
  user: {
    userId: string;
    email: string;
    role: UserRole;
  };
}

@Controller('tasks')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  // Create a task for the authenticated user
  @Post()
  create(
    @Body() createTaskDto: CreateTaskDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.tasksService.create(createTaskDto, req.user.userId);
  }

  // Get tasks belonging to the authenticated user
  @Get('mine')
  findMine(@Req() req: AuthenticatedRequest) {
    return this.tasksService.findMine(req.user.userId);
  }

  // Only administrators can view all tasks
  @Get('all')
  @Roles(UserRole.ADMIN)
  findAll() {
    return this.tasksService.findAll();
  }

  // Get one task belonging to the authenticated user
  @Get(':id')
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.tasksService.findOneForOwner(id, req.user.userId);
  }

  // Update a task belonging to the authenticated user
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateTaskDto: UpdateTaskDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.tasksService.update(
      id,
      req.user.userId,
      updateTaskDto,
    );
  }

  // Delete a task belonging to the authenticated user
  @Delete(':id')
  remove(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: AuthenticatedRequest,
  ) {
    this.tasksService.remove(id, req.user.userId);

    return { message: 'Task deleted successfully' };
  }
}
