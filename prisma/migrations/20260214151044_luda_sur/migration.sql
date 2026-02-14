/*
  Warnings:

  - A unique constraint covering the columns `[slug]` on the table `services` will be added. If there are existing duplicate values, this will fail.

*/
-- DropForeignKey
ALTER TABLE "bookings" DROP CONSTRAINT "bookings_contact_id_fkey";

-- AlterTable
ALTER TABLE "alerts" ADD COLUMN     "entity_id" TEXT,
ADD COLUMN     "entity_type" VARCHAR(50);

-- AlterTable
ALTER TABLE "bookings" ADD COLUMN     "guest_email" TEXT,
ADD COLUMN     "guest_name" TEXT,
ADD COLUMN     "guest_phone" TEXT,
ALTER COLUMN "contact_id" DROP NOT NULL;

-- AlterTable
ALTER TABLE "conversations" ADD COLUMN     "automation_paused_at" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "form_submissions" ADD COLUMN     "booking_id" TEXT;

-- AlterTable
ALTER TABLE "services" ADD COLUMN     "availability" JSONB,
ADD COLUMN     "buffer_min" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "description" TEXT,
ADD COLUMN     "location" VARCHAR(500),
ADD COLUMN     "slug" VARCHAR(255);

-- AlterTable
ALTER TABLE "staff_members" ADD COLUMN     "permissions_json" JSONB;

-- AlterTable
ALTER TABLE "workspaces" ADD COLUMN     "address" VARCHAR(500),
ADD COLUMN     "contact_email" VARCHAR(255),
ADD COLUMN     "email_config" JSONB,
ADD COLUMN     "email_enabled" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "is_active" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "sms_config" JSONB,
ADD COLUMN     "sms_enabled" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "timezone" VARCHAR(100);

-- CreateTable
CREATE TABLE "service_form_templates" (
    "service_id" TEXT NOT NULL,
    "form_template_id" TEXT NOT NULL,

    CONSTRAINT "service_form_templates_pkey" PRIMARY KEY ("service_id","form_template_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "services_slug_key" ON "services"("slug");

-- AddForeignKey
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_contact_id_fkey" FOREIGN KEY ("contact_id") REFERENCES "contacts"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "service_form_templates" ADD CONSTRAINT "service_form_templates_service_id_fkey" FOREIGN KEY ("service_id") REFERENCES "services"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "service_form_templates" ADD CONSTRAINT "service_form_templates_form_template_id_fkey" FOREIGN KEY ("form_template_id") REFERENCES "form_templates"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "form_submissions" ADD CONSTRAINT "form_submissions_booking_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE SET NULL ON UPDATE CASCADE;
