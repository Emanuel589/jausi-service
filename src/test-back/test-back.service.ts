import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateTestBackDto } from './dto/create-test-back.dto.js';
import { TestBackResponseDto } from './dto/test-back-response.dto.js';
import { UpdateTestBackDto } from './dto/update-test-back.dto.js';
import { TestBack } from './test-back.entity.js';

@Injectable()
export class TestBackService {
  constructor(
    @InjectRepository(TestBack)
    private readonly repo: Repository<TestBack>,
  ) {}

  async create(dto: CreateTestBackDto): Promise<TestBackResponseDto> {
    const saved = await this.repo.save(
      this.repo.create({ fecha: dto.fecha, nombre: dto.nombre }),
    );
    return new TestBackResponseDto(saved);
  }

  async findAll(): Promise<TestBackResponseDto[]> {
    const rows = await this.repo.find({
      order: { fecha: 'DESC', nombre: 'ASC' },
    });
    return rows.map((row) => new TestBackResponseDto(row));
  }

  async findOne(id: string): Promise<TestBackResponseDto> {
    const row = await this.repo.findOneBy({ id });
    if (!row) throw new NotFoundException(`TestBack ${id} not found`);
    return new TestBackResponseDto(row);
  }

  async update(
    id: string,
    dto: UpdateTestBackDto,
  ): Promise<TestBackResponseDto> {
    // One UPDATE ... WHERE id: never re-inserts a row deleted meanwhile (unlike save()).
    const result = await this.repo.update(
      { id },
      { fecha: dto.fecha, nombre: dto.nombre },
    );
    if (!result.affected)
      throw new NotFoundException(`TestBack ${id} not found`);
    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    const result = await this.repo.delete({ id });
    if (!result.affected)
      throw new NotFoundException(`TestBack ${id} not found`);
  }
}
