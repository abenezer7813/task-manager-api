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
  UsePipes,
  ValidationPipe,
  ForbiddenException,
} from '@nestjs/common';

import type { Request } from 'express';

import { TasksService } from './tasks.service.js';
import { CreateTaskDto } from './dto/create-task.dto.js';
import { UpdateTaskDto } from './dto/update-task.dto.js';

interface AuthenticatedRequest extends Request {
  user: {
    userId: number;
    email: string;
    role: 'user' | 'staff';
  };
}

@Controller('tasks')
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
)
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  // POST /tasks
  @Post()
  create(
    @Body() createTaskDto: CreateTaskDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.tasksService.create(
      createTaskDto,
      req.user.userId,
    );
  }

  // GET /tasks/mine
  @Get('mine')
  findMine(@Req() req: AuthenticatedRequest) {
    return this.tasksService.findMine(req.user.userId);
  }

  // GET /tasks/all
  @Get('all')
  findAll(@Req() req: AuthenticatedRequest) {
    if (req.user.role !== 'staff') {
      throw new ForbiddenException(
        'Only staff members can view all tasks',
      );
    }

    return this.tasksService.findAll();
  }

  // GET /tasks/:id
  @Get(':id')
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.tasksService.findOneForOwner(
      id,
      req.user.userId,
    );
  }

  // PATCH /tasks/:id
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

  // DELETE /tasks/:id
  @Delete(':id')
  remove(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: AuthenticatedRequest,
  ) {
    this.tasksService.remove(id, req.user.userId);

    return {
      message: 'Task deleted successfully',
    };
  }
}
