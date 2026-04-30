import { getProjects } from '@/actions/project.actions';
import Link             from 'next/link';

// Server Component — no 'use client' needed
export default async function ProjectsPage() {
  const projects = await getProjects('public');

  return (
    <main>
      <div className="flex justify-between items-center mb-8">
        <h1>Discover Projects</h1>
        <Link href="/projects/create">+ New Project</Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.map((p) => (
          <Link key={p.id} href={`/projects/${p.id}`}>
            <div className="card hover:shadow-md transition-shadow">
              <h2>{p.title}</h2>
              <p>{p.description}</p>
              <div>
                {p.techStack?.map((tech) => <span key={tech}>{tech}</span>)}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}