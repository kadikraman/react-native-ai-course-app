import { useRef, useState } from 'react';

import type { Idea, Topic } from '@/lib/ideas';

export type IdeaState =
  | { status: 'idle' }
  | { status: 'loading'; topic: Topic; previous?: Idea }
  | { status: 'ready'; topic: Topic; idea: Idea }
  | { status: 'error'; topic: Topic; previous?: Idea };

function currentIdea(state: IdeaState): Idea | undefined {
  if (state.status === 'ready') return state.idea;
  if (state.status === 'loading' || state.status === 'error') return state.previous;
  return undefined;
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
