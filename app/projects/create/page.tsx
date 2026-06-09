'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { createProject } from '@/actions/project.actions';
import { createProjectSchema, CreateProjectInput } from '@/lib/validations/project';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

export default function CreateProjectPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateProjectInput>({
    resolver: zodResolver(createProjectSchema),
    defaultValues: { status: 'recruiting', visibility: 'public', maxMembers: 5, techStack: [] },
  });

  const onSubmit = async (data: CreateProjectInput) => {
    setLoading(true);
    const toastId = toast.loading('Creating your project...');
    const result = await createProject(data);
    setLoading(false);
    if (result.success && result.project) {
      toast.success('Project created successfully!', { id: toastId });
      router.push(`/projects/${result.project.id}`);
    } else {
      toast.error('Failed to create project', { 
        id: toastId, 
        description: typeof result.error === 'string' ? result.error : 'Please check your inputs and try again.' 
      });
    }
  };

  return (
    <main className="mx-auto max-w-7xl p-6 lg:p-10 space-y-10 animate-in">
      <div className="flex items-center justify-between gap-4">
        <Link className="dc-btn-ghost bg-muted/50" href="/projects">
          ← Back to discovery
        </Link>
        <div className="inline-flex items-center gap-2 rounded-full bg-dc-accent/10 px-3 py-1 text-[11px] font-bold tracking-wider text-dc-accent uppercase">
          ✨ New Initiative
        </div>
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-10">
          <header className="space-y-2">
            <h1 className="text-3xl lg:text-5xl font-extrabold tracking-tight">
              Create a Project
            </h1>
            <p className="text-muted-foreground text-sm max-w-xl leading-relaxed">
              Launch your next big idea. A clear title and stack help you find the perfect teammates faster.
            </p>
          </header>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            <div className="dc-card space-y-6 bg-muted/20">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">Project title</label>
                <Input
                  className="h-12 bg-background/50 border-border rounded-xl focus:ring-1 focus:ring-dc-accent/30"
                  {...register('title')}
                  placeholder="e.g. DevConnect — skill mapping engine"
                />
                {errors.title && <p className="text-xs font-medium text-red-500 px-1">{errors.title.message}</p>}
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">Detailed Description</label>
                <Textarea
                  className="min-h-[160px] bg-background/50 border-border rounded-xl focus:ring-1 focus:ring-dc-accent/30 resize-none"
                  {...register('description')}
                  placeholder="What are you building? Who are you looking for? What’s the vision?"
                />
                {errors.description && <p className="text-xs font-medium text-red-500 px-1">{errors.description.message}</p>}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">Visibility</label>
                  <select
                    className="h-12 w-full rounded-xl border border-border bg-background/50 px-4 text-sm font-bold outline-none focus:ring-1 focus:ring-dc-accent/30 appearance-none"
                    {...register('visibility')}
                  >
                    <option value="public">Public (Everyone)</option>
                    <option value="private">Private (Invite Only)</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">Initial Status</label>
                  <select
                    className="h-12 w-full rounded-xl border border-border bg-background/50 px-4 text-sm font-bold outline-none focus:ring-1 focus:ring-dc-accent/30 appearance-none"
                    {...register('status')}
                  >
                    <option value="recruiting">Recruiting Now</option>
                    <option value="active">Active Development</option>
                    <option value="archived">Archived / Demo</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">Max Team Size</label>
                  <Input
                    className="h-12 bg-background/50 border-border rounded-xl"
                    type="number"
                    {...register('maxMembers', { valueAsNumber: true })}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">Repository (GitHub/GitLab)</label>
                  <Input
                    className="h-12 bg-background/50 border-border rounded-xl"
                    {...register('repositoryUrl')}
                    placeholder="https://github.com/..."
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">Tech Stack (comma separated)</label>
                <Input
                  className="h-12 bg-background/50 border-border rounded-xl"
                  placeholder="React, Next.js, Postgres, Tailwind"
                  onChange={(e) => {
                    const raw = e.target.value;
                    const values = raw.split(',').map(s => s.trim()).filter(Boolean);
                    const hidden = document.getElementById('techStackHidden') as HTMLInputElement;
                    if (hidden) hidden.value = JSON.stringify(values);
                  }}
                />
                <input id="techStackHidden" type="hidden" {...register('techStack', { setValueAs: v => {
                  try { return typeof v === 'string' ? JSON.parse(v) : v; } catch { return []; }
                }})} />
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 p-2">
              <p className="text-xs text-muted-foreground max-w-xs">
                By creating this project, you agree to our Community Guidelines and Terms of Service.
              </p>
              <button
                type="submit"
                disabled={loading}
                className="dc-btn-accent px-10 py-4 text-base shadow-xl disabled:opacity-50"
              >
                {loading ? 'Processing...' : 'Launch Project'}
              </button>
            </div>
          </form>
        </div>

        <aside className="space-y-6">
          <div className="dc-card bg-dc-blue/5 border-dc-blue/20 p-8 space-y-6">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <span className="text-dc-blue">💡</span> Success Tips
            </h3>
            <ul className="space-y-4">
              <li className="flex gap-3">
                <div className="h-5 w-5 rounded-full bg-dc-blue/20 flex items-center justify-center text-[10px] font-bold text-dc-blue shrink-0">1</div>
                <p className="text-sm text-zinc-400">Add 3-5 key technologies to help developers find your project in searches.</p>
              </li>
              <li className="flex gap-3">
                <div className="h-5 w-5 rounded-full bg-dc-blue/20 flex items-center justify-center text-[10px] font-bold text-dc-blue shrink-0">2</div>
                <p className="text-sm text-zinc-400">Be specific about the roles you need (e.g. "Looking for a UI/UX wizard").</p>
              </li>
              <li className="flex gap-3">
                <div className="h-5 w-5 rounded-full bg-dc-blue/20 flex items-center justify-center text-[10px] font-bold text-dc-blue shrink-0">3</div>
                <p className="text-sm text-zinc-400">Linking your repository increases trust by 300% in our community.</p>
              </li>
            </ul>
          </div>

          <div className="dc-card bg-dc-violet/5 border-dc-violet/20 p-8">
            <p className="text-xs font-medium text-dc-violet uppercase tracking-widest mb-2">Need help?</p>
            <p className="text-sm text-zinc-400 mb-4">Our community moderators are here to help you refine your project pitch.</p>
            <Link href="/teammates" className="text-xs font-bold text-foreground hover:underline">
              Visit Community Channel →
            </Link>
          </div>
        </aside>
      </div>
    </main>
  );
}
