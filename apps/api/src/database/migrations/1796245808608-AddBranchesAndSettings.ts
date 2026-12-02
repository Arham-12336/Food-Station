import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddBranchesAndSettings1796245808608 implements MigrationInterface {
  name = 'AddBranchesAndSettings1796245808608';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TABLE "branches" (
                "id" uuid NOT NULL DEFAULT gen_random_uuid(),
                "name" character varying(100) NOT NULL,
                "address" character varying(255) NOT NULL,
                "phone" character varying(30) NOT NULL,
                "receipt_footer" character varying(255) NOT NULL DEFAULT '',
                "is_active" boolean NOT NULL DEFAULT true,
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "UQ_8387ed27b3d4ca53ec3fc7b029c" UNIQUE ("name"),
                CONSTRAINT "PK_7f37d3b42defea97f1df0d19535" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE TABLE "business_settings" (
                "id" smallint NOT NULL,
                "tax_rate_percent" numeric(5, 2) NOT NULL DEFAULT '0',
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "CHK_business_settings_tax_rate" CHECK (
                    "tax_rate_percent" >= 0
                    AND "tax_rate_percent" <= 100
                ),
                CONSTRAINT "CHK_business_settings_single_row" CHECK ("id" = 1),
                CONSTRAINT "PK_be550d64549bda4778cf6f9e0df" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            INSERT INTO "business_settings" ("id", "tax_rate_percent") VALUES (1, 0)
        `);
    await queryRunner.query(`
            ALTER TABLE "users"
            ADD CONSTRAINT "CHK_users_cashier_has_branch" CHECK (
                    "role" = 'Owner'
                    OR "branch_id" IS NOT NULL
                )
        `);
    await queryRunner.query(`
            ALTER TABLE "users"
            ADD CONSTRAINT "FK_5a58f726a41264c8b3e86d4a1de" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "users" DROP CONSTRAINT "FK_5a58f726a41264c8b3e86d4a1de"
        `);
    await queryRunner.query(`
            ALTER TABLE "users" DROP CONSTRAINT "CHK_users_cashier_has_branch"
        `);
    await queryRunner.query(`
            DROP TABLE "business_settings"
        `);
    await queryRunner.query(`
            DROP TABLE "branches"
        `);
  }
}
