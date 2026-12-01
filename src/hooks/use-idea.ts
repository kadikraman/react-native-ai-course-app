import { useRef, useState } from 'react';

import type { Idea, Topic } from '@/lib/ideas';

export type IdeaState =
  | { status: 'idle' }
  | { status: 'loading'; topic: Topic; previous?: Idea }
  | { status: 'ready'; topic: Topic; idea: Idea }
  // `retryAfterSeconds` is set when the route refused the request because of a rate limit.
  | { status: 'error'; topic: Topic; previous?: Idea; retryAfterSeconds?: number };

function currentIdea(state: IdeaState): Idea | undefined {
  if (state.status === 'ready') return state.idea;
  if (state.status === 'loading' || state.status === 'error') return state.previous;
  return undefined;
}

/** The wait time of a 429 response, from the JSON body or the Retry-After header. */
async function readRetryAfter(response: Response): Promise<number> {
  try {
    const body: { retryAfterSeconds?: unknown } = await response.json();
    if (typeof body.retryAfterSeconds === 'number') return Math.max(1, body.retryAfterSeconds);
  } catch {
    // The body is not JSON. Use the header.
  }
  const header = Number(response.headers.get('Retry-After'));
  return Number.isFinite(header) && header > 0 ? header : 1;
}

/** Gets one idea at a time from `/api/ideas`. A response for an older request is ignored. */
export function useIdea() {
  const [state, setState] = useState<IdeaState>({ status: 'idle' });
  const latestRequest = useRef(0);

  async function load(topic: Topic) {
    const request = ++latestRequest.current;
    // Exclude the idea on screen only when it is for the same topic.
    const shown = currentIdea(state);
    const previous = shown?.topic === topic ? shown : undefined;
    setState({ status: 'loading', topic, previous });

    const params = new URLSearchParams({ topic, month: String(new Date().getMonth() + 1) });
    if (previous) params.set('exclude', previous.id);

    try {
      // A relative URL goes to the dev server in development.
      const response = await fetch(`/api/ideas?${params}`);
      if (response.status === 429) {
        const retryAfterSeconds = await readRetryAfter(response);
        if (request !== latestRequest.current) return;
        setState({ status: 'error', topic, previous, retryAfterSeconds });
        return;
      }
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const idea: Idea = await response.json();
      if (request !== latestRequest.current) return;
      setState({ status: 'ready', topic, idea });
    } catch (error) {
      if (request !== latestRequest.current) return;
      console.warn('Could not get an idea', error);
      setState({ status: 'error', topic, previous });
    }
  }

  return { state, load };
}
