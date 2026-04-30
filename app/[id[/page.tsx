import { getProjectById } from '@/actions/project.actions';
import { notFound }       from 'next/navigation';

interface Props { params: { id: string } }

export default async function ProjectDetailPage({ params }: Props) {
  const project = await getProjectById(params.id);
  if (!project) notFound();

  return (
    <main>
      <h1>{project.title}</h1>
      <p>{project.description}</p>
      <div>Status: {project.status}</div>
      <div>
        {project.techStack?.map((t) => <span key={t}>{t}</span>)}
      </div>
      <button>Request to Join</button>
    </main>
  );
}

// Optional: generate static params for SSG
export async function generateMetadata({ params }: Props) {
  const project = await getProjectById(params.id);
  return { title: project?.title ?? 'Project not found' };
}