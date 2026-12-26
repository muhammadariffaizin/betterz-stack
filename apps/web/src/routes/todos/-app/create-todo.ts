import { z } from 'zod';
import { todo } from '@/lib/db/schema/todo';
import { protectedProcedure } from '@/lib/orpc';

export const createTodo = protectedProcedure
  .input(z.object({ text: z.string().trim().min(1).max(500) }))
  .handler(async ({ input, context }) => {
    const [newTodo] = await context.db
      .insert(todo)
      .values({ userId: context.session.user.id, text: input.text })
      .returning();
    return newTodo;
  });
