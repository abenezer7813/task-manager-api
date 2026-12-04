
import { Module, OnModuleInit } from '@nestjs/common';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

import { UploadsController } from './uploads.controller.js';
import { AuthModule } from '../auth/auth.module.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';

@Module({
  imports: [AuthModule],
  controllers: [UploadsController],
  providers: [JwtAuthGuard],
})
export class UploadsModule implements OnModuleInit {
  onModuleInit() {
    mkdirSync(join(process.cwd(), 'uploads'), {
      recursive: true,
    });
  }
}
