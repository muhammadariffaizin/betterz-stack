import { asc, eq } from 'drizzle-orm';
import { todo } from '@/lib/db/schema/todo';
import { protectedProcedure } from '@/lib/orpc';

/** The caller's own todos. */
export const getTodos = protectedProcedure.handler(async ({ context }) => {
  return await context.db
    .select()
    .from(todo)
    .where(eq(todo.userId, context.session.user.id))
    .orderBy(asc(todo.id));
});
