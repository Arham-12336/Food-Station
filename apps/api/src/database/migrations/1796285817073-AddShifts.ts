import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddShifts1796285817073 implements MigrationInterface {
  name = 'AddShifts1796285817073';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TABLE "shifts" (
                "id" uuid NOT NULL DEFAULT gen_random_uuid(),
                "branch_id" uuid NOT NULL,
                "cashier_id" uuid NOT NULL,
                "opened_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "opening_cash" numeric(12, 2) NOT NULL,
                "closed_at" TIMESTAMP WITH TIME ZONE,
                CONSTRAINT "CHK_shifts_opening_cash" CHECK ("opening_cash" >= 0),
                CONSTRAINT "PK_84d692e367e4d6cdf045828768c" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE UNIQUE INDEX "UQ_shifts_one_open_per_cashier" ON "shifts" ("cashier_id")
            WHERE "closed_at" IS NULL
        `);
    await queryRunner.query(`
            ALTER TABLE "shifts"
            ADD CONSTRAINT "FK_cddc0af590dd113d6e5b6b530c8" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "shifts"
            ADD CONSTRAINT "FK_4fa09367d77edf0c10800aaf038" FOREIGN KEY ("cashier_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "shifts" DROP CONSTRAINT "FK_4fa09367d77edf0c10800aaf038"
        `);
    await queryRunner.query(`
            ALTER TABLE "shifts" DROP CONSTRAINT "FK_cddc0af590dd113d6e5b6b530c8"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."UQ_shifts_one_open_per_cashier"
        `);
    await queryRunner.query(`
            DROP TABLE "shifts"
        `);
  }
}
