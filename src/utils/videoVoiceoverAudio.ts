export interface TimelineSegment {
  index: number;
  startSec: number;
  endSec: number;
  durationSec: number;
  audioUrl: string | null;
}

export function buildVoiceSyncedTimeline(
  items: Array<{
    shortAudioUrl: string;
    shortAudioDurationSec: number;
    fullAudioUrl: string;
    fullAudioDurationSec: number;
  }>,
  mode: 'highlight' | 'full' | 'silent',
  silentSecPerItem: number
): { segments: TimelineSegment[]; totalDurationSec: number } {
  let cursor = 0;
  const segments: TimelineSegment[] = items.map((item, idx) => {
    let durationSec = silentSecPerItem;
    let audioUrl: string | null = null;

    if (mode === 'highlight') {
      durationSec = Math.max(4, Math.ceil((item.shortAudioDurationSec + 0.65) * 10) / 10);
      audioUrl = item.shortAudioUrl;
    } else if (mode === 'full') {
      durationSec = Math.max(6, Math.ceil((item.fullAudioDurationSec + 0.8) * 10) / 10);
      audioUrl = item.fullAudioUrl;
    }

    const seg: TimelineSegment = {
      index: idx,
      startSec: Math.round(cursor * 100) / 100,
      endSec: Math.round((cursor + durationSec) * 100) / 100,
      durationSec,
      audioUrl,
    };
    cursor += durationSec;
    return seg;
  });

  return {
    segments,
    totalDurationSec: Math.round(cursor * 10) / 10,
  };
}

export function findSegmentAtElapsed(
  segments: TimelineSegment[],
  elapsedSec: number
): { index: number; localSec: number; localPct: number } {
  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    if (elapsedSec < seg.endSec || i === segments.length - 1) {
      const localSec = Math.max(0, elapsedSec - seg.startSec);
      const localPct = Math.min(1, localSec / Math.max(0.1, seg.durationSec));
      return { index: i, localSec, localPct };
    }
  }
  return { index: 0, localSec: 0, localPct: 0 };
}

export async function preloadDecodedVoiceBuffers(
  audioCtx: AudioContext,
  urls: Array<string | null>
): Promise<Array<AudioBuffer | null>> {
  return Promise.all(
    urls.map(async (url) => {
      if (!url) return null;
      try {
        const res = await fetch(url);
        if (!res.ok) return null;
        const arr = await res.arrayBuffer();
        return await audioCtx.decodeAudioData(arr);
      } catch {
        return null;
      }
    })
  );
}
