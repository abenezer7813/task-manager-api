
import {
  BadRequestException,
  Controller,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { randomInt } from 'node:crypto';
import { extname, join } from 'node:path';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';

const uploadDirectory = join(process.cwd(), 'uploads');

const allowedExtensions: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'application/pdf': '.pdf',
};

@Controller('uploads')
@UseGuards(JwtAuthGuard)
export class UploadsController {
  @Post()
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: uploadDirectory,
        filename: (req, file, callback) => {
          const extension =
            allowedExtensions[file.mimetype] ??
            extname(file.originalname).toLowerCase();

          const filename = `${Date.now()}-${randomInt(
            100000,
            1000000,
          )}${extension}`;

          callback(null, filename);
        },
      }),
      limits: {
        fileSize: 5 * 1024 * 1024,
        files: 1,
      },
      fileFilter: (req, file, callback) => {
        if (!allowedExtensions[file.mimetype]) {
          return callback(
            new BadRequestException(
              'Only JPEG, PNG, and PDF files are allowed',
            ),
            false,
          );
        }

        callback(null, true);
      },
    }),
  )
  uploadFile(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Please upload a file');
    }

    return {
      message: 'File uploaded successfully',
      filename: file.filename,
      size: file.size,
      mimetype: file.mimetype,
    };
  }
}
