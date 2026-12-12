import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateTestBack1797091295067 implements MigrationInterface {
  name = 'CreateTestBack1797091295067';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TABLE "test_back" (
                "id" uuid NOT NULL DEFAULT gen_random_uuid(),
                "fecha" date NOT NULL,
                "nombre" character varying(255) NOT NULL,
                CONSTRAINT "PK_dda3dd2761bf9ab62b026e32bdb" PRIMARY KEY ("id")
            )
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            DROP TABLE "test_back"
        `);
  }
}
