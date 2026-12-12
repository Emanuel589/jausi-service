import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { CreateTestBackDto } from './dto/create-test-back.dto.js';
import { UpdateTestBackDto } from './dto/update-test-back.dto.js';
import { TestBackService } from './test-back.service.js';

@Controller('test-back')
export class TestBackController {
  constructor(private readonly testBack: TestBackService) {}

  @Post()
  create(@Body() dto: CreateTestBackDto) {
    return this.testBack.create(dto);
  }

  @Get()
  findAll() {
    return this.testBack.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.testBack.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateTestBackDto,
  ) {
    if (dto.fecha === undefined && dto.nombre === undefined) {
      throw new BadRequestException('Send at least one field to update');
    }
    return this.testBack.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.testBack.remove(id);
  }
}
