import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('test_back')
export class TestBack {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /** Calendar date without time, as 'YYYY-MM-DD'. */
  @Column({ type: 'date' })
  fecha: string;

  @Column({ type: 'varchar', length: 255 })
  nombre: string;
}
