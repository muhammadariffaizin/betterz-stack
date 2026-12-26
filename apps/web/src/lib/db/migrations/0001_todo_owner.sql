-- Todos now belong to a user. Existing rows have no owner and were visible
-- to everyone, so they are removed rather than given to someone.
DELETE FROM "todo";--> statement-breakpoint
ALTER TABLE "todo" ADD COLUMN "user_id" uuid NOT NULL;--> statement-breakpoint
ALTER TABLE "todo" ADD CONSTRAINT "todo_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;