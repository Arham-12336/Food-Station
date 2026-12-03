import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddMenuAndTables1796247188304 implements MigrationInterface {
  name = 'AddMenuAndTables1796247188304';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TABLE "menu_categories" (
                "id" uuid NOT NULL DEFAULT gen_random_uuid(),
                "name" character varying(60) NOT NULL,
                "sort_order" integer NOT NULL DEFAULT '0',
                "is_active" boolean NOT NULL DEFAULT true,
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "UQ_30e8482d17959bb79ead70da22d" UNIQUE ("name"),
                CONSTRAINT "PK_124ae987900336f983881cb04e6" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE TYPE "public"."pricing_unit" AS ENUM('Piece', 'Kg')
        `);
    await queryRunner.query(`
            CREATE TABLE "menu_items" (
                "id" uuid NOT NULL DEFAULT gen_random_uuid(),
                "category_id" uuid NOT NULL,
                "name" character varying(100) NOT NULL,
                "pricing_unit" "public"."pricing_unit" NOT NULL,
                "price" numeric(12, 2) NOT NULL,
                "is_active" boolean NOT NULL DEFAULT true,
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "UQ_menu_items_category_name" UNIQUE ("category_id", "name"),
                CONSTRAINT "CHK_menu_items_price_positive" CHECK ("price" > 0),
                CONSTRAINT "PK_57e6188f929e5dc6919168620c8" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE TABLE "dining_tables" (
                "id" uuid NOT NULL DEFAULT gen_random_uuid(),
                "branch_id" uuid NOT NULL,
                "name" character varying(30) NOT NULL,
                "is_active" boolean NOT NULL DEFAULT true,
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "UQ_dining_tables_branch_name" UNIQUE ("branch_id", "name"),
                CONSTRAINT "PK_30bc22c71f39a9d32b7f7617757" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            ALTER TABLE "menu_items"
            ADD CONSTRAINT "FK_20cff56c44dd4fe52d5aa2b96f8" FOREIGN KEY ("category_id") REFERENCES "menu_categories"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "dining_tables"
            ADD CONSTRAINT "FK_779bd59c54d386785831c92f9e2" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "dining_tables" DROP CONSTRAINT "FK_779bd59c54d386785831c92f9e2"
        `);
    await queryRunner.query(`
            ALTER TABLE "menu_items" DROP CONSTRAINT "FK_20cff56c44dd4fe52d5aa2b96f8"
        `);
    await queryRunner.query(`
            DROP TABLE "dining_tables"
        `);
    await queryRunner.query(`
            DROP TABLE "menu_items"
        `);
    await queryRunner.query(`
            DROP TYPE "public"."pricing_unit"
        `);
    await queryRunner.query(`
            DROP TABLE "menu_categories"
        `);
  }
}
