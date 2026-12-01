import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import {
  OVERVIEW_VIDEO_SCENES,
  OverviewVideoScene,
} from '../data/medicalOverviewVideoData';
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
  Volume2,
  VolumeX,
  Building2,
  Globe,
  Sparkles,
  Mic,
} from 'lucide-react';

interface MedicalOverviewVideoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type VideoPace = 'highlight' | 'full' | 'silent';

const TITLE_SUGGESTIONS = [
  'ChronoGene Global Longevity Centers: Top 11 Anti-Aging & Epigenetic Clinics (2026)',
  'World Top 11 Anti-Aging Hospitals: Harvard, Mayo, Buck, La Prairie & Okinawa Base',
  '2026 Epigenetics & Longevity Medicine: Causal Clocks, Senolytics, OSK & TPE Trials',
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

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  zoom = 1
) {
  const iw = img.naturalWidth || 1280;
  const ih = img.naturalHeight || 720;
  const targetRatio = dw / dh;
  const srcRatio = iw / ih;

  let sx = 0;
  let sy = 0;
  let sw = iw;
  let sh = ih;

  if (srcRatio > targetRatio) {
    sw = ih * targetRatio;
    sx = (iw - sw) / 2;
  } else {
    sh = iw / targetRatio;
    sy = (ih - sh) / 2;
  }

  const zw = sw / zoom;
  const zh = sh / zoom;
  const zx = sx + (sw - zw) / 2;
  const zy = sy + (sh - zh) / 2;

  ctx.drawImage(img, zx, zy, zw, zh, dx, dy, dw, dh);
}

export const MedicalOverviewVideoModal: React.FC<MedicalOverviewVideoModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [pace, setPace] = useState<VideoPace>('highlight');
  const [monitorAudio, setMonitorAudio] = useState<boolean>(true);
  const [selectedTitleIdx, setSelectedTitleIdx] = useState<number>(0);
  const [channelHandle, setChannelHandle] = useState<string>('@BeginningsCompass');
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [previewSceneIdx, setPreviewSceneIdx] = useState<number>(0);
  const [isSpeakingVoice, setIsSpeakingVoice] = useState<boolean>(false);

  // Recording state
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [renderStatusLabel, setRenderStatusLabel] = useState<string>('');
  const [progressPct, setProgressPct] = useState<number>(0);
  const [currentRenderScene, setCurrentRenderScene] = useState<number>(0);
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
    () => buildVoiceSyncedTimeline(OVERVIEW_VIDEO_SCENES, pace, 4),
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

  // Helper to paint any scene cleanly onto 1280x720 canvas
  const renderSceneToCanvas = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      scene: OverviewVideoScene,
      localPct: number,
      totalProgressPct: number,
      fadeAlpha: number,
      imgMap: Record<string, HTMLImageElement>
    ) => {
      // Base canvas background
      const bgGrad = ctx.createLinearGradient(0, 0, 1280, 720);
      bgGrad.addColorStop(0, '#020617');
      bgGrad.addColorStop(0.5, '#042f2e');
      bgGrad.addColorStop(1, '#0f172a');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, 1280, 720);

      // Draw primary hospital/center image with subtle Ken Burns zoom
      const primaryImg = imgMap[scene.primaryImage];
      if (primaryImg && primaryImg.complete && primaryImg.naturalWidth > 0) {
        drawCoverImage(ctx, primaryImg, 0, 0, 1280, 720, 1.0 + localPct * 0.07);
      }

      // Subtle atmospheric scrim over background for crisp medical typography
      const radialScrim = ctx.createLinearGradient(0, 0, 1280, 0);
      radialScrim.addColorStop(0, 'rgba(2, 6, 23, 0.82)');
      radialScrim.addColorStop(0.58, 'rgba(2, 6, 23, 0.45)');
      radialScrim.addColorStop(1, 'rgba(2, 6, 23, 0.72)');
      ctx.fillStyle = radialScrim;
      ctx.fillRect(0, 0, 1280, 720);

      const bottomScrim = ctx.createLinearGradient(0, 290, 0, 720);
      bottomScrim.addColorStop(0, 'rgba(2, 6, 23, 0.05)');
      bottomScrim.addColorStop(0.45, 'rgba(2, 6, 23, 0.72)');
      bottomScrim.addColorStop(1, 'rgba(2, 6, 23, 0.96)');
      ctx.fillStyle = bottomScrim;
      ctx.fillRect(0, 290, 1280, 430);

      // Optional cross-fade curtain on scene edges
      if (fadeAlpha > 0) {
        ctx.fillStyle = `rgba(2, 6, 23, ${Math.min(0.8, fadeAlpha * 0.8)})`;
        ctx.fillRect(0, 0, 1280, 720);
      }

      // Top Left Brand Pill
      ctx.fillStyle = 'rgba(2, 6, 23, 0.82)';
      ctx.beginPath();
      ctx.roundRect(36, 26, 620, 44, 10);
      ctx.fill();
      ctx.strokeStyle = 'rgba(45, 212, 191, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = scene.accentColor || '#5eead4';
      ctx.font = '700 16px ui-monospace, Menlo, monospace';
      ctx.fillText(
        `CHRONOGENE GLOBAL LONGEVITY CENTER · ${channelHandle || '@BeginningsCompass'}`,
        52,
        54
      );

      // Top Right Medical Telemetry HUD
      ctx.fillStyle = 'rgba(2, 6, 23, 0.86)';
      ctx.beginPath();
      ctx.roundRect(808, 26, 436, 122, 14);
      ctx.fill();
      ctx.strokeStyle = scene.accentColor || '#2dd4bf';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#94a3b8';
      ctx.font = '700 13px ui-monospace, Menlo, monospace';
      ctx.fillText(
        `SCENE ${scene.sceneNumber}/10 · ${scene.hudLabel}`,
        828,
        54
      );

      ctx.fillStyle = scene.accentColor || '#2dd4bf';
      ctx.font = '800 32px ui-monospace, Menlo, monospace';
      ctx.fillText(scene.hudPrimaryMetric, 828, 96);

      ctx.fillStyle = '#cbd5e1';
      ctx.font = '600 13px ui-monospace, Menlo, monospace';
      ctx.fillText(scene.hudSecondaryMetrics, 828, 128);

      // Inset Partner Hospital Thumbnails on Top/Mid-Right when multiple institutions share a scene
      if (scene.insetImages && scene.insetImages.length > 0) {
        scene.insetImages.slice(0, 2).forEach((src, i) => {
          const insetImg = imgMap[src];
          const cardW = 210;
          const cardH = 122;
          const cardX = 1244 - (i + 1) * (cardW + 14) + 14;
          const cardY = 166;

          ctx.save();
          ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
          ctx.beginPath();
          ctx.roundRect(cardX, cardY, cardW, cardH, 12);
          ctx.fill();
          ctx.clip();

          if (insetImg && insetImg.complete && insetImg.naturalWidth > 0) {
            drawCoverImage(ctx, insetImg, cardX, cardY, cardW, cardH, 1.03);
          }
          ctx.restore();

          ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(cardX, cardY, cardW, cardH, 12);
          ctx.stroke();
        });
      }

      // Left Middle Key Highlights Card (Crisp 3-bullet scientific summary)
      const bulletBoxY = 172;
      const bulletBoxW = scene.insetImages && scene.insetImages.length > 0 ? 700 : 750;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.beginPath();
      ctx.roundRect(36, bulletBoxY, bulletBoxW, 146, 14);
      ctx.fill();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = scene.accentColor || '#5eead4';
      ctx.font = '700 13px ui-monospace, Menlo, monospace';
      ctx.fillText(scene.institutionBadgeEn.toUpperCase(), 54, bulletBoxY + 28);

      ctx.fillStyle = '#e2e8f0';
      ctx.font = '500 15px "Plus Jakarta Sans", -apple-system, sans-serif';
      scene.keyHighlightsEn.slice(0, 3).forEach((hl, idx) => {
        ctx.fillStyle = scene.accentColor || '#2dd4bf';
        ctx.fillText('●', 54, bulletBoxY + 62 + idx * 32);
        ctx.fillStyle = '#f1f5f9';
        ctx.fillText(hl, 76, bulletBoxY + 62 + idx * 32);
      });

      // Lower Eyebrow & Title
      ctx.fillStyle = scene.accentColor || '#5eead4';
      ctx.font = '700 17px ui-monospace, Menlo, monospace';
      ctx.fillText(`${scene.eyebrow} · ${scene.locationEn.toUpperCase()}`, 48, 438);

      ctx.fillStyle = '#ffffff';
      ctx.font = '800 33px "Plus Jakarta Sans", -apple-system, sans-serif';
      const titleLines = wrapCanvasText(ctx, scene.titleEn, 1180).slice(0, 2);
      titleLines.forEach((tLine, idx) => {
        ctx.fillText(tLine, 48, 482 + idx * 40);
      });

      // English Narration Subtitle Box
      const subBaseY = titleLines.length > 1 ? 566 : 538;
      const activeSentences =
        pace === 'highlight' ? [scene.narrationEn[0]] : scene.narrationEn;
      const paraIdx = Math.min(
        activeSentences.length - 1,
        Math.floor(localPct * activeSentences.length)
      );
      const subtitleText = activeSentences[paraIdx] || '';
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '500 22px "Plus Jakarta Sans", -apple-system, sans-serif';
      const wrappedSub = wrapCanvasText(ctx, subtitleText, 1170).slice(0, 3);
      wrappedSub.forEach((line, lIdx) => {
        ctx.fillText(line, 48, subBaseY + lIdx * 32);
      });

      // Bottom Video Timeline Progress Bar
      ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.fillRect(0, 712, 1280, 8);
      ctx.fillStyle = scene.accentColor || '#14b8a6';
      ctx.fillRect(0, 712, Math.max(8, totalProgressPct * 1280), 8);
    },
    [channelHandle, pace]
  );

  // Preload all scene images & paint Thumbnail + Live Scene Preview whenever modal opens or previewSceneIdx changes
  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;

    const allSrcs = Array.from(
      new Set([
        ...OVERVIEW_VIDEO_SCENES.map((s) => s.primaryImage),
        ...OVERVIEW_VIDEO_SCENES.flatMap((s) => s.insetImages || []),
      ])
    );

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

      // Paint active preview scene onto main canvas if not recording & no recorded clip is showing
      if (videoCanvasRef.current && !isRecording && !recordedVideoUrl) {
        const c = videoCanvasRef.current;
        c.width = 1280;
        c.height = 720;
        const ctx = c.getContext('2d');
        const scene = OVERVIEW_VIDEO_SCENES[previewSceneIdx] || OVERVIEW_VIDEO_SCENES[0];
        if (ctx) {
          renderSceneToCanvas(
            ctx,
            scene,
            0.35,
            (previewSceneIdx + 1) / OVERVIEW_VIDEO_SCENES.length,
            0,
            loadedImagesRef.current
          );
        }
      }

      // Paint 1280x720 YouTube Thumbnail featuring Global Center + Premier Institutions
      if (thumbCanvasRef.current) {
        const tc = thumbCanvasRef.current;
        tc.width = 1280;
        tc.height = 720;
        const tctx = tc.getContext('2d');
        if (!tctx) return;

        const heroImg = loadedImagesRef.current['/src/assets/images/hero_cartoon_longevity_lab_1793004321780.jpg'];
        const thumbTiles = [
          '/src/assets/images/cartoon_hospital_mayo_real_1793058904362.jpg',
          '/src/assets/images/cartoon_hospital_harvard_1793006667316.jpg',
          '/src/assets/images/cartoon_hospital_la_prairie_1793006668050.jpg',
          '/src/assets/images/naha_chrys_starship_bay_1794906364741.jpg',
        ];

        const grad = tctx.createLinearGradient(0, 0, 1280, 720);
        grad.addColorStop(0, '#020617');
        grad.addColorStop(1, '#042f2e');
        tctx.fillStyle = grad;
        tctx.fillRect(0, 0, 1280, 720);

        if (heroImg && heroImg.complete && heroImg.naturalWidth > 0) {
          drawCoverImage(tctx, heroImg, 0, 0, 1280, 720, 1.0);
        }

        const scrim = tctx.createLinearGradient(0, 0, 1280, 720);
        scrim.addColorStop(0, 'rgba(2, 6, 23, 0.92)');
        scrim.addColorStop(0.58, 'rgba(2, 6, 23, 0.72)');
        scrim.addColorStop(1, 'rgba(4, 47, 46, 0.85)');
        tctx.fillStyle = scrim;
        tctx.fillRect(0, 0, 1280, 720);

        // Right 2x2 Institution Photo Collage
        thumbTiles.forEach((src, i) => {
          const col = i % 2;
          const row = Math.floor(i / 2);
          const x = 790 + col * 224;
          const y = 64 + row * 158;
          const tileImg = loadedImagesRef.current[src];
          tctx.save();
          tctx.beginPath();
          tctx.roundRect(x, y, 210, 144, 14);
          tctx.clip();
          if (tileImg && tileImg.complete && tileImg.naturalWidth > 0) {
            drawCoverImage(tctx, tileImg, x, y, 210, 144, 1.02);
          }
          tctx.restore();
          tctx.strokeStyle = 'rgba(45, 212, 191, 0.75)';
          tctx.lineWidth = 3;
          tctx.beginPath();
          tctx.roundRect(x, y, 210, 144, 14);
          tctx.stroke();
        });

        // Channel Stamp under collage
        tctx.fillStyle = 'rgba(20, 184, 166, 0.94)';
        tctx.beginPath();
        tctx.roundRect(790, 386, 434, 48, 12);
        tctx.fill();
        tctx.fillStyle = '#042f2e';
        tctx.font = '800 22px ui-monospace, Menlo, monospace';
        tctx.fillText(`ENGLISH DOCUMENTARY · ${channelHandle || '@BeginningsCompass'}`, 810, 418);

        // Left Headline Typography
        tctx.fillStyle = '#5eead4';
        tctx.font = '700 22px ui-monospace, Menlo, monospace';
        tctx.fillText('CHRONOGENE GLOBAL LONGEVITY CENTER', 58, 96);

        tctx.fillStyle = '#ffffff';
        tctx.font = '900 54px "Plus Jakarta Sans", -apple-system, sans-serif';
        tctx.fillText('TOP 11 LONGEVITY', 58, 178);

        tctx.fillStyle = '#fde68a';
        tctx.font = '900 56px "Plus Jakarta Sans", -apple-system, sans-serif';
        tctx.fillText('MEDICAL CENTERS', 58, 250);

        tctx.fillStyle = '#cbd5e1';
        tctx.font = '600 23px "Plus Jakarta Sans", -apple-system, sans-serif';
        tctx.fillText('Mayo · Harvard · Buck · La Prairie · Charité · Crick', 58, 314);
        tctx.fillText('Tokyo U · PUMC · NUHS · Sheba · Monash · Okinawa Base', 58, 348);

        // Bottom 4 Metric Badges
        const cards = [
          { label: 'INSTITUTIONS', val: '11 Centers', col: '#5eead4' },
          { label: 'BIOAGE DELTA', val: '-3.8~-5.1y', col: '#34d399' },
          { label: 'DIAGNOSTICS', val: 'DamAge/SNP', col: '#38bdf8' },
          { label: 'EVIDENCE', val: '100% CNS', col: '#fbbf24' },
        ];
        cards.forEach((c, idx) => {
          const x = 58 + idx * 296;
          const y = 516;
          tctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
          tctx.beginPath();
          tctx.roundRect(x, y, 276, 138, 16);
          tctx.fill();
          tctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
          tctx.lineWidth = 2;
          tctx.stroke();

          tctx.fillStyle = '#94a3b8';
          tctx.font = '700 17px ui-monospace, Menlo, monospace';
          tctx.fillText(c.label, x + 22, y + 44);

          tctx.fillStyle = c.col;
          tctx.font = '900 36px ui-monospace, Menlo, monospace';
          tctx.fillText(c.val, x + 22, y + 102);
        });

        setThumbnailUrl(tc.toDataURL('image/png'));
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isOpen, previewSceneIdx, channelHandle, isRecording, recordedVideoUrl, renderSceneToCanvas]);

  const handleToggleVoiceoverAudition = () => {
    if (isSpeakingVoice) {
      stopSpeechPreview();
      return;
    }

    const scene = OVERVIEW_VIDEO_SCENES[previewSceneIdx] || OVERVIEW_VIDEO_SCENES[0];
    const audioSrc = pace === 'full' ? scene.fullAudioUrl : scene.shortAudioUrl;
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

  // Auto-generate English YouTube Description with exact timeline Chapters
  const youtubeDescription = useMemo(() => {
    const chapterLines = OVERVIEW_VIDEO_SCENES.map((sc, idx) => {
      const startSec = timeline.segments[idx]?.startSec ?? 0;
      return `${formatTimestamp(startSec)} Scene ${sc.sceneNumber}: ${sc.titleEn} (${sc.locationEn})`;
    }).join('\n');

    return [
      `Welcome to ${channelHandle}! Here is our complete English medical overview of the ChronoGene Global Longevity & Epigenetics Center platform:`,
      ``,
      `Explore 11 world-leading longevity research hospitals alongside our Okinawa Naha Chrysalis-VII Flagship Base—bridging 4th-generation causal epigenetic clocks (DamAge, AdaptAge, SystemsAge), 9-locus DNA resilience profiling, Senolytics, OSK reprogramming, TPE plasma exchange, Urolithin A mitophagy, and hyperbaric telomere elongation.`,
      ``,
      `[FEATURED MEDICAL INSTITUTIONS]`,
      `• USA: Mayo Clinic Kogod Center (Rochester) · Harvard Paul F. Glenn Center (Boston) · Buck Institute (California)`,
      `• Europe: Clinique La Prairie & CHUV (Switzerland) · Charité Berlin (Germany) · Francis Crick Institute (London)`,
      `• Asia-Pacific & Middle East: Tokyo University & RIKEN (Japan) · Peking Union & CAS (Beijing) · NUHS Singapore · Sheba Medical Center (Israel) · Monash & CSIRO (Australia)`,
      `• Flagship Base: Global Longevity Medical Center · Naha Harbor, Okinawa`,
      ``,
      `[VIDEO CHAPTERS]`,
      chapterLines,
      ``,
      `#LongevityMedicine #Epigenetics #GlobalLongevityCenter #MayoClinic #HarvardMedicalSchool #BuckInstitute #CliniqueLaPrairie #ChronoGene #BeginningsCompass`,
    ].join('\n');
  }, [timeline, channelHandle]);

  const fullVoiceoverScript = useMemo(() => {
    return OVERVIEW_VIDEO_SCENES.map((sc, idx) => {
      const startSec = timeline.segments[idx]?.startSec ?? 0;
      const spokenLines = pace === 'highlight' ? [sc.narrationEn[0]] : sc.narrationEn;
      return `[${formatTimestamp(startSec)} · Scene ${sc.sceneNumber}: ${sc.titleEn}]\n${spokenLines.join(' ')}`;
    }).join('\n\n');
  }, [timeline, pace]);

  const youtubeTags =
    'ChronoGene,Global Longevity Center,Epigenetic Clocks,DamAge,SystemsAge,Mayo Clinic Kogod,Harvard Glenn Center,Buck Institute,Clinique La Prairie,Charite Berlin,Francis Crick Institute,Tokyo University RIKEN,Peking Union CAS,NUHS Singapore,Sheba Tel Aviv,Monash Melbourne,Senolytics,OSK Reprogramming,BeginningsCompass';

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
    OVERVIEW_VIDEO_SCENES.forEach((sc, scIdx) => {
      const seg = timeline.segments[scIdx];
      const baseStart = seg?.startSec ?? 0;
      const segDuration = seg?.durationSec ?? 4;
      const lines =
        pace === 'highlight'
          ? [sc.narrationEn[0]]
          : pace === 'full'
          ? sc.narrationEn
          : [`${sc.titleEn} — ${sc.institutionBadgeEn}`, ...sc.narrationEn];
      const slice = segDuration / lines.length;
      lines.forEach((line, lIdx) => {
        const s = baseStart + lIdx * slice;
        const e = s + slice - 0.12;
        srtBlocks.push(`${index}\n${formatSrtTime(s)} --> ${formatSrtTime(e)}\n${line}\n`);
        index++;
      });
    });

    const blob = new Blob([srtBlocks.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ChronoGene-Global-Medical-Overview-${pace}.srt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadThumbnail = () => {
    if (!thumbnailUrl) return;
    const a = document.createElement('a');
    a.href = thumbnailUrl;
    a.download = 'ChronoGene-Global-Longevity-Thumbnail-EN.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleStartRenderVideo = async () => {
    const canvas = videoCanvasRef.current;
    if (!canvas) return;
    if (typeof MediaRecorder === 'undefined' || typeof canvas.captureStream !== 'function') {
      setRenderError('当前浏览器不支持网页端视频合成，请使用桌面版最新版 Chrome 或 Edge 浏览器。');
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
    setCurrentRenderScene(0);

    canvas.width = 1280;
    canvas.height = 720;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setIsRecording(false);
      setRenderError('无法初始化视频画布上下文 (2D Canvas)。');
      return;
    }

    // Unlock Web Audio graph inside user click gesture (Voiceover + Gentle Ambient Pad)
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

        // Subtle warm futuristic Cmaj9 ambient pad
        const freqs = [130.81, 196.0, 246.94, 293.66];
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

    const drawFrameAtElapsed = (elapsedMs: number): number => {
      const totalMs = totalDurationSec * 1000;
      const elapsedSec = Math.min(totalDurationSec, elapsedMs / 1000);
      const { index: scIdx, localSec, localPct } = findSegmentAtElapsed(
        timeline.segments,
        elapsedSec
      );
      const scene = OVERVIEW_VIDEO_SCENES[scIdx];
      const segDur = timeline.segments[scIdx]?.durationSec || 4;

      let fadeAlpha = 0;
      if (localSec < 0.35) fadeAlpha = 1 - localSec / 0.35;
      else if (localSec > segDur - 0.3)
        fadeAlpha = (localSec - (segDur - 0.3)) / 0.3;

      renderSceneToCanvas(
        ctx,
        scene,
        localPct,
        Math.min(1, elapsedMs / totalMs),
        fadeAlpha,
        loadedImagesRef.current
      );
      return scIdx;
    };

    try {
      drawFrameAtElapsed(0);

      // Load any uncached images + decode English voiceover MP3s in parallel
      const allSrcs = Array.from(
        new Set([
          ...OVERVIEW_VIDEO_SCENES.map((s) => s.primaryImage),
          ...OVERVIEW_VIDEO_SCENES.flatMap((s) => s.insetImages || []),
        ])
      );

      setRenderStatusLabel(
        pace === 'silent'
          ? '正在加载医疗中心场景画面...'
          : '正在加载 10 幕英语母语解说配音音轨...'
      );

      const imagePromise = Promise.race([
        Promise.all(
          allSrcs.map(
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
        new Promise<void>((r) => window.setTimeout(r, 2500)),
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
      drawFrameAtElapsed(0);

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
            // Try fallback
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
        setRenderError('视频编码器中断，请使用最新版 Chrome 浏览器重试。');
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

      const triggerVoiceForScene = (idx: number) => {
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
      let lastVoicedScene = -1;

      // Trigger Scene 0 voiceover immediately at frame 0
      triggerVoiceForScene(0);
      lastVoicedScene = 0;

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
          drawFrameAtElapsed(totalMs);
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

        const activeIdx = drawFrameAtElapsed(elapsedMs);

        if (activeIdx !== lastVoicedScene) {
          lastVoicedScene = activeIdx;
          triggerVoiceForScene(activeIdx);
        }

        if (now - lastUiTick >= 150) {
          lastUiTick = now;
          const pct = Math.max(1, Math.min(99, Math.round((elapsedMs / totalMs) * 100)));
          setProgressPct(pct);
          setElapsedRenderSec(Math.floor(elapsedMs / 1000));
          setCurrentRenderScene(activeIdx);
        }
      }, 40);
    } catch (err) {
      stopRecordingCleanup();
      const msg = err instanceof Error ? err.message : 'Unknown MediaRecorder error';
      setRenderError(`视频合成启动失败：${msg}`);
    }
  };

  if (!isOpen) return null;

  const activePreviewScene = OVERVIEW_VIDEO_SCENES[previewSceneIdx] || OVERVIEW_VIDEO_SCENES[0];

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl border border-slate-200 max-w-6xl w-full max-h-[92vh] overflow-y-auto shadow-2xl">
        {/* Top Modal Header */}
        <div className="sticky top-0 z-20 bg-slate-950 text-white px-6 py-4 border-b border-slate-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-teal-600 flex items-center justify-center shrink-0">
              <Video className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-mono text-teal-300 truncate">
                ENGLISH MEDICAL DOCUMENTARY STUDIO · 11 GLOBAL INSTITUTIONS & GLOBAL LONGEVITY CENTER
              </div>
              <h3 className="text-base sm:text-lg font-bold truncate">
                项目医学内容全英文介绍视频工作台（含全球 11 所著名医疗机构与环球抗衰老医学中心）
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
            aria-label="关闭英文视频合成工作台"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Overview Strip */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-teal-600" />
                <span>全英语医学科普 & 全球 11 所顶尖机构全景介绍 (1280×720 HD)</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                涵盖：<strong>环球抗衰老医学中心全景</strong>、<strong>第四代因果表观时钟与 9 基因风险实验室</strong>、
                以及<strong>梅奥、哈佛、巴克、瑞士 La Prairie、柏林夏里特、伦敦克里克、东大、北京协和/中科院、新加坡 NUHS、以色列希巴、墨尔本莫纳什</strong>全部 11 所机构和<strong>冲绳那霸克莉丝号基地</strong>。
              </p>
            </div>
            <div className="shrink-0">
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                频道落款标识
              </label>
              <input
                type="text"
                value={channelHandle}
                onChange={(e) => setChannelHandle(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-mono text-slate-800 w-44"
              />
            </div>
          </div>

          {/* Main Grid: Video Canvas + Thumbnail */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Video Canvas & Recorder */}
            <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-sm font-bold text-slate-900">
                    1. 全英文有声项目介绍影片合成 (1280×720 HD)
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    内置真人感英语解说配音音轨、10 幕机构实景图文、动态 HUD 与同步英文字幕
                  </p>
                </div>

                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg text-xs">
                  <button
                    type="button"
                    disabled={isRecording}
                    onClick={() => setPace('highlight')}
                    className={`cursor-pointer px-2.5 py-1 rounded-md font-medium transition-colors ${
                      pace === 'highlight' ? 'bg-white text-teal-800 shadow-xs font-bold' : 'text-slate-600'
                    }`}
                  >
                    配音精华 (2分)
                  </button>
                  <button
                    type="button"
                    disabled={isRecording}
                    onClick={() => setPace('full')}
                    className={`cursor-pointer px-2.5 py-1 rounded-md font-medium transition-colors ${
                      pace === 'full' ? 'bg-white text-teal-800 shadow-xs font-bold' : 'text-slate-600'
                    }`}
                  >
                    配音完整 (4分16秒)
                  </button>
                  <button
                    type="button"
                    disabled={isRecording}
                    onClick={() => setPace('silent')}
                    className={`cursor-pointer px-2.5 py-1 rounded-md font-medium transition-colors ${
                      pace === 'silent' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    纯配乐速览 (40s)
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs bg-teal-50/70 border border-teal-200/70 rounded-lg px-3 py-2">
                <div className="flex items-center gap-1.5 text-teal-900 font-medium">
                  <Mic className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                  <span>
                    {pace === 'silent'
                      ? '当前为纯配乐速览（不含英语人声）'
                      : '已装配 10 幕完整英语语音解说音轨，每幕时长自动匹配配音不截断'}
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

              {/* Live Canvas / Recorded Playback */}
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

              {/* Scene Preview Scrubber Strip */}
              {!isRecording && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-teal-600" />
                      <span>分镜实时预览 ({activePreviewScene.sceneNumber}/10：{activePreviewScene.titleEn})</span>
                    </span>
                    <button
                      type="button"
                      onClick={handleToggleVoiceoverAudition}
                      className="cursor-pointer inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 text-[11px] font-semibold"
                    >
                      {isSpeakingVoice ? (
                        <>
                          <VolumeX className="w-3 h-3" />
                          <span>停止英语试听</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3 h-3" />
                          <span>英语旁白试听本幕</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                    {OVERVIEW_VIDEO_SCENES.map((sc, idx) => (
                      <button
                        key={sc.id}
                        type="button"
                        onClick={() => {
                          stopSpeechPreview();
                          if (recordedVideoUrl) {
                            URL.revokeObjectURL(recordedVideoUrl);
                            setRecordedVideoUrl(null);
                            setProgressPct(0);
                          }
                          setPreviewSceneIdx(idx);
                        }}
                        className={`cursor-pointer px-2.5 py-1 rounded-lg text-[11px] font-mono whitespace-nowrap shrink-0 border transition-colors ${
                          previewSceneIdx === idx
                            ? 'bg-teal-600 text-white border-teal-600 font-bold'
                            : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        S{sc.sceneNumber} · {sc.id.split('-')[0].toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Explicit Progress Bar */}
              {(isRecording || progressPct > 0) && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-mono tabular-nums text-slate-600">
                    <span className="truncate">
                      {renderStatusLabel
                        ? renderStatusLabel
                        : isRecording
                        ? `Recording Scene ${currentRenderScene + 1}/10 (${pace === 'silent' ? 'Music' : 'EN Voice'}) · ${OVERVIEW_VIDEO_SCENES[currentRenderScene]?.titleEn}`
                        : '10-Scene English Voiced Video Ready to Download'}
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

              {/* Render Controls */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                {!isRecording ? (
                  <button
                    type="button"
                    onClick={handleStartRenderVideo}
                    className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold transition-colors"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>
                      {recordedVideoUrl
                        ? '重新合成含英语配音视频'
                        : pace === 'silent'
                        ? '开始合成纯配乐速览视频 (.webm)'
                        : '开始合成含英语配音视频 (.webm)'}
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
                      停止并保存当前进度 ({progressPct}% · 第{currentRenderScene + 1}/10幕)
                    </span>
                  </button>
                )}

                <div className="flex flex-wrap items-center gap-2">
                  {recordedVideoUrl && (
                    <a
                      href={recordedVideoUrl}
                      download={`ChronoGene-Global-Medical-Overview-${pace}.${
                        recordedMimeType.includes('mp4') ? 'mp4' : 'webm'
                      }`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>下载英文视频 (.webm)</span>
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={handleDownloadSrt}
                    className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold transition-colors"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>下载英文字幕 (.srt)</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Thumbnail & Institutional Roster Preview */}
            <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                    <ImageIcon className="w-4 h-4 text-teal-700" />
                    <span>2. 英文纪录片封面缩略图 (1280×720)</span>
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    聚合梅奥、哈佛、瑞士 La Prairie 与冲绳那霸克莉丝号基地视觉拼图
                  </p>
                </div>

                <canvas ref={thumbCanvasRef} className="hidden" />
                <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-900 aspect-16/9">
                  {thumbnailUrl ? (
                    <img
                      src={thumbnailUrl}
                      alt="ChronoGene English Medical Documentary Thumbnail"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">
                      Generating English HD Thumbnail...
                    </div>
                  )}
                </div>

                {/* Institutions Included Badge List */}
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-1.5">
                  <div className="text-[11px] font-bold text-slate-800 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-teal-600" />
                    <span>片中出镜医疗机构与旗舰中心清单</span>
                  </div>
                  <div className="text-[11px] text-slate-600 leading-relaxed">
                    Global Longevity Center · Epigenetics Lab · Mayo Clinic · Harvard Glenn · Buck Institute · Clinique La Prairie · Charité Berlin · Francis Crick · Tokyo U / RIKEN · PUMC / CAS · NUHS Singapore · Sheba Tel Aviv · Monash CSIRO · Okinawa Naha Base
                  </div>
                </div>
              </div>

              <button
                type="button"
                disabled={!thumbnailUrl}
                onClick={handleDownloadThumbnail}
                className="cursor-pointer disabled:opacity-40 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>下载高清英文封面图 (.png)</span>
              </button>
            </div>
          </div>

          {/* English YouTube Metadata & Script Kit */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 space-y-5">
            <div>
              <h4 className="text-sm font-bold text-slate-900">
                3. 全英文视频标题、章节简介、完整旁白配音稿与 SEO 标签（一键复制）
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                已同步对齐上方所选时长（
                {pace === 'highlight'
                  ? `配音精华版 · 约 ${Math.round(totalDurationSec)} 秒`
                  : pace === 'full'
                  ? `配音完整版 · 约 ${formatTimestamp(totalDurationSec)}`
                  : '纯配乐速览版 · 40 秒'}
                ）的精确时间戳
              </p>
            </div>

            {/* Title Picker */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700">推荐英文标题 (Video Title)</span>
                <button
                  type="button"
                  onClick={() => handleCopy('title', TITLE_SUGGESTIONS[selectedTitleIdx])}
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
                      <span>复制标题</span>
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
                    className={`cursor-pointer text-left px-3.5 py-2 rounded-lg border text-xs transition-colors ${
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
              {/* Description */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">
                    英文简介与机构章节时间戳 (Description)
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy('desc', youtubeDescription)}
                    className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-teal-600 hover:bg-teal-700 text-xs font-semibold text-white"
                  >
                    {copiedField === 'desc' ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>已复制简介</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>复制英文简介</span>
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

            {/* SEO Tags */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700">SEO 标签 (Tags)</span>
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
                      <span>复制标签</span>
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
