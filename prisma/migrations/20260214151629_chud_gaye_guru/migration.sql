/*
  Warnings:

  - You are about to drop the column `entity_id` on the `alerts` table. All the data in the column will be lost.
  - You are about to drop the column `entity_type` on the `alerts` table. All the data in the column will be lost.
  - You are about to drop the column `guest_email` on the `bookings` table. All the data in the column will be lost.
  - You are about to drop the column `guest_name` on the `bookings` table. All the data in the column will be lost.
  - You are about to drop the column `guest_phone` on the `bookings` table. All the data in the column will be lost.
  - You are about to drop the column `automation_paused_at` on the `conversations` table. All the data in the column will be lost.
  - You are about to drop the column `booking_id` on the `form_submissions` table. All the data in the column will be lost.
  - You are about to drop the column `availability` on the `services` table. All the data in the column will be lost.
  - You are about to drop the column `buffer_min` on the `services` table. All the data in the column will be lost.
  - You are about to drop the column `description` on the `services` table. All the data in the column will be lost.
  - You are about to drop the column `location` on the `services` table. All the data in the column will be lost.
  - You are about to drop the column `slug` on the `services` table. All the data in the column will be lost.
  - You are about to drop the column `permissions_json` on the `staff_members` table. All the data in the column will be lost.
  - You are about to drop the column `address` on the `workspaces` table. All the data in the column will be lost.
  - You are about to drop the column `contact_email` on the `workspaces` table. All the data in the column will be lost.
  - You are about to drop the column `email_config` on the `workspaces` table. All the data in the column will be lost.
  - You are about to drop the column `email_enabled` on the `workspaces` table. All the data in the column will be lost.
  - You are about to drop the column `is_active` on the `workspaces` table. All the data in the column will be lost.
  - You are about to drop the column `sms_config` on the `workspaces` table. All the data in the column will be lost.
  - You are about to drop the column `sms_enabled` on the `workspaces` table. All the data in the column will be lost.
  - You are about to drop the column `timezone` on the `workspaces` table. All the data in the column will be lost.
  - You are about to drop the `service_form_templates` table. If the table is not empty, all the data it contains will be lost.
  - Made the column `contact_id` on table `bookings` required. This step will fail if there are existing NULL values in that column.

*/
-- DropForeignKey
ALTER TABLE "bookings" DROP CONSTRAINT "bookings_contact_id_fkey";

-- DropForeignKey
ALTER TABLE "form_submissions" DROP CONSTRAINT "form_submissions_booking_id_fkey";

-- DropForeignKey
ALTER TABLE "service_form_templates" DROP CONSTRAINT "service_form_templates_form_template_id_fkey";

-- DropForeignKey
ALTER TABLE "service_form_templates" DROP CONSTRAINT "service_form_templates_service_id_fkey";

-- DropIndex
DROP INDEX "services_slug_key";

-- AlterTable
ALTER TABLE "alerts" DROP COLUMN "entity_id",
DROP COLUMN "entity_type";

-- AlterTable
ALTER TABLE "bookings" DROP COLUMN "guest_email",
DROP COLUMN "guest_name",
DROP COLUMN "guest_phone",
ALTER COLUMN "contact_id" SET NOT NULL;

-- AlterTable
ALTER TABLE "conversations" DROP COLUMN "automation_paused_at";

-- AlterTable
ALTER TABLE "form_submissions" DROP COLUMN "booking_id";

-- AlterTable
ALTER TABLE "services" DROP COLUMN "availability",
DROP COLUMN "buffer_min",
DROP COLUMN "description",
DROP COLUMN "location",
DROP COLUMN "slug";

-- AlterTable
ALTER TABLE "staff_members" DROP COLUMN "permissions_json";

-- AlterTable
ALTER TABLE "workspaces" DROP COLUMN "address",
DROP COLUMN "contact_email",
DROP COLUMN "email_config",
DROP COLUMN "email_enabled",
DROP COLUMN "is_active",
DROP COLUMN "sms_config",
DROP COLUMN "sms_enabled",
DROP COLUMN "timezone";

-- DropTable
DROP TABLE "service_form_templates";

-- AddForeignKey
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_contact_id_fkey" FOREIGN KEY ("contact_id") REFERENCES "contacts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
