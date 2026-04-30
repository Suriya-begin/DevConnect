import { z } from 'zod';

export const createProjectSchema = z.object({
  title:        z.string().min(3, 'Title must be at least 3 chars')
                           .max(100),
  description:  z.string().min(10, 'Add a brief description')
                           .max(1000),
  status:       z.enum(['active', 'recruiting', 'archived'])
                 .default('recruiting'),
  visibility:   z.enum(['public', 'private']).default('public'),
  techStack:    z.array(z.string()).min(1, 'Add at least one tech'),
  repositoryUrl:z.string().url().optional().or(z.literal('')),
  maxMembers:   z.number().min(2).max(20).default(5),
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>;