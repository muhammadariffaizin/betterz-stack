import { boolean, pgTable, text, uuid } from 'drizzle-orm/pg-core';
import { user } from './auth';
import { generateUUID } from './utils';

export const todo = pgTable('todo', {
  id: uuid('id').primaryKey().$defaultFn(generateUUID),
  // Every todo belongs to one user, and every query filters on it.
  userId: uuid('user_id')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  text: text('text').notNull(),
  completed: boolean('completed').default(false).notNull(),
});
