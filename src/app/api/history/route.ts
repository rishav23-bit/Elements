import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const videos = await prisma.video.findMany({ orderBy: { createdAt: 'desc' }, take: 30 });
  return NextResponse.json(videos);
}
