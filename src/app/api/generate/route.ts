import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { enqueue } from '@/lib/queue';
import { callGenerationProvider } from '@/lib/providers';

export async function POST(req: NextRequest) {
  const body = await req.json();

  const video = await prisma.video.create({
    data: {
      userId: body.userId ?? 'demo-user',
      prompt: body.prompt,
      mode: body.mode,
      status: 'queued',
      duration: body.duration,
      aspectRatio: body.aspectRatio,
      quality: body.quality,
      cameraPreset: body.cameraPreset,
      inputImageUrl: body.inputImageUrl,
      styleImageUrl: body.styleImageUrl
    }
  });

  enqueue({
    id: video.id,
    run: async () => {
      await prisma.video.update({ where: { id: video.id }, data: { status: 'processing', progress: 25 } });
      const output = await callGenerationProvider({
        prompt: body.prompt,
        image: body.inputImageUrl,
        style: body.styleImageUrl,
        duration: body.duration,
        aspect_ratio: body.aspectRatio,
        quality: body.quality,
        camera: body.cameraPreset
      });

      await prisma.video.update({
        where: { id: video.id },
        data: {
          status: 'completed',
          progress: 100,
          outputUrl: output.video_url ?? output.url,
          thumbnailUrl: output.thumbnail_url ?? output.preview
        }
      });
    }
  });

  return NextResponse.json({ id: video.id, status: 'queued' });
}
