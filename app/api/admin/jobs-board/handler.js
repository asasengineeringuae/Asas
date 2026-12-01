import {NextResponse} from 'next/server';
import {requireAdmin} from '@/lib/cms/auth';
import {writeAudit} from '@/lib/cms/audit';
import {PERMS} from '@/lib/cms/permissions';
import {
  getJobsBoardConfig,
  saveJobsBoardConfig,
  syncJobsBoard,
} from '@/lib/cms/jobs-board';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function cronAuthorized(request) {
  const secret = process.env.JOBS_BOARD_SYNC_SECRET || '';
  if (!secret) return false;
  const header = request.headers.get('x-jobs-sync-secret') || '';
  const query = new URL(request.url).searchParams.get('secret') || '';
  return header === secret || query === secret;
}

export async function GET(request) {
  try {
    if (!cronAuthorized(request)) {
      await requireAdmin(PERMS.CAREERS_READ);
    }
    const config = await getJobsBoardConfig();
    const sync = new URL(request.url).searchParams.get('sync');
    if (sync === '1' && cronAuthorized(request)) {
      const result = await syncJobsBoard();
      return NextResponse.json(result);
    }
    return NextResponse.json({config});
  } catch (error) {
    return NextResponse.json({error: error.message || 'Unauthorized'}, {status: error.status || 401});
  }
}

export async function POST(request) {
  try {
    const session = await requireAdmin(PERMS.CAREERS_WRITE);
    const body = await request.json().catch(() => ({}));
    const action = String(body.action || 'save');

    if (action === 'sync') {
      if (body.config) await saveJobsBoardConfig(body.config);
      const result = await syncJobsBoard();
      await writeAudit({
        actorId: session.user?.id,
        actorEmail: session.user?.email,
        action: 'jobs.sync',
        entity: 'jobs_board',
        entityId: result.provider,
        meta: {count: result.count, created: result.created, updated: result.updated, closed: result.closed},
      });
      return NextResponse.json(result);
    }

    const config = await saveJobsBoardConfig(body.config || body);
    await writeAudit({
      actorId: session.user?.id,
      actorEmail: session.user?.email,
      action: 'jobs.board.save',
      entity: 'jobs_board',
      entityId: config.provider,
    });
    return NextResponse.json({config});
  } catch (error) {
    try {
      await saveJobsBoardConfig({lastSyncError: error.message || 'Sync failed'});
    } catch {
      /* ignore */
    }
    return NextResponse.json({error: error.message || 'Save failed'}, {status: error.status || 500});
  }
}
