import { pgTable, uuid, varchar, text, integer, timestamp, primaryKey, index } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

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
  updatedAt:     timestamp('updated_at')
                  .defaultNow()
                  .notNull()
                  .$onUpdate(() => sql`now()`),
}, (t) => ({
  projectsVisibilityIdx: index('projects_visibility_idx').on(t.visibility),
  projectsOwnerIdIdx: index('projects_owner_id_idx').on(t.ownerId),
  projectsCreatedAtIdx: index('projects_created_at_idx').on(t.createdAt),
}));

export const projectMembers = pgTable('project_members', {
  projectId: uuid('project_id').notNull().references(() => projects.id, { onDelete: 'cascade' }),
  userId: varchar('user_id', { length: 255 }).notNull().references(() => users.id, { onDelete: 'cascade' }),
  role: varchar('role', { length: 20 }).notNull().default('member'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (t) => ({
  pk: primaryKey({ columns: [t.projectId, t.userId] }),
  projectMembersProjectIdx: index('project_members_project_idx').on(t.projectId),
  projectMembersUserIdx: index('project_members_user_idx').on(t.userId),
}));

export const joinRequests = pgTable('join_requests', {
  id: uuid('id').defaultRandom().primaryKey(),
  projectId: uuid('project_id')
    .notNull()
    .references(() => projects.id, { onDelete: 'cascade' }),
  requesterId: varchar('requester_id', { length: 255 })
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  message: text('message'),
  status: varchar('status', { length: 20 }).notNull().default('pending'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at')
    .defaultNow()
    .notNull()
    .$onUpdate(() => sql`now()`),
}, (t) => ({
  joinRequestsProjectIdx: index('join_requests_project_idx').on(t.projectId),
  joinRequestsRequesterIdx: index('join_requests_requester_idx').on(t.requesterId),
}));

export const notifications = pgTable('notifications', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: varchar('user_id', { length: 255 })
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  type: varchar('type', { length: 50 }).notNull(),
  title: text('title').notNull(),
  body: text('body'),
  href: text('href'),
  readAt: timestamp('read_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (t) => ({
  notificationsUserIdx: index('notifications_user_idx').on(t.userId),
  notificationsReadAtIdx: index('notifications_read_at_idx').on(t.readAt),
  notificationsCreatedAtIdx: index('notifications_created_at_idx').on(t.createdAt),
}));

export const conversations = pgTable('conversations', {
  id: uuid('id').defaultRandom().primaryKey(),
  projectId: uuid('project_id')
    .notNull()
    .references(() => projects.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (t) => ({
  conversationsProjectIdx: index('conversations_project_idx').on(t.projectId),
}));

export const messages = pgTable('messages', {
  id: uuid('id').defaultRandom().primaryKey(),
  conversationId: uuid('conversation_id')
    .notNull()
    .references(() => conversations.id, { onDelete: 'cascade' }),
  senderId: varchar('sender_id', { length: 255 })
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  body: text('body').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (t) => ({
  messagesConversationIdx: index('messages_conversation_idx').on(t.conversationId),
  messagesCreatedAtIdx: index('messages_created_at_idx').on(t.createdAt),
}));

export const projectFiles = pgTable('project_files', {
  id: uuid('id').defaultRandom().primaryKey(),
  projectId: uuid('project_id')
    .notNull()
    .references(() => projects.id, { onDelete: 'cascade' }),
  uploaderId: varchar('uploader_id', { length: 255 })
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  name: varchar('name', { length: 255 }).notNull(),
  path: varchar('path', { length: 1000 }).notNull().default('/'),
  content: text('content'),
  size: integer('size').default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at')
    .defaultNow()
    .notNull()
    .$onUpdate(() => sql`now()`),
}, (t) => ({
  projectFilesProjectIdx: index('project_files_project_idx').on(t.projectId),
  projectFilesPathIdx: index('project_files_path_idx').on(t.path),
}));

export const pullRequests = pgTable('pull_requests', {
  id: uuid('id').defaultRandom().primaryKey(),
  projectId: uuid('project_id')
    .notNull()
    .references(() => projects.id, { onDelete: 'cascade' }),
  creatorId: varchar('creator_id', { length: 255 })
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description'),
  status: varchar('status', { length: 20 }).notNull().default('open'), // open, closed, merged
  branch: varchar('branch', { length: 255 }).notNull().default('main'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at')
    .defaultNow()
    .notNull()
    .$onUpdate(() => sql`now()`),
}, (t) => ({
  pullRequestsProjectIdx: index('pull_requests_project_idx').on(t.projectId),
  pullRequestsCreatorIdx: index('pull_requests_creator_idx').on(t.creatorId),
}));

export const tasks = pgTable('tasks', {
  id: uuid('id').defaultRandom().primaryKey(),
  projectId: uuid('project_id')
    .notNull()
    .references(() => projects.id, { onDelete: 'cascade' }),
  creatorId: varchar('creator_id', { length: 255 })
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  assigneeId: varchar('assignee_id', { length: 255 })
    .references(() => users.id, { onDelete: 'set null' }),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description'),
  status: varchar('status', { length: 20 }).notNull().default('todo'), // todo, in-progress, done
  priority: varchar('priority', { length: 20 }).notNull().default('medium'),
  dueDate: timestamp('due_date'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at')
    .defaultNow()
    .notNull()
    .$onUpdate(() => sql`now()`),
}, (t) => ({
  tasksProjectIdx: index('tasks_project_idx').on(t.projectId),
  tasksAssigneeIdx: index('tasks_assignee_idx').on(t.assigneeId),
}));
