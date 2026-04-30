import { pgTable, uuid, varchar, text, integer, timestamp, boolean } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id:        varchar('id', { length: 255 }).primaryKey(),
  email:     varchar('email', { length: 255 }).notNull().unique(),
  name:      varchar('name', { length: 255 }),
  createdAt: timestamp('created_at').defaultNow(),
});

export const projects = pgTable('projects', {
  id:            uuid('id').defaultRandom().primaryKey(),
  title:         varchar('title', { length: 255 }).notNull(),
  description:  text('description'),
  ownerId:      varchar('owner_id', { length: 255 }).notNull(),
  status:        varchar('status', { length: 50 })
                    .default('recruiting').notNull(),
  visibility:    varchar('visibility', { length: 20 })
                    .default('public').notNull(),
  techStack:     text('tech_stack').array(),
  repositoryUrl: varchar('repository_url', { length: 500 }),
  maxMembers:    integer('max_members').default(5),
  createdAt:     timestamp('created_at').defaultNow().notNull(),
  updatedAt:     timestamp('updated_at').defaultNow().notNull(),
});