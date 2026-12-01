import { isTopic, pickIdea, TOPICS } from '@/lib/ideas';
import { clientKey, limitIdeasRequest } from '@/lib/ideas-rate-limit';

// GET /api/ideas?topic=dinner|kids|seasonal&month=1-12&exclude=<idea id>
// `month` is required for `seasonal`. `exclude` is the idea on screen, so the next one is different.
// Each request, also a bad one, counts against the rate limits. A refused request gets 429.
export async function GET(request: Request) {
  let limit;
  try {
    limit = await limitIdeasRequest(clientKey(request));
  } catch (error) {
    // Without the limiter, the route refuses the request instead of running without limits.
    console.error('Rate limit check failed', error);
    return Response.json({ error: 'Rate limit check failed' }, { status: 503 });
  }
  if (!limit.ok) {
    return Response.json(
      { error: 'Too many requests', retryAfterSeconds: limit.retryAfterSeconds },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds) } },
    );
  }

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
