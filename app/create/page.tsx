'use client';

import { useForm }               from 'react-hook-form';
import { zodResolver }           from '@hookform/resolvers/zod';
import { createProjectSchema, CreateProjectInput } from '@/lib/validations/project';
import { createProject }         from '@/actions/project.actions';
import { useRouter }             from 'next/navigation';
import { useState }              from 'react';

export default function CreateProjectPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } =
    useForm<CreateProjectInput>({
      resolver: zodResolver(createProjectSchema),
      defaultValues: { status: 'recruiting', visibility: 'public', maxMembers: 5 },
    });

  const onSubmit = async (data: CreateProjectInput) => {
    setLoading(true);
    // Temp ownerId — replace with Clerk userId later
    const result = await createProject('temp-user-id', data);
    setLoading(false);
    if (result.success) router.push(`/projects/${result.project.id}`);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div>
        <label>Project Title</label>
        <input {...register('title')} placeholder="My Awesome Project" />
        {errors.title && <p>{errors.title.message}</p>}
      </div>

      <div>
        <label>Description</label>
        <textarea {...register('description')} rows={4} />
        {errors.description && <p>{errors.description.message}</p>}
      </div>

      <button type="submit" disabled={loading}>
        {loading ? 'Creating...' : 'Create Project'}
      </button>
    </form>
  );
}