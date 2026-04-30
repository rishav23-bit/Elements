'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useDropzone } from 'react-dropzone';

type VideoRecord = {
  id: string;
  prompt: string;
  status: string;
  progress: number;
  outputUrl?: string;
  thumbnailUrl?: string;
  createdAt: string;
};

const cameraPresets = ['dolly zoom', 'crane shot', 'pan', 'tilt', 'aerial pullback'];

export default function VideoDashboard() {
  const [mode, setMode] = useState<'text' | 'image'>('text');
  const [prompt, setPrompt] = useState('');
  const [duration, setDuration] = useState(5);
  const [aspectRatio, setAspectRatio] = useState('16:9');
  const [quality, setQuality] = useState('high');
  const [cameraPreset, setCameraPreset] = useState(cameraPresets[0]);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [styleFile, setStyleFile] = useState<File | null>(null);
  const [videos, setVideos] = useState<VideoRecord[]>([]);

  const onDrop = useCallback((acceptedFiles: File[]) => setImageFile(acceptedFiles[0]), []);
  const onStyleDrop = useCallback((acceptedFiles: File[]) => setStyleFile(acceptedFiles[0]), []);
  const uploadZone = useDropzone({ onDrop, multiple: false });
  const styleZone = useDropzone({ onDrop: onStyleDrop, multiple: false });

  const loadHistory = useCallback(async () => {
    const res = await fetch('/api/history');
    if (!res.ok) return;
    setVideos(await res.json());
  }, []);

  useEffect(() => {
    void loadHistory();
    const timer = setInterval(() => void loadHistory(), 3000);
    return () => clearInterval(timer);
  }, [loadHistory]);

  const canGenerate = useMemo(() => prompt.trim().length > 0 || imageFile, [prompt, imageFile]);

  async function uploadFile(file: File | null) {
    if (!file) return undefined;
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch('/api/upload', { method: 'POST', body: formData });
    if (!res.ok) throw new Error('Upload failed');
    const data = await res.json();
    return data.url as string;
  }

  async function generate() {
    const inputImageUrl = await uploadFile(imageFile);
    const styleImageUrl = await uploadFile(styleFile);

    await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt,
        mode,
        duration,
        aspectRatio,
        quality,
        cameraPreset,
        inputImageUrl,
        styleImageUrl
      })
    });

    setPrompt('');
    setImageFile(null);
    setStyleFile(null);
    void loadHistory();
  }

  return (
    <main className="mx-auto min-h-screen max-w-7xl p-6">
      <h1 className="text-3xl font-bold">Elements Video Studio</h1>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <section className="rounded-lg bg-card p-4 lg:col-span-2">
          <div className="mb-4 flex gap-2">
            <button onClick={() => setMode('text')} className="rounded bg-accent px-4 py-2">Text-to-Video</button>
            <button onClick={() => setMode('image')} className="rounded bg-slate-700 px-4 py-2">Image-to-Video</button>
          </div>
          <textarea className="h-28 w-full rounded bg-slate-900 p-3" placeholder="Describe your shot..." value={prompt} onChange={(e) => setPrompt(e.target.value)} />
          {mode === 'image' && <div {...uploadZone.getRootProps()} className="mt-4 cursor-pointer rounded border border-dashed border-slate-500 p-8 text-center">{uploadZone.getInputProps()}Drop input image here</div>}
          <div {...styleZone.getRootProps()} className="mt-4 cursor-pointer rounded border border-dashed border-slate-500 p-8 text-center">{styleZone.getInputProps()}Drop style reference image here (optional)</div>
          <button disabled={!canGenerate} onClick={generate} className="mt-4 rounded bg-accent px-4 py-2 disabled:opacity-60">Generate Video</button>
        </section>

        <aside className="rounded-lg bg-card p-4">
          <h2 className="text-xl font-semibold">Settings</h2>
          <label className="mt-3 block">Duration (seconds)</label>
          <input type="range" min={3} max={10} value={duration} onChange={(e) => setDuration(Number(e.target.value))} />
          <div>{duration}s</div>
          <label className="mt-3 block">Aspect Ratio</label>
          <select className="w-full rounded bg-slate-900 p-2" value={aspectRatio} onChange={(e) => setAspectRatio(e.target.value)}>
            <option>16:9</option><option>9:16</option><option>1:1</option>
          </select>
          <label className="mt-3 block">Quality</label>
          <select className="w-full rounded bg-slate-900 p-2" value={quality} onChange={(e) => setQuality(e.target.value)}>
            <option>standard</option><option>high</option><option>ultra</option>
          </select>
          <label className="mt-3 block">Camera Preset</label>
          <select className="w-full rounded bg-slate-900 p-2" value={cameraPreset} onChange={(e) => setCameraPreset(e.target.value)}>
            {cameraPresets.map((preset) => <option key={preset}>{preset}</option>)}
          </select>
        </aside>
      </div>
      <section className="mt-8">
        <h2 className="mb-3 text-2xl">Generation History</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {videos.map((video) => (
            <article key={video.id} className="rounded-lg bg-card p-3">
              <div className="mb-2 text-sm text-slate-300">{new Date(video.createdAt).toLocaleString()}</div>
              <div className="mb-2">{video.prompt}</div>
              <div className="mb-2 text-sm">{video.status} · {video.progress}%</div>
              {video.outputUrl && <video className="w-full rounded" src={video.outputUrl} controls />}
              {video.outputUrl && <a href={video.outputUrl} download className="mt-2 inline-block text-accent">Download</a>}
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
