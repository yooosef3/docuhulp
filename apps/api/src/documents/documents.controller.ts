import {
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtGuard } from '../auth/jwt.guard';
import { DocumentsService } from './documents.service';

type AuthReq = { user: { sub: string } };

@UseGuards(JwtGuard)
@Controller('documents')
export class DocumentsController {
  constructor(private readonly documents: DocumentsService) {}

  @Post()
  @UseInterceptors(
    FileInterceptor('file', { limits: { fileSize: 10 * 1024 * 1024 } }),
  )
  upload(@Req() req: AuthReq, @UploadedFile() file?: Express.Multer.File) {
    return this.documents.upload(req.user.sub, file);
  }

  @Get()
  list(@Req() req: AuthReq) {
    return this.documents.list(req.user.sub);
  }

  @Get(':id')
  get(@Req() req: AuthReq, @Param('id', ParseUUIDPipe) id: string) {
    return this.documents.get(req.user.sub, id);
  }

  @Delete(':id')
  remove(@Req() req: AuthReq, @Param('id', ParseUUIDPipe) id: string) {
    return this.documents.remove(req.user.sub, id);
  }
}
