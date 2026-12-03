import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddOrders1796288695679 implements MigrationInterface {
  name = 'AddOrders1796288695679';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TABLE "customers" (
                "id" uuid NOT NULL DEFAULT gen_random_uuid(),
                "phone" character varying(20) NOT NULL,
                "name" character varying(100) NOT NULL,
                "address" character varying(255) NOT NULL,
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "UQ_88acd889fbe17d0e16cc4bc9174" UNIQUE ("phone"),
                CONSTRAINT "PK_133ec679a801fab5e070f73d3ea" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE TABLE "order_counters" (
                "branch_id" uuid NOT NULL,
                "business_date" date NOT NULL,
                "last_number" integer NOT NULL,
                CONSTRAINT "PK_2c915884d0167a9e9b83d6ccaf1" PRIMARY KEY ("branch_id", "business_date")
            )
        `);
    await queryRunner.query(`
            CREATE TYPE "public"."order_type" AS ENUM('DineIn', 'Takeaway', 'Delivery')
        `);
    await queryRunner.query(`
            CREATE TYPE "public"."order_status" AS ENUM('Open', 'Paid', 'Cancelled')
        `);
    await queryRunner.query(`
            CREATE TYPE "public"."discount_kind" AS ENUM('Percent', 'Amount')
        `);
    await queryRunner.query(`
            CREATE TYPE "public"."payment_method" AS ENUM('Cash', 'Card')
        `);
    await queryRunner.query(`
            CREATE TABLE "orders" (
                "id" uuid NOT NULL DEFAULT gen_random_uuid(),
                "branch_id" uuid NOT NULL,
                "order_number" integer NOT NULL,
                "business_date" date NOT NULL,
                "type" "public"."order_type" NOT NULL,
                "status" "public"."order_status" NOT NULL DEFAULT 'Open',
                "table_id" uuid,
                "customer_id" uuid,
                "customer_phone" character varying(20),
                "customer_name" character varying(100),
                "delivery_address" character varying(255),
                "bill_discount_kind" "public"."discount_kind",
                "bill_discount_value" numeric(12, 2),
                "delivery_charge" numeric(12, 2) NOT NULL DEFAULT '0',
                "subtotal" numeric(12, 2) NOT NULL DEFAULT '0',
                "bill_discount_amount" numeric(12, 2) NOT NULL DEFAULT '0',
                "tax_rate_percent" numeric(5, 2) NOT NULL,
                "tax_amount" numeric(12, 2) NOT NULL DEFAULT '0',
                "rounding_adjustment" numeric(12, 2) NOT NULL DEFAULT '0',
                "total" numeric(12, 2) NOT NULL DEFAULT '0',
                "payment_method" "public"."payment_method",
                "amount_received" numeric(12, 2),
                "change_given" numeric(12, 2),
                "created_by_id" uuid NOT NULL,
                "paid_shift_id" uuid,
                "paid_at" TIMESTAMP WITH TIME ZONE,
                "cancelled_by_id" uuid,
                "cancelled_at" TIMESTAMP WITH TIME ZONE,
                "cancel_reason" character varying(255),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "UQ_orders_branch_day_number" UNIQUE ("branch_id", "business_date", "order_number"),
                CONSTRAINT "PK_710e2d4957aa5878dfe94e4ac2f" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_orders_branch_status" ON "orders" ("branch_id", "status")
        `);
    await queryRunner.query(`
            CREATE UNIQUE INDEX "UQ_orders_one_open_per_table" ON "orders" ("table_id")
            WHERE "status" = 'Open'
        `);
    await queryRunner.query(`
            CREATE TABLE "order_items" (
                "id" uuid NOT NULL DEFAULT gen_random_uuid(),
                "order_id" uuid NOT NULL,
                "line_number" integer NOT NULL,
                "menu_item_id" uuid NOT NULL,
                "item_name" character varying(100) NOT NULL,
                "pricing_unit" "public"."pricing_unit" NOT NULL,
                "unit_price" numeric(12, 2) NOT NULL,
                "quantity" numeric(10, 3) NOT NULL,
                "discount_kind" "public"."discount_kind",
                "discount_value" numeric(12, 2),
                "gross_amount" numeric(12, 2) NOT NULL DEFAULT '0',
                "discount_amount" numeric(12, 2) NOT NULL DEFAULT '0',
                "line_total" numeric(12, 2) NOT NULL DEFAULT '0',
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "UQ_order_items_order_line" UNIQUE ("order_id", "line_number"),
                CONSTRAINT "PK_005269d8574e6fac0493715c308" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            ALTER TABLE "order_counters"
            ADD CONSTRAINT "FK_b9a9d5f993273884d48ced34799" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "orders"
            ADD CONSTRAINT "FK_17b723da2c12837f4bc21e33398" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "orders"
            ADD CONSTRAINT "FK_3d36410e89a795172fa6e0dd968" FOREIGN KEY ("table_id") REFERENCES "dining_tables"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "orders"
            ADD CONSTRAINT "FK_772d0ce0473ac2ccfa26060dbe9" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "orders"
            ADD CONSTRAINT "FK_f93cc7892226abb9c88e7131381" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "orders"
            ADD CONSTRAINT "FK_ed4fcfd0788e70cc887eb7dc009" FOREIGN KEY ("paid_shift_id") REFERENCES "shifts"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "orders"
            ADD CONSTRAINT "FK_2cc05592859eba0cf60c44b80d3" FOREIGN KEY ("cancelled_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "order_items"
            ADD CONSTRAINT "FK_145532db85752b29c57d2b7b1f1" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "order_items"
            ADD CONSTRAINT "FK_e462517174f561ece2916701c0a" FOREIGN KEY ("menu_item_id") REFERENCES "menu_items"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "order_items" DROP CONSTRAINT "FK_e462517174f561ece2916701c0a"
        `);
    await queryRunner.query(`
            ALTER TABLE "order_items" DROP CONSTRAINT "FK_145532db85752b29c57d2b7b1f1"
        `);
    await queryRunner.query(`
            ALTER TABLE "orders" DROP CONSTRAINT "FK_2cc05592859eba0cf60c44b80d3"
        `);
    await queryRunner.query(`
            ALTER TABLE "orders" DROP CONSTRAINT "FK_ed4fcfd0788e70cc887eb7dc009"
        `);
    await queryRunner.query(`
            ALTER TABLE "orders" DROP CONSTRAINT "FK_f93cc7892226abb9c88e7131381"
        `);
    await queryRunner.query(`
            ALTER TABLE "orders" DROP CONSTRAINT "FK_772d0ce0473ac2ccfa26060dbe9"
        `);
    await queryRunner.query(`
            ALTER TABLE "orders" DROP CONSTRAINT "FK_3d36410e89a795172fa6e0dd968"
        `);
    await queryRunner.query(`
            ALTER TABLE "orders" DROP CONSTRAINT "FK_17b723da2c12837f4bc21e33398"
        `);
    await queryRunner.query(`
            ALTER TABLE "order_counters" DROP CONSTRAINT "FK_b9a9d5f993273884d48ced34799"
        `);
    await queryRunner.query(`
            DROP TABLE "order_items"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."UQ_orders_one_open_per_table"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_orders_branch_status"
        `);
    await queryRunner.query(`
            DROP TABLE "orders"
        `);
    await queryRunner.query(`
            DROP TYPE "public"."payment_method"
        `);
    await queryRunner.query(`
            DROP TYPE "public"."discount_kind"
        `);
    await queryRunner.query(`
            DROP TYPE "public"."order_status"
        `);
    await queryRunner.query(`
            DROP TYPE "public"."order_type"
        `);
    await queryRunner.query(`
            DROP TABLE "order_counters"
        `);
    await queryRunner.query(`
            DROP TABLE "customers"
        `);
  }
}
