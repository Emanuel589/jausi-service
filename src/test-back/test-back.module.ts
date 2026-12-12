import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TestBackController } from './test-back.controller.js';
import { TestBack } from './test-back.entity.js';
import { TestBackService } from './test-back.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([TestBack])],
  controllers: [TestBackController],
  providers: [TestBackService],
})
export class TestBackModule {}
