'use client';

import { useState } from "react";
import { toast } from "sonner";
import { uploadProjectFile, deleteProjectFile } from "@/actions/repository.actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type FileData = {
  id: string;
  name: string;
  content: string | null;
  size: number | null;
  updatedAt: Date;
};

export default function RepoClientUI({
  projectId,
  initialFiles,
  canUpload,
}: {
  projectId: string;
  initialFiles: FileData[];
  canUpload: boolean | null;
}) {
  const [files, setFiles] = useState<FileData[]>(initialFiles);
  const [activeFile, setActiveFile] = useState<FileData | null>(null);
  
  // Upload State
  const [isUploading, setIsUploading] = useState(false);
  const [newFileName, setNewFileName] = useState("");
  const [newFileContent, setNewFileContent] = useState("");
  const [showUploadForm, setShowUploadForm] = useState(false);

  const handleUpload = async () => {
    if (!newFileName.trim()) {
      toast.error("File name is required.");
      return;
    }
    
    setIsUploading(true);
    const res = await uploadProjectFile(projectId, newFileName, newFileContent);
    setIsUploading(false);

    if (res.success && res.file) {
      toast.success("File uploaded successfully");
      setShowUploadForm(false);
      setNewFileName("");
      setNewFileContent("");
      // Update local state
      setFiles(prev => {
        const existing = prev.findIndex(f => f.name === res.file.name);
        if (existing >= 0) {
          const next = [...prev];
          next[existing] = res.file as unknown as FileData;
          return next;
        }
        return [res.file as unknown as FileData, ...prev];
      });
      if (activeFile?.name === res.file.name) {
        setActiveFile(res.file as unknown as FileData);
      }
    } else {
      toast.error("Upload failed", { description: res.error });
    }
  };

  const handleDelete = async (fileId: string) => {
    if (!confirm("Are you sure you want to delete this file?")) return;
    
    const res = await deleteProjectFile(fileId);
    if (res.success) {
      toast.success("File deleted");
      setFiles(prev => prev.filter(f => f.id !== fileId));
      if (activeFile?.id === fileId) setActiveFile(null);
    } else {
      toast.error("Deletion failed", { description: res.error });
    }
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-[70vh]">
      {/* File Explorer */}
      <div className="lg:w-1/3 flex flex-col rounded-3xl border border-black/5 bg-white/60 shadow-lg backdrop-blur-md overflow-hidden">
        <div className="border-b border-black/5 bg-slate-50/50 p-4 flex items-center justify-between">
          <h3 className="font-bold text-slate-800 flex items-center gap-2">
            <svg className="w-4 h-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
            </svg>
            Files
          </h3>
          {canUpload && (
            <Button size="sm" onClick={() => { setShowUploadForm(true); setActiveFile(null); }} variant="secondary" className="h-8 text-xs bg-white">
              + New File
            </Button>
          )}
        </div>
        
        <div className="flex-1 overflow-y-auto p-2">
          {files.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              This repository is empty.
            </div>
          ) : (
            <ul className="space-y-1">
              {files.map(f => (
                <li key={f.id}>
                  <button
                    onClick={() => { setActiveFile(f); setShowUploadForm(false); }}
                    className={`w-full text-left px-3 py-2.5 rounded-xl text-sm flex items-center justify-between group transition-all ${
                      activeFile?.id === f.id ? 'bg-indigo-50 text-indigo-700 font-medium' : 'hover:bg-slate-100/50 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <svg className={`w-4 h-4 shrink-0 ${activeFile?.id === f.id ? 'text-indigo-500' : 'text-slate-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <span className="truncate">{f.name}</span>
                    </div>
                    {canUpload && (
                      <div
                        onClick={(e) => { e.stopPropagation(); handleDelete(f.id); }}
                        className="opacity-0 group-hover:opacity-100 p-1 hover:bg-rose-100 hover:text-rose-600 rounded text-slate-400 transition-all"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </div>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Editor / Viewer */}
      <div className="lg:w-2/3 flex flex-col rounded-3xl border border-black/5 bg-[#0d1117] shadow-2xl overflow-hidden relative group">
        {/* Mock Window Controls */}
        <div className="bg-[#161b22] border-b border-[#30363d] px-4 py-3 flex items-center justify-between">
          <div className="flex space-x-2">
            <div className="w-3 h-3 rounded-full bg-rose-500"></div>
            <div className="w-3 h-3 rounded-full bg-amber-500"></div>
            <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
          </div>
          <div className="text-xs font-mono text-[#8b949e]">
            {showUploadForm ? "New File Upload" : (activeFile ? activeFile.name : "No file selected")}
          </div>
          <div className="text-xs text-[#8b949e]">
            {activeFile ? formatBytes(activeFile.size || 0) : ""}
          </div>
        </div>

        {showUploadForm ? (
          <div className="p-6 flex-1 flex flex-col gap-4 overflow-y-auto">
            <div>
              <label className="block text-xs font-semibold text-[#8b949e] uppercase tracking-wider mb-2">File Name</label>
              <Input
                value={newFileName}
                onChange={e => setNewFileName(e.target.value)}
                placeholder="e.g. index.tsx or README.md"
                className="bg-[#161b22] border-[#30363d] text-[#c9d1d9] focus-visible:ring-indigo-500"
              />
            </div>
            <div className="flex-1 flex flex-col">
              <label className="block text-xs font-semibold text-[#8b949e] uppercase tracking-wider mb-2">File Content</label>
              <textarea
                value={newFileContent}
                onChange={e => setNewFileContent(e.target.value)}
                placeholder="Paste code or text content here..."
                className="flex-1 w-full rounded-xl bg-[#161b22] border border-[#30363d] p-4 text-[#c9d1d9] font-mono text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all resize-none"
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="secondary" onClick={() => setShowUploadForm(false)} className="bg-[#21262d] text-[#c9d1d9] border border-[#30363d] hover:bg-[#30363d]">
                Cancel
              </Button>
              <Button onClick={handleUpload} disabled={isUploading} className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold">
                {isUploading ? "Committing..." : "Commit File"}
              </Button>
            </div>
          </div>
        ) : activeFile ? (
          <div className="flex-1 overflow-auto bg-[#0d1117] p-6 text-sm">
            <pre className="font-mono text-[#c9d1d9] whitespace-pre-wrap break-all leading-relaxed">
              <code>{activeFile.content}</code>
            </pre>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-[#8b949e]">
            <svg className="w-16 h-16 mb-4 opacity-20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
            </svg>
            <p className="font-medium">Select a file to view its contents</p>
          </div>
        )}
      </div>
    </div>
  );
}
