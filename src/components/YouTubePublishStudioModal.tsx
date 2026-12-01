import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import {
  CHRONICLE_CHAPTERS,
  ChronicleChapter,
  STARSHIP_PATIENT_PROFILE,
} from '../data/starshipChronicle';
import {
  buildVoiceSyncedTimeline,
  findSegmentAtElapsed,
  preloadDecodedVoiceBuffers,
} from '../utils/videoVoiceoverAudio';
import {
  X,
  Video,
  Image as ImageIcon,
  Copy,
  Check,
  Download,
  FileText,
  Play,
  Square,
  UploadCloud,
  Volume2,
  VolumeX,
  Mic,
  Film,
} from 'lucide-react';

interface YouTubePublishStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type VideoPace = 'highlight' | 'full' | 'silent';

const TITLE_SUGGESTIONS = [
  'Texas Rancher Boards Andromeda Starship in Okinawa: 90-Day BioAge Reversal (-12.2 Yrs)',
  'From Texas to Naha Okinawa: Reversing Epigenetic Age 68.4 to 56.2 | BeginningsCompass',
  'Okinawa Chrysalis Starship Longevity Documentary: Full 90-Day Clinical Rejuvenation',
];

function formatTimestamp(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = Math.floor(totalSec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function formatSrtTime(totalSec: number): string {
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = Math.floor(totalSec % 60);
  const ms = Math.floor((totalSec % 1) * 1000);
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')},${String(ms).padStart(3, '0')}`;
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current.length > 0) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export const YouTubePublishStudioModal: React.FC<YouTubePublishStudioModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [pace, setPace] = useState<VideoPace>('highlight');
  const [monitorAudio, setMonitorAudio] = useState<boolean>(true);
  const [selectedTitleIdx, setSelectedTitleIdx] = useState<number>(0);
  const [channelHandle, setChannelHandle] = useState<string>('@BeginningsCompass');
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [previewChapterIdx, setPreviewChapterIdx] = useState<number>(0);
  const [isSpeakingVoice, setIsSpeakingVoice] = useState<boolean>(false);

  // Recording state
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [renderStatusLabel, setRenderStatusLabel] = useState<string>('');
  const [progressPct, setProgressPct] = useState<number>(0);
  const [currentRenderChapter, setCurrentRenderChapter] = useState<number>(0);
  const [elapsedRenderSec, setElapsedRenderSec] = useState<number>(0);
  const [recordedVideoUrl, setRecordedVideoUrl] = useState<string | null>(null);
  const [recordedMimeType, setRecordedMimeType] = useState<string>('video/webm');
  const [renderError, setRenderError] = useState<string | null>(null);

  // Thumbnail state
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null);

  const videoCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const thumbCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const timerRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const activeVoiceSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);
  const stopFlagRef = useRef<boolean>(false);
  const loadedImagesRef = useRef<Record<string, HTMLImageElement>>({});

  const timeline = useMemo(
    () => buildVoiceSyncedTimeline(CHRONICLE_CHAPTERS, pace, 8),
    [pace]
  );
  const totalDurationSec = timeline.totalDurationSec;

  const stopSpeechPreview = useCallback(() => {
    if (previewAudioRef.current) {
      try {
        previewAudioRef.current.pause();
        previewAudioRef.current.currentTime = 0;
      } catch {
        // ignore
      }
      previewAudioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeakingVoice(false);
  }, []);

  const stopRecordingCleanup = useCallback(() => {
    stopFlagRef.current = true;
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (activeVoiceSourceRef.current) {
      try {
        activeVoiceSourceRef.current.stop();
      } catch {
        // ignore
      }
      activeVoiceSourceRef.current = null;
    }
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      try {
        recorderRef.current.stop();
      } catch {
        // ignore
      }
    }
    if (audioCtxRef.current) {
      try {
        audioCtxRef.current.close();
      } catch {
        // ignore
      }
      audioCtxRef.current = null;
    }
    setIsRecording(false);
  }, []);

  // Cleanup URLs & loops on unmount or close
  useEffect(() => {
    if (!isOpen) {
      stopRecordingCleanup();
      stopSpeechPreview();
    }
    return () => {
      stopRecordingCleanup();
      stopSpeechPreview();
    };
  }, [isOpen, stopRecordingCleanup, stopSpeechPreview]);

  useEffect(() => {
    return () => {
      if (recordedVideoUrl) URL.revokeObjectURL(recordedVideoUrl);
    };
  }, [recordedVideoUrl]);

  const renderChapterToCanvas = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      ch: ChronicleChapter,
      localPct: number,
      totalProgressPct: number,
      fadeAlpha: number,
      imgMap: Record<string, HTMLImageElement>
    ) => {
      // Background base
      const bgGrad = ctx.createLinearGradient(0, 0, 1280, 720);
      bgGrad.addColorStop(0, '#020617');
      bgGrad.addColorStop(0.5, '#042f2e');
      bgGrad.addColorStop(1, '#0f172a');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, 1280, 720);

      // Draw chapter image with gentle Ken Burns zoom if loaded
      const img = imgMap[ch.image];
      if (img && img.complete && img.naturalWidth > 0) {
        const scale = 1.0 + localPct * 0.08;
        const w = 1280 * scale;
        const h = 720 * scale;
        const x = -(w - 1280) / 2;
        const y = -(h - 720) / 2;
        ctx.drawImage(img, x, y, w, h);
      }

      // Smooth fade at chapter edges
      if (fadeAlpha > 0) {
        ctx.fillStyle = `rgba(2, 6, 23, ${Math.min(0.8, fadeAlpha * 0.8)})`;
        ctx.fillRect(0, 0, 1280, 720);
      }

      // Bottom contrast scrim
      const scrim = ctx.createLinearGradient(0, 260, 0, 720);
      scrim.addColorStop(0, 'rgba(2, 6, 23, 0.05)');
      scrim.addColorStop(0.45, 'rgba(2, 6, 23, 0.68)');
      scrim.addColorStop(1, 'rgba(2, 6, 23, 0.95)');
      ctx.fillStyle = scrim;
      ctx.fillRect(0, 260, 1280, 460);

      // Top Left Channel Badge (English)
      ctx.fillStyle = 'rgba(2, 6, 23, 0.76)';
      ctx.beginPath();
      ctx.roundRect(36, 28, 650, 44, 10);
      ctx.fill();
      ctx.fillStyle = '#5eead4';
      ctx.font = '700 17px ui-monospace, Menlo, sans-serif';
      ctx.fillText(
        `${channelHandle || '@BeginningsCompass'} · Andromeda Chrysalis Ark · Naha, Okinawa`,
        52,
        56
      );

      // Top Right Biomarker HUD (English)
      ctx.fillStyle = 'rgba(2, 6, 23, 0.82)';
      ctx.beginPath();
      ctx.roundRect(834, 28, 410, 118, 14);
      ctx.fill();
      ctx.strokeStyle = 'rgba(45, 212, 191, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#94a3b8';
      ctx.font = '600 13px ui-monospace, Menlo, sans-serif';
      ctx.fillText(`CH.${ch.chapterNumber} · ${ch.dayTagEn}`, 854, 54);

      ctx.fillStyle = '#2dd4bf';
      ctx.font = '800 32px ui-monospace, Menlo, sans-serif';
      ctx.fillText(`BioAge ${ch.telemetry.bioAge} yrs`, 854, 96);

      ctx.fillStyle = '#cbd5e1';
      ctx.font = '600 14px ui-monospace, Menlo, sans-serif';
      ctx.fillText(
        `PACE ${ch.telemetry.dunedinPace.toFixed(2)}x · ApoB ${ch.telemetry.apob} · Telomere +${ch.telemetry.telomereDeltaPct}%`,
        854,
        126
      );

      // Chapter Title & English Subtitle Prose
      ctx.fillStyle = '#5eead4';
      ctx.font = '700 19px ui-monospace, Menlo, sans-serif';
      ctx.fillText(`CHAPTER ${ch.chapterNumber} · ${ch.locationEn.toUpperCase()}`, 48, 466);

      ctx.fillStyle = '#ffffff';
      ctx.font = '800 34px "Plus Jakarta Sans", -apple-system, sans-serif';
      ctx.fillText(ch.titleEn, 48, 514);

      const activeSentences =
        pace === 'highlight' ? [ch.narrativeEn[0]] : ch.narrativeEn;
      const paraIdx = Math.min(
        activeSentences.length - 1,
        Math.floor(localPct * activeSentences.length)
      );
      const subtitleText = activeSentences[paraIdx] || '';
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '500 22px "Plus Jakarta Sans", -apple-system, sans-serif';
      const wrapped = wrapCanvasText(ctx, subtitleText, 1180).slice(0, 4);
      wrapped.forEach((line, lIdx) => {
        ctx.fillText(line, 48, 562 + lIdx * 33);
      });

      // Bottom Progress Bar inside video
      ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.fillRect(0, 712, 1280, 8);
      ctx.fillStyle = '#14b8a6';
      ctx.fillRect(0, 712, Math.max(8, totalProgressPct * 1280), 8);
    },
    [channelHandle, pace]
  );

  // Preload chapter images & paint both live preview canvas and YouTube thumbnail
  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;

    const allSrcs = Array.from(new Set(CHRONICLE_CHAPTERS.map((c) => c.image)));
    const loadImg = (src: string) =>
      new Promise<HTMLImageElement | null>((resolve) => {
        if (loadedImagesRef.current[src]?.complete) {
          resolve(loadedImagesRef.current[src]);
          return;
        }
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          loadedImagesRef.current[src] = img;
          resolve(img);
        };
        img.onerror = () => resolve(null);
        img.src = src;
      });

    (async () => {
      await Promise.race([
        Promise.all(allSrcs.map((s) => loadImg(s))),
        new Promise<void>((r) => window.setTimeout(r, 2500)),
      ]);
      if (cancelled) return;

      // Paint active chapter preview on canvas if not currently recording or playing back
      if (videoCanvasRef.current && !isRecording && !recordedVideoUrl) {
        const c = videoCanvasRef.current;
        c.width = 1280;
        c.height = 720;
        const ctx = c.getContext('2d');
        const ch = CHRONICLE_CHAPTERS[previewChapterIdx] || CHRONICLE_CHAPTERS[0];
        if (ctx) {
          renderChapterToCanvas(
            ctx,
            ch,
            0.35,
            (previewChapterIdx + 1) / CHRONICLE_CHAPTERS.length,
            0,
            loadedImagesRef.current
          );
        }
      }

      // Generate Thumbnail automatically
      if (!thumbCanvasRef.current) return;
      const shipImg = loadedImagesRef.current['/src/assets/images/naha_chrys_starship_bay_1794906364741.jpg'];
      const rancherImg = loadedImagesRef.current['/src/assets/images/texas_irish_ranch_departure_1794906363219.jpg'];

      const canvas = thumbCanvasRef.current;
      canvas.width = 1280;
      canvas.height = 720;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const bgGrad = ctx.createLinearGradient(0, 0, 1280, 720);
      bgGrad.addColorStop(0, '#020617');
      bgGrad.addColorStop(1, '#042f2e');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, 1280, 720);

      if (shipImg && shipImg.complete && shipImg.naturalWidth > 0) {
        ctx.drawImage(shipImg, 0, 0, 1280, 720);
      }

      const grad = ctx.createLinearGradient(0, 0, 1280, 720);
      grad.addColorStop(0, 'rgba(2, 6, 23, 0.88)');
      grad.addColorStop(0.55, 'rgba(2, 6, 23, 0.56)');
      grad.addColorStop(1, 'rgba(4, 47, 46, 0.72)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1280, 720);

      if (rancherImg && rancherImg.complete && rancherImg.naturalWidth > 0) {
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(840, 68, 380, 260, 22);
        ctx.clip();
        ctx.drawImage(rancherImg, 810, 40, 440, 290);
        ctx.restore();

        ctx.strokeStyle = 'rgba(45, 212, 191, 0.85)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.roundRect(840, 68, 380, 260, 22);
        ctx.stroke();
      }

      ctx.fillStyle = '#5eead4';
      ctx.font = '700 24px ui-monospace, Menlo, monospace';
      ctx.fillText('ANDROMEDA CHRYSALIS ARK · OKINAWA NAHA BASE', 64, 96);

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 58px "Plus Jakarta Sans", -apple-system, sans-serif';
      ctx.fillText('TEXAS RANCHER BOARDS', 64, 182);

      ctx.fillStyle = '#fde68a';
      ctx.font = '900 64px "Plus Jakarta Sans", -apple-system, sans-serif';
      ctx.fillText('ANDROMEDA STARSHIP', 64, 266);

      ctx.fillStyle = '#e2e8f0';
      ctx.font = '600 26px "Plus Jakarta Sans", -apple-system, sans-serif';
      ctx.fillText('Docked in Naha, Okinawa · 68.4 ➔ 56.2 BioAge (-12.2 Yrs)', 64, 336);

      const metrics = [
        { label: 'BASELINE BIOAGE', val: '68.4 yrs', color: '#fbbf24' },
        { label: 'DAY 90 BIOAGE', val: '56.2 yrs', color: '#34d399' },
        { label: 'DUNEDINPACE', val: '0.74x/yr', color: '#22d3ee' },
        { label: 'TELOMERES', val: '+19.6%', color: '#5eead4' },
      ];
      metrics.forEach((m, i) => {
        const x = 64 + i * 290;
        const y = 515;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
        ctx.beginPath();
        ctx.roundRect(x, y, 268, 136, 16);
        ctx.fill();
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = '#94a3b8';
        ctx.font = '700 18px ui-monospace, Menlo, sans-serif';
        ctx.fillText(m.label, x + 22, y + 44);

        ctx.fillStyle = m.color;
        ctx.font = '900 40px ui-monospace, Menlo, sans-serif';
        ctx.fillText(m.val, x + 22, y + 104);
      });

      ctx.fillStyle = 'rgba(20, 184, 166, 0.92)';
      ctx.beginPath();
      ctx.roundRect(840, 348, 380, 52, 12);
      ctx.fill();
      ctx.fillStyle = '#042f2e';
      ctx.font = '800 24px ui-monospace, sans-serif';
      ctx.fillText(`CHANNEL: ${channelHandle || '@BeginningsCompass'}`, 864, 382);

      setThumbnailUrl(canvas.toDataURL('image/png'));
    })();

    return () => {
      cancelled = true;
    };
  }, [isOpen, channelHandle, previewChapterIdx, isRecording, recordedVideoUrl, renderChapterToCanvas]);

  const handleToggleVoiceoverAudition = () => {
    if (isSpeakingVoice) {
      stopSpeechPreview();
      return;
    }

    const ch = CHRONICLE_CHAPTERS[previewChapterIdx] || CHRONICLE_CHAPTERS[0];
    const audioSrc = pace === 'full' ? ch.fullAudioUrl : ch.shortAudioUrl;
    stopSpeechPreview();

    const audio = new Audio(audioSrc);
    previewAudioRef.current = audio;
    audio.onended = () => {
      previewAudioRef.current = null;
      setIsSpeakingVoice(false);
    };
    audio.onerror = () => {
      previewAudioRef.current = null;
      setIsSpeakingVoice(false);
    };
    setIsSpeakingVoice(true);
    audio.play().catch(() => {
      setIsSpeakingVoice(false);
    });
  };

  // Auto-generate English Description with exact voice-synced YouTube Chapters
  const youtubeDescription = useMemo(() => {
    const chapterLines = CHRONICLE_CHAPTERS.map((ch, idx) => {
      const startSec = timeline.segments[idx]?.startSec ?? 0;
      return `${formatTimestamp(startSec)} Chapter ${ch.chapterNumber}: ${ch.titleEn} (${ch.locationEn} · BioAge ${ch.telemetry.bioAge} yrs)`;
    }).join('\n');

    return [
      `Welcome back to ${channelHandle}! In this sci-fi longevity documentary, follow the full 90-day biological rejuvenation journey of ${STARSHIP_PATIENT_PROFILE.nameEn}:`,
      ``,
      `64-year-old third-generation Texas-Irish rancher Declan O'Connor travels from Fredericksburg, Texas across the Pacific to Naha, Okinawa—home to the docked Andromeda Chrysalis-VII Starship Longevity Center.`,
      ``,
      `[KEY BIOLOGICAL REVERSAL METRICS]`,
      `• Chronological Age: 64 years`,
      `• Baseline Biological Age: 68.4 yrs (DunedinPACE: 1.18x/yr)`,
      `• Day-90 Audit Biological Age: 56.2 yrs (-12.2 yrs net reversal · DunedinPACE: 0.74x/yr)`,
      `• Leukocyte Telomere Gain: +19.6% | ApoB: 118 ➔ 54 mg/dL`,
      ``,
      `[CHAPTERS]`,
      chapterLines,
      ``,
      `#Okinawa #Naha #AndromedaChrysalis #Longevity #Epigenetics #BioAge #SciFiStory #BeginningsCompass #Rejuvenation`,
    ].join('\n');
  }, [timeline, channelHandle]);

  const fullVoiceoverScript = useMemo(() => {
    return CHRONICLE_CHAPTERS.map((ch, idx) => {
      const startSec = timeline.segments[idx]?.startSec ?? 0;
      const spokenLines = pace === 'highlight' ? [ch.narrativeEn[0]] : ch.narrativeEn;
      return `[${formatTimestamp(startSec)} · Chapter ${ch.chapterNumber}: ${ch.titleEn}]\n${spokenLines.join(' ')}`;
    }).join('\n\n');
  }, [timeline, pace]);

  const youtubeTags =
    'Longevity,Epigenetic Age,Okinawa Naha,Andromeda Chrysalis,Starship Medicine,Texas Irish,DunedinPACE,OSK Reprogramming,Senolytics,Sci-Fi Documentary,BeginningsCompass,BioAge Reversal';

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(key);
      window.setTimeout(() => setCopiedField(null), 2000);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopiedField(key);
      window.setTimeout(() => setCopiedField(null), 2000);
    }
  };

  const handleDownloadSrt = () => {
    const srtBlocks: string[] = [];
    let index = 1;
    CHRONICLE_CHAPTERS.forEach((ch, chIdx) => {
      const seg = timeline.segments[chIdx];
      const baseStart = seg?.startSec ?? 0;
      const segDuration = seg?.durationSec ?? 8;
      const lines =
        pace === 'highlight'
          ? [ch.narrativeEn[0]]
          : pace === 'full'
          ? ch.narrativeEn
          : [`Chapter ${ch.chapterNumber} · ${ch.titleEn} (${ch.locationEn})`, ...ch.narrativeEn];
      const slice = segDuration / lines.length;
      lines.forEach((line, lIdx) => {
        const s = baseStart + lIdx * slice;
        const e = s + slice - 0.12;
        srtBlocks.push(
          `${index}\n${formatSrtTime(s)} --> ${formatSrtTime(e)}\n${line}\n`
        );
        index++;
      });
    });

    const blob = new Blob([srtBlocks.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `BeginningsCompass-Okinawa-Chrysalis-${pace}.srt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadThumbnail = () => {
    if (!thumbnailUrl) return;
    const a = document.createElement('a');
    a.href = thumbnailUrl;
    a.download = 'BeginningsCompass-Thumbnail-Chrysalis-Okinawa.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleStartRenderVideo = async () => {
    const canvas = videoCanvasRef.current;
    if (!canvas) return;
    if (typeof MediaRecorder === 'undefined' || typeof canvas.captureStream !== 'function') {
      setRenderError('当前浏览器不支持网页端视频录制，请使用桌面版最新版 Chrome 或 Edge 浏览器。');
      return;
    }

    stopSpeechPreview();
    setRenderError(null);
    setRenderStatusLabel('正在初始化英文配音音轨与高清画布...');
    if (recordedVideoUrl) {
      URL.revokeObjectURL(recordedVideoUrl);
      setRecordedVideoUrl(null);
    }

    stopFlagRef.current = false;
    setIsRecording(true);
    setProgressPct(1);
    setElapsedRenderSec(0);
    setCurrentRenderChapter(0);

    canvas.width = 1280;
    canvas.height = 720;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setIsRecording(false);
      setRenderError('无法初始化视频画布上下文 (2D Canvas)。');
      return;
    }

    // Unlock Web Audio graph inside user click gesture (English Voiceover + Ambient Pad)
    let audioCtx: AudioContext | null = null;
    let audioStreamTrack: MediaStreamTrack | null = null;
    let voiceGainNode: GainNode | null = null;
    try {
      const AudioContextCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioContextCtor) {
        audioCtx = new AudioContextCtor();
        audioCtxRef.current = audioCtx;
        if (audioCtx.state === 'suspended') {
          await audioCtx.resume().catch(() => {});
        }
        const dest = audioCtx.createMediaStreamDestination();

        voiceGainNode = audioCtx.createGain();
        voiceGainNode.gain.value = 1.05;
        voiceGainNode.connect(dest);
        if (monitorAudio) {
          voiceGainNode.connect(audioCtx.destination);
        }

        const musicGain = audioCtx.createGain();
        musicGain.gain.value = pace === 'silent' ? 0.055 : 0.018;
        musicGain.connect(dest);
        if (monitorAudio) {
          musicGain.connect(audioCtx.destination);
        }

        const freqs = [130.81, 196.0, 293.66, 329.63];
        freqs.forEach((f, idx) => {
          if (!audioCtx) return;
          const osc = audioCtx.createOscillator();
          const g = audioCtx.createGain();
          osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
          osc.frequency.value = f;
          g.gain.value = 0.25 / freqs.length;
          osc.connect(g);
          g.connect(musicGain);
          osc.start();
        });
        audioStreamTrack = dest.stream.getAudioTracks()[0] || null;
      }
    } catch {
      audioStreamTrack = null;
    }

    const drawSceneFrame = (elapsedMs: number): number => {
      const totalMs = totalDurationSec * 1000;
      const elapsedSec = Math.min(totalDurationSec, elapsedMs / 1000);
      const { index: chIdx, localSec, localPct } = findSegmentAtElapsed(
        timeline.segments,
        elapsedSec
      );
      const ch = CHRONICLE_CHAPTERS[chIdx];
      const segDur = timeline.segments[chIdx]?.durationSec || 8;

      let fadeAlpha = 0;
      if (localSec < 0.45) fadeAlpha = 1 - localSec / 0.45;
      else if (localSec > segDur - 0.4)
        fadeAlpha = (localSec - (segDur - 0.4)) / 0.4;

      renderChapterToCanvas(
        ctx,
        ch,
        localPct,
        Math.min(1, elapsedMs / totalMs),
        fadeAlpha,
        loadedImagesRef.current
      );

      return chIdx;
    };

    try {
      drawSceneFrame(0);

      const uniqueSrcs = Array.from(new Set(CHRONICLE_CHAPTERS.map((c) => c.image)));
      setRenderStatusLabel(
        pace === 'silent'
          ? '正在加载七章星舰实景插画...'
          : '正在加载七章英语旁白解说音轨...'
      );

      const imagePromise = Promise.race([
        Promise.all(
          uniqueSrcs.map(
            (src) =>
              new Promise<void>((resolve) => {
                if (loadedImagesRef.current[src]?.complete) {
                  resolve();
                  return;
                }
                const img = new Image();
                img.crossOrigin = 'anonymous';
                img.onload = () => {
                  loadedImagesRef.current[src] = img;
                  resolve();
                };
                img.onerror = () => resolve();
                img.src = src;
              })
          )
        ),
        new Promise<void>((resolve) => window.setTimeout(resolve, 2500)),
      ]);

      const voiceBuffersPromise: Promise<Array<AudioBuffer | null>> =
        pace !== 'silent' && audioCtx
          ? preloadDecodedVoiceBuffers(
              audioCtx,
              timeline.segments.map((seg) => seg.audioUrl)
            )
          : Promise.resolve([]);

      const [, decodedVoiceBuffers] = await Promise.all([
        imagePromise,
        voiceBuffersPromise,
      ]);

      if (stopFlagRef.current) return;
      drawSceneFrame(0);

      const videoStream = canvas.captureStream(25);
      const hasLiveAudio = Boolean(
        audioStreamTrack && audioCtx && audioCtx.state === 'running'
      );

      let chosenMime = '';
      let recorder: MediaRecorder | null = null;

      const streamCandidates: Array<{ stream: MediaStream; mimes: string[] }> = hasLiveAudio
        ? [
            {
              stream: new MediaStream([
                ...videoStream.getVideoTracks(),
                audioStreamTrack as MediaStreamTrack,
              ]),
              mimes: ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'],
            },
            {
              stream: videoStream,
              mimes: ['video/webm;codecs=vp8', 'video/webm'],
            },
          ]
        : [
            {
              stream: videoStream,
              mimes: ['video/webm;codecs=vp8', 'video/webm'],
            },
          ];

      for (const candidate of streamCandidates) {
        if (recorder) break;
        for (const m of candidate.mimes) {
          if (!MediaRecorder.isTypeSupported(m)) continue;
          try {
            const testRec = new MediaRecorder(candidate.stream, {
              mimeType: m,
              videoBitsPerSecond: 3_600_000,
              audioBitsPerSecond: 128_000,
            });
            recorder = testRec;
            chosenMime = m;
            break;
          } catch {
            // Try next mime/stream fallback
          }
        }
      }

      if (!recorder) {
        recorder = new MediaRecorder(videoStream);
        chosenMime = recorder.mimeType || 'video/webm';
      }

      setRecordedMimeType(chosenMime || 'video/webm');
      const chunks: Blob[] = [];
      recorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };

      recorder.onerror = () => {
        stopRecordingCleanup();
        setRenderError('视频编码器中断，请更换 Chrome 浏览器重试。');
      };

      recorder.onstop = () => {
        if (timerRef.current !== null) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
        }
        if (activeVoiceSourceRef.current) {
          try {
            activeVoiceSourceRef.current.stop();
          } catch {
            // ignore
          }
          activeVoiceSourceRef.current = null;
        }
        if (chunks.length > 0) {
          const blob = new Blob(chunks, { type: chosenMime || 'video/webm' });
          const url = URL.createObjectURL(blob);
          setRecordedVideoUrl(url);
          setProgressPct(100);
          setElapsedRenderSec(Math.round(totalDurationSec));
        }
        setIsRecording(false);
        setRenderStatusLabel('');
        if (audioCtxRef.current) {
          try {
            audioCtxRef.current.close();
          } catch {
            // ignore
          }
          audioCtxRef.current = null;
        }
      };

      const triggerVoiceForChapter = (idx: number) => {
        if (pace === 'silent' || !audioCtx || !voiceGainNode) return;
        const buf = decodedVoiceBuffers[idx];
        if (!buf) return;
        if (activeVoiceSourceRef.current) {
          try {
            activeVoiceSourceRef.current.stop();
          } catch {
            // ignore
          }
          activeVoiceSourceRef.current = null;
        }
        const srcNode = audioCtx.createBufferSource();
        srcNode.buffer = buf;
        srcNode.connect(voiceGainNode);
        srcNode.start();
        activeVoiceSourceRef.current = srcNode;
      };

      recorder.start(250);
      setRenderStatusLabel('');

      const startTime = performance.now();
      const totalMs = totalDurationSec * 1000;
      let lastUiTick = 0;
      let lastVoicedChapter = -1;

      triggerVoiceForChapter(0);
      lastVoicedChapter = 0;

      timerRef.current = window.setInterval(() => {
        if (stopFlagRef.current) {
          if (timerRef.current !== null) {
            window.clearInterval(timerRef.current);
            timerRef.current = null;
          }
          return;
        }

        const now = performance.now();
        const elapsedMs = now - startTime;

        if (elapsedMs >= totalMs) {
          drawSceneFrame(totalMs);
          setProgressPct(100);
          setElapsedRenderSec(Math.round(totalDurationSec));
          if (timerRef.current !== null) {
            window.clearInterval(timerRef.current);
            timerRef.current = null;
          }
          if (recorder && recorder.state !== 'inactive') {
            recorder.stop();
          }
          return;
        }

        const activeChIdx = drawSceneFrame(elapsedMs);

        if (activeChIdx !== lastVoicedChapter) {
          lastVoicedChapter = activeChIdx;
          triggerVoiceForChapter(activeChIdx);
        }

        if (now - lastUiTick >= 150) {
          lastUiTick = now;
          const pct = Math.max(1, Math.min(99, Math.round((elapsedMs / totalMs) * 100)));
          setProgressPct(pct);
          setElapsedRenderSec(Math.floor(elapsedMs / 1000));
          setCurrentRenderChapter(activeChIdx);
        }
      }, 40);
    } catch (err) {
      stopRecordingCleanup();
      const msg = err instanceof Error ? err.message : '未知浏览器媒体编码错误';
      setRenderError(`视频合成启动失败：${msg}。建议使用桌面最新版 Chrome 浏览器重试。`);
    }
  };

  if (!isOpen) return null;

  const activePreviewChapter = CHRONICLE_CHAPTERS[previewChapterIdx] || CHRONICLE_CHAPTERS[0];

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl border border-slate-200 max-w-5xl w-full max-h-[92vh] overflow-y-auto shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-20 bg-slate-950 text-white px-6 py-4 border-b border-slate-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-rose-600 flex items-center justify-center shrink-0">
              <Video className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-mono text-rose-300 truncate">
                YOUTUBE PUBLISHING STUDIO · {channelHandle}
              </div>
              <h3 className="text-base sm:text-lg font-bold truncate">
                一键生成并发布至您的 YouTube 频道（{channelHandle}）
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              stopRecordingCleanup();
              stopSpeechPreview();
              onClose();
            }}
            className="cursor-pointer w-9 h-9 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center shrink-0"
            aria-label="关闭发布工作台"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* 3-Step Quick Guide */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <UploadCloud className="w-4 h-4 text-rose-600" />
                <span>三步直接上传至您的 YouTube（BeginningsCompass）</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                1. 在下方导出 <strong>1280×720 含英语配音剧情解说视频 (.webm)</strong> 与 <strong>高清封面图 (.png)</strong> &nbsp;·&nbsp;
                2. 回到您的 YouTube 页面点击右上角 <strong>「+ 创建 ➔ 上传视频」</strong> &nbsp;·&nbsp;
                3. 一键复制下方标题、带时间轴的简介与标签（可选导入 `.srt` 外挂字幕）。
              </p>
            </div>
            <div className="shrink-0">
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                频道标识
              </label>
              <input
                type="text"
                value={channelHandle}
                onChange={(e) => setChannelHandle(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-mono text-slate-800 w-44"
              />
            </div>
          </div>

          {/* Video & Thumbnail Generation Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Video Canvas Recorder */}
            <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-sm font-bold text-slate-900">
                    1. 故事影片实景渲染导出 (1280×720 HD)
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    内置真人感英语解说配音音轨、7 章星舰插画推拉镜、动态 HUD 与同步英文字幕
                  </p>
                </div>

                {/* Pace Selector */}
                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg text-xs">
                  <button
                    type="button"
                    disabled={isRecording}
                    onClick={() => setPace('highlight')}
                    className={`cursor-pointer px-2.5 py-1 rounded-md font-medium transition-colors ${
                      pace === 'highlight'
                        ? 'bg-white text-teal-800 shadow-xs font-bold'
                        : 'text-slate-600'
                    }`}
                  >
                    配音精华 (2分)
                  </button>
                  <button
                    type="button"
                    disabled={isRecording}
                    onClick={() => setPace('full')}
                    className={`cursor-pointer px-2.5 py-1 rounded-md font-medium transition-colors ${
                      pace === 'full'
                        ? 'bg-white text-teal-800 shadow-xs font-bold'
                        : 'text-slate-600'
                    }`}
                  >
                    配音完整 (6分13秒)
                  </button>
                  <button
                    type="button"
                    disabled={isRecording}
                    onClick={() => setPace('silent')}
                    className={`cursor-pointer px-2.5 py-1 rounded-md font-medium transition-colors ${
                      pace === 'silent'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600'
                    }`}
                  >
                    纯配乐速览 (56s)
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs bg-teal-50/70 border border-teal-200/70 rounded-lg px-3 py-2">
                <div className="flex items-center gap-1.5 text-teal-900 font-medium">
                  <Mic className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                  <span>
                    {pace === 'silent'
                      ? '当前为纯配乐速览（不含英语人声）'
                      : '已装配 7 章完整英语叙事旁白配音音轨，每章时长自动匹配配音不截断'}
                  </span>
                </div>
                <label className="inline-flex items-center gap-1.5 cursor-pointer text-slate-700 font-medium select-none">
                  <input
                    type="checkbox"
                    checked={monitorAudio}
                    disabled={isRecording}
                    onChange={(e) => setMonitorAudio(e.target.checked)}
                    className="rounded border-slate-300 text-teal-600"
                  />
                  <span>合成时实时外放配音</span>
                </label>
              </div>

              {renderError && (
                <div className="p-3 rounded-lg border border-rose-200 bg-rose-50 text-xs text-rose-700">
                  {renderError}
                </div>
              )}

              {/* Live Render Canvas / Recorded Playback */}
              <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-950 aspect-16/9">
                <canvas
                  ref={videoCanvasRef}
                  className={`w-full h-full object-contain ${
                    recordedVideoUrl && !isRecording ? 'hidden' : 'block'
                  }`}
                />
                {recordedVideoUrl && !isRecording && (
                  <video
                    src={recordedVideoUrl}
                    controls
                    className="w-full h-full object-contain"
                  />
                )}
              </div>

              {/* Chapter Preview Scrubber Strip & Live Voiceover Audition */}
              {!isRecording && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700 flex items-center gap-1.5 truncate">
                      <Film className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                      <span className="truncate">
                        章节实时预览 ({activePreviewChapter.chapterNumber}/07：{activePreviewChapter.titleEn})
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={handleToggleVoiceoverAudition}
                      className="cursor-pointer shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 text-[11px] font-semibold"
                    >
                      {isSpeakingVoice ? (
                        <>
                          <VolumeX className="w-3 h-3" />
                          <span>停止英语试听</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3 h-3" />
                          <span>英语旁白试听本章</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                    {CHRONICLE_CHAPTERS.map((ch, idx) => (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => {
                          stopSpeechPreview();
                          if (recordedVideoUrl) {
                            URL.revokeObjectURL(recordedVideoUrl);
                            setRecordedVideoUrl(null);
                            setProgressPct(0);
                          }
                          setPreviewChapterIdx(idx);
                        }}
                        className={`cursor-pointer px-2.5 py-1 rounded-lg text-[11px] font-mono whitespace-nowrap shrink-0 border transition-colors ${
                          previewChapterIdx === idx
                            ? 'bg-teal-600 text-white border-teal-600 font-bold'
                            : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        CH{ch.chapterNumber} · BioAge {ch.telemetry.bioAge}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Explicit Visible Progress Bar while rendering */}
              {(isRecording || progressPct > 0) && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-mono tabular-nums text-slate-600">
                    <span className="truncate">
                      {renderStatusLabel
                        ? renderStatusLabel
                        : isRecording
                        ? `Recording Chapter ${currentRenderChapter + 1}/7 (${pace === 'silent' ? 'Music' : 'EN Voice'}) · ${CHRONICLE_CHAPTERS[currentRenderChapter]?.titleEn}`
                        : '7-Chapter English Voiced Documentary Ready for YouTube'}
                    </span>
                    <span className="font-bold text-teal-700 shrink-0 ml-2">
                      {elapsedRenderSec}s / {Math.round(totalDurationSec)}s ({progressPct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden border border-slate-200">
                    <div
                      className="h-full bg-teal-600 transition-all duration-150"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Controls */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                {!isRecording ? (
                  <button
                    type="button"
                    onClick={handleStartRenderVideo}
                    className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-colors"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>
                      {recordedVideoUrl
                        ? '重新渲染含英语配音视频'
                        : pace === 'silent'
                        ? '开始合成纯配乐速览视频 (.webm)'
                        : '开始合成含英语配音 YouTube 视频 (.webm)'}
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopRecordingCleanup}
                    className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors"
                  >
                    <Square className="w-3.5 h-3.5" />
                    <span>
                      停止并保存当前进度 ({progressPct}% · 第{currentRenderChapter + 1}/7章)
                    </span>
                  </button>
                )}

                <div className="flex flex-wrap items-center gap-2">
                  {recordedVideoUrl && (
                    <a
                      href={recordedVideoUrl}
                      download={`BeginningsCompass-Okinawa-Chrysalis-${pace}.${
                        recordedMimeType.includes('mp4') ? 'mp4' : 'webm'
                      }`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>下载视频文件 (.webm)</span>
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={handleDownloadSrt}
                    className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold transition-colors"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>下载字幕 (.srt)</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Thumbnail Preview & Download */}
            <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                    <ImageIcon className="w-4 h-4 text-teal-700" />
                    <span>2. YouTube 高点击率封面缩略图</span>
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    1280×720 高对比图文合成，已嵌合您的频道标记 {channelHandle}
                  </p>
                </div>

                <canvas ref={thumbCanvasRef} className="hidden" />
                <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-900 aspect-16/9">
                  {thumbnailUrl ? (
                    <img
                      src={thumbnailUrl}
                      alt="YouTube Thumbnail Preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">
                      正在生成封面缩略图...
                    </div>
                  )}
                </div>
              </div>

              <button
                type="button"
                disabled={!thumbnailUrl}
                onClick={handleDownloadThumbnail}
                className="cursor-pointer disabled:opacity-40 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>下载高清封面缩略图 (.png)</span>
              </button>
            </div>
          </div>

          {/* YouTube Metadata Copy Kit */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 space-y-5">
            <div>
              <h4 className="text-sm font-bold text-slate-900">
                3. YouTube Studio 发布文案一键复制包（标题 · 分章简介 · 旁白稿 · 标签）
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                简介内已自动嵌入与上方「
                {pace === 'highlight'
                  ? `配音精华版 · 约 ${formatTimestamp(totalDurationSec)}`
                  : pace === 'full'
                  ? `配音完整版 · 约 ${formatTimestamp(totalDurationSec)}`
                  : '纯配乐速览版 · 56秒'}
                」完全对齐的 YouTube Chapters 时间戳
              </p>
            </div>

            {/* Title Selector */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700">推荐视频标题（点击切换备选，均 ≤100 字符）</span>
                <button
                  type="button"
                  onClick={() =>
                    handleCopy('title', TITLE_SUGGESTIONS[selectedTitleIdx])
                  }
                  className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-slate-700"
                >
                  {copiedField === 'title' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-emerald-700">已复制标题</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>复制所选标题</span>
                    </>
                  )}
                </button>
              </div>
              <div className="grid grid-cols-1 gap-2">
                {TITLE_SUGGESTIONS.map((t, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedTitleIdx(idx)}
                    className={`cursor-pointer text-left px-3.5 py-2.5 rounded-lg border text-xs transition-colors ${
                      selectedTitleIdx === idx
                        ? 'bg-white border-teal-600 text-slate-900 font-semibold'
                        : 'bg-white/60 border-slate-200 text-slate-600 hover:bg-white'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Description with Chapters */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">
                    视频简介与精确章节时间戳 (Description)
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy('desc', youtubeDescription)}
                    className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-teal-600 hover:bg-teal-700 text-xs font-semibold text-white"
                  >
                    {copiedField === 'desc' ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>已复制简介与时间轴</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>一键复制完整简介</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="p-3.5 rounded-lg bg-white border border-slate-200 text-xs text-slate-700 whitespace-pre-wrap font-sans leading-relaxed max-h-56 overflow-y-auto">
                  {youtubeDescription}
                </pre>
              </div>

              {/* Full Voiceover Script */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">
                    完整英语配音旁白文稿 (English Voiceover Script)
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy('script', fullVoiceoverScript)}
                    className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-white"
                  >
                    {copiedField === 'script' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span>已复制配音稿</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>复制全部英语旁白</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="p-3.5 rounded-lg bg-white border border-slate-200 text-xs text-slate-700 whitespace-pre-wrap font-sans leading-relaxed max-h-56 overflow-y-auto">
                  {fullVoiceoverScript}
                </pre>
              </div>
            </div>

            {/* Tags */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700">
                  SEO 搜索标签 (Tags)
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy('tags', youtubeTags)}
                  className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-slate-700"
                >
                  {copiedField === 'tags' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-emerald-700">已复制标签</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>复制全部标签</span>
                    </>
                  )}
                </button>
              </div>
              <div className="p-3 rounded-lg bg-white border border-slate-200 text-xs font-mono text-slate-600">
                {youtubeTags}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
