import { z } from 'zod';

export const createProjectSchema = z.object({
  title:        z.string().min(3, 'Title must be at least 3 chars')
                           .max(100),
  description:  z.string().min(10, 'Add a brief description')
                           .max(1000),
  status:       z.enum(['active', 'recruiting', 'archived'])
                 .default('recruiting'),
  visibility:   z.enum(['public', 'private']).default('public'),
  techStack:    z.array(z.string()).optional().default([]),
  repositoryUrl:z.string().url().optional().or(z.literal('')),
  maxMembers:   z.coerce.number().min(2).max(20).default(5),
});

// For forms, we want the "input" type (fields may be omitted when defaults exist).
export type CreateProjectInput = z.input<typeof createProjectSchema>;
export type CreateProjectData = z.output<typeof createProjectSchema>;