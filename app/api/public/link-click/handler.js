import {NextResponse} from 'next/server';
import {incrementLinkClick} from '@/lib/cms/content-service';

export const runtime = 'nodejs';

export async function POST(request) {
  try {
    const body = await request.json();
    const href = await incrementLinkClick(body?.id);
    if (!href) return NextResponse.json({ok: false}, {status: 404});
    return NextResponse.json({ok: true, href});
  } catch {
    return NextResponse.json({ok: false}, {status: 400});
  }
}
