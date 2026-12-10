import { pgTable, serial, varchar, text, timestamp } from 'drizzle-orm/pg-core';
export const inquiries = pgTable('inquiries', {
  id: serial('id').primaryKey(),
  name: varchar('name',{length:160}).notNull(),
  email: varchar('email',{length:255}).notNull(),
  phone: varchar('phone',{length:60}),
  topic: varchar('topic',{length:160}).notNull(),
  country: varchar('country',{length:100}).notNull(),
  message: text('message').notNull(),
  createdAt: timestamp('created_at',{withTimezone:true}).defaultNow().notNull(),
});
