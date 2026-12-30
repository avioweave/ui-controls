// @vitest-environment node
import { describe, expect, it } from 'vitest';

import * as barrel from './index.ts';
import * as audioSettings from './audio-settings.tsx';
import * as audioTransport from './audio-transport.tsx';
import * as nowPlayingCard from './now-playing-card.tsx';
import * as useSharedGameAudioSettings from './use-shared-game-audio-settings.ts';

describe('audio exports', () => {
  it('re-exports every runtime member of its modules', () => {
    const names = [
      ...Object.keys(audioSettings),
      ...Object.keys(audioTransport),
      ...Object.keys(nowPlayingCard),
      ...Object.keys(useSharedGameAudioSettings),
    ];

    expect(names.length).toBeGreaterThan(0);
    for (const name of names) {
      expect(barrel).toHaveProperty(name);
    }
  });
});
