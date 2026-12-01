import { isTopic, pickIdea, TOPICS } from '@/lib/ideas';

// GET /api/ideas?topic=dinner|kids|seasonal&month=1-12&exclude=<idea id>
// `month` is required for `seasonal`. `exclude` is the idea on screen, so the next one is different.
export function GET(request: Request) {
  const params = new URL(request.url).searchParams;

  const topic = params.get('topic');
  if (!isTopic(topic)) {
    return Response.json({ error: `topic must be one of: ${TOPICS.join(', ')}` }, { status: 400 });
  }

  const monthParam = params.get('month');
  const month = Number(monthParam);
  if (topic === 'seasonal' || monthParam !== null) {
    if (!Number.isInteger(month) || month < 1 || month > 12) {
      return Response.json({ error: 'month must be a whole number from 1 to 12' }, { status: 400 });
    }
  }

  const idea = pickIdea(topic, month, params.get('exclude'));
  if (!idea) {
    return Response.json({ error: 'No ideas for this topic' }, { status: 404 });
  }

  return Response.json(idea, { headers: { 'Cache-Control': 'no-store' } });
}
