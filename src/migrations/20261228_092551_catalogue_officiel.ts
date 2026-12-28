import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_formations_langues" AS ENUM('fr', 'en');
  CREATE TYPE "public"."enum_formations_partie" AS ENUM('reglementaire', 'metiers');
  CREATE TYPE "public"."enum__formations_v_version_langues" AS ENUM('fr', 'en');
  CREATE TYPE "public"."enum__formations_v_version_partie" AS ENUM('reglementaire', 'metiers');
  CREATE TABLE "formations_langues" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_formations_langues",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "formations_modules" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"titre" varchar,
  	"contenu" varchar
  );
  
  CREATE TABLE "_formations_v_version_langues" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum__formations_v_version_langues",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "_formations_v_version_modules" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"titre" varchar,
  	"contenu" varchar,
  	"_uuid" varchar
  );
  
  ALTER TABLE "formations" ADD COLUMN "reference" varchar;
  ALTER TABLE "formations" ADD COLUMN "partie" "enum_formations_partie";
  ALTER TABLE "formations" ADD COLUMN "a_completer" varchar;
  ALTER TABLE "formations_locales" ADD COLUMN "certificat" varchar;
  ALTER TABLE "formations_locales" ADD COLUMN "recyclage" varchar;
  ALTER TABLE "formations_locales" ADD COLUMN "reference_reglementaire" varchar;
  ALTER TABLE "_formations_v" ADD COLUMN "version_reference" varchar;
  ALTER TABLE "_formations_v" ADD COLUMN "version_partie" "enum__formations_v_version_partie";
  ALTER TABLE "_formations_v" ADD COLUMN "version_a_completer" varchar;
  ALTER TABLE "_formations_v_locales" ADD COLUMN "version_certificat" varchar;
  ALTER TABLE "_formations_v_locales" ADD COLUMN "version_recyclage" varchar;
  ALTER TABLE "_formations_v_locales" ADD COLUMN "version_reference_reglementaire" varchar;
  ALTER TABLE "formations_langues" ADD CONSTRAINT "formations_langues_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."formations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "formations_modules" ADD CONSTRAINT "formations_modules_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."formations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_formations_v_version_langues" ADD CONSTRAINT "_formations_v_version_langues_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_formations_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_formations_v_version_modules" ADD CONSTRAINT "_formations_v_version_modules_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_formations_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "formations_langues_order_idx" ON "formations_langues" USING btree ("order");
  CREATE INDEX "formations_langues_parent_idx" ON "formations_langues" USING btree ("parent_id");
  CREATE INDEX "formations_modules_order_idx" ON "formations_modules" USING btree ("_order");
  CREATE INDEX "formations_modules_parent_id_idx" ON "formations_modules" USING btree ("_parent_id");
  CREATE INDEX "formations_modules_locale_idx" ON "formations_modules" USING btree ("_locale");
  CREATE INDEX "_formations_v_version_langues_order_idx" ON "_formations_v_version_langues" USING btree ("order");
  CREATE INDEX "_formations_v_version_langues_parent_idx" ON "_formations_v_version_langues" USING btree ("parent_id");
  CREATE INDEX "_formations_v_version_modules_order_idx" ON "_formations_v_version_modules" USING btree ("_order");
  CREATE INDEX "_formations_v_version_modules_parent_id_idx" ON "_formations_v_version_modules" USING btree ("_parent_id");
  CREATE INDEX "_formations_v_version_modules_locale_idx" ON "_formations_v_version_modules" USING btree ("_locale");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "formations_langues" CASCADE;
  DROP TABLE "formations_modules" CASCADE;
  DROP TABLE "_formations_v_version_langues" CASCADE;
  DROP TABLE "_formations_v_version_modules" CASCADE;
  ALTER TABLE "formations" DROP COLUMN "reference";
  ALTER TABLE "formations" DROP COLUMN "partie";
  ALTER TABLE "formations" DROP COLUMN "a_completer";
  ALTER TABLE "formations_locales" DROP COLUMN "certificat";
  ALTER TABLE "formations_locales" DROP COLUMN "recyclage";
  ALTER TABLE "formations_locales" DROP COLUMN "reference_reglementaire";
  ALTER TABLE "_formations_v" DROP COLUMN "version_reference";
  ALTER TABLE "_formations_v" DROP COLUMN "version_partie";
  ALTER TABLE "_formations_v" DROP COLUMN "version_a_completer";
  ALTER TABLE "_formations_v_locales" DROP COLUMN "version_certificat";
  ALTER TABLE "_formations_v_locales" DROP COLUMN "version_recyclage";
  ALTER TABLE "_formations_v_locales" DROP COLUMN "version_reference_reglementaire";
  DROP TYPE "public"."enum_formations_langues";
  DROP TYPE "public"."enum_formations_partie";
  DROP TYPE "public"."enum__formations_v_version_langues";
  DROP TYPE "public"."enum__formations_v_version_partie";`)
}
