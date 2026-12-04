import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateTaskDto } from './dto/create-task.dto.js';
import { UpdateTaskDto } from './dto/update-task.dto.js';

export interface Task {
  id: number;
  title: string;
  description?: string;
  ownerId: string;
  createdAt: Date;
  updatedAt: Date;
}

@Injectable()
export class TasksService {
  private tasks: Task[] = [];
  private nextId = 1;

  create(createTaskDto: CreateTaskDto, ownerId: string  ): Task {
    const now = new Date();

    const task: Task = {
      id: this.nextId++,
      title: createTaskDto.title,
      description: createTaskDto.description,
      ownerId,
      createdAt: now,
      updatedAt: now,
    };

    this.tasks.push(task);

    return { ...task };
  }

  findMine(ownerId: string): Task[] {
    return this.tasks
      .filter((task) => task.ownerId === ownerId)
      .map((task) => ({ ...task }));
  }

  findOneForOwner(id: number, ownerId: string): Task {
    const task = this.tasks.find(
      (task) => task.id === id && task.ownerId === ownerId,
    );

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    return { ...task };
  }

  update(
    id: number,
    ownerId: string,
    updateTaskDto: UpdateTaskDto,
  ): Task {
    const task = this.tasks.find(
      (task) => task.id === id && task.ownerId === ownerId,
    );

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    Object.assign(task, updateTaskDto);
    task.updatedAt = new Date();

    return { ...task };
  }

  remove(id: number, ownerId: string): void {
    const taskIndex = this.tasks.findIndex(
      (task) => task.id === id && task.ownerId === ownerId,
    );

    if (taskIndex === -1) {
      throw new NotFoundException('Task not found');
    }

    this.tasks.splice(taskIndex, 1);
  }

  findAll(): Task[] {
    return this.tasks.map((task) => ({ ...task }));
  }
}
