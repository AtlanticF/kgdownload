import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  CaretDown,
  Check,
  Copy,
  DownloadSimple,
  Pause,
  Play,
  WarningCircle,
} from '@phosphor-icons/react';

const DEFAULT_COVER = '/assets/images/bg-header.jpg';

function formatTime(value) {
  if (!Number.isFinite(value)) return '0:00';
  const minutes = Math.floor(value / 60);
  const seconds = Math.floor(value % 60);
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

function Vinyl({ cover, isPlaying = false, onToggle }) {
  return (
    <div className="relative h-44 w-44 shrink-0 md:h-52 md:w-52">
      <div
        className={`vinyl absolute inset-0 rounded-full border border-white/60 bg-cover bg-center ${
          isPlaying ? '' : '[animation-play-state:paused]'
        }`}
        style={{ backgroundImage: `url("${cover || DEFAULT_COVER}")` }}
        aria-hidden="true"
      />
      {onToggle ? (
        <button
          type="button"
          onClick={onToggle}
          aria-label={isPlaying ? '暂停播放' : '播放音频'}
          className="absolute inset-[37%] grid place-items-center rounded-full border-4 border-white/80 bg-paper text-ink transition-transform hover:scale-105"
        >
          {isPlaying ? (
            <Pause size={22} weight="fill" aria-hidden="true" />
          ) : (
            <Play size={22} weight="fill" className="ml-0.5" aria-hidden="true" />
          )}
        </button>
      ) : (
        <div
          className="absolute inset-[37%] rounded-full border-4 border-white/80 bg-paper"
          aria-hidden="true"
        />
      )}
    </div>
  );
}

function EmptyState() {
  return (
    <motion.div
      key="empty"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.35 }}
      className="flex flex-col items-center gap-6 text-center"
    >
      <Vinyl cover={DEFAULT_COVER} />
      <div>
        <p className="text-lg font-medium">等待一条链接</p>
        <p className="mt-2 max-w-[34ch] text-sm leading-relaxed text-muted">
          解析完成后，封面、歌名与播放地址会出现在这里。
        </p>
      </div>
    </motion.div>
  );
}

function LoadingState() {
  return (
    <motion.div
      key="loading"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="flex flex-col items-center gap-6"
    >
      <div className="skeleton h-44 w-44 rounded-full md:h-52 md:w-52" />
      <div className="flex w-full max-w-[260px] flex-col gap-3">
        <div className="skeleton h-4 w-3/4 rounded-full" />
        <div className="skeleton h-3 w-1/2 rounded-full" />
      </div>
      <p className="text-xs text-muted">正在读取作品信息…</p>
    </motion.div>
  );
}

function SuccessState({ song, musicUrl }) {
  const [copied, setCopied] = useState(false);
  const [format, setFormat] = useState('m4a');
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const copyTimer = useRef(null);
  const audioRef = useRef(null);

  useEffect(
    () => () => {
      clearTimeout(copyTimer.current);
      audioRef.current?.pause();
    },
    [],
  );

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(song.url);
      setCopied(true);
      clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  function togglePlay() {
    const audio = audioRef.current;
    if (!audio) return;

    if (audio.paused) {
      const playing = audio.play();
      if (playing?.catch) playing.catch(() => setIsPlaying(false));
    } else {
      audio.pause();
    }
  }

  function handleSeek(event) {
    const audio = audioRef.current;
    if (!audio || !duration) return;
    audio.currentTime = Number(event.target.value);
    setCurrentTime(audio.currentTime);
  }

  return (
    <motion.div
      key="success"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-col items-center gap-6 text-center"
    >
      <audio
        ref={audioRef}
        src={song.url}
        preload="metadata"
        onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
        onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
        onEnded={() => {
          setIsPlaying(false);
          setCurrentTime(0);
        }}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onError={() => setIsPlaying(false)}
        className="hidden"
      />

      <Vinyl cover={song.cover} isPlaying={isPlaying} onToggle={togglePlay} />

      <div>
        <p className="text-2xl font-semibold tracking-tight">{song.name}</p>
        <p className="mt-1 text-sm text-muted">作者 · {song.singer}</p>
      </div>

      <div className="flex w-full max-w-[330px] items-center gap-2.5">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? '暂停播放' : '播放音频'}
          className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-accent text-white transition-transform hover:scale-105"
        >
          {isPlaying ? (
            <Pause size={13} weight="fill" aria-hidden="true" />
          ) : (
            <Play size={13} weight="fill" className="ml-0.5" aria-hidden="true" />
          )}
        </button>
        <span className="shrink-0 text-[11px] tabular-nums text-muted">
          {formatTime(currentTime)}
        </span>
        <input
          type="range"
          min="0"
          max={duration || 0}
          step="0.1"
          value={currentTime}
          onChange={handleSeek}
          aria-label="播放进度"
          className="h-1 min-w-0 flex-1 cursor-pointer appearance-none rounded-full bg-line accent-accent"
        />
        <span className="shrink-0 text-[11px] tabular-nums text-muted">
          {formatTime(duration)}
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <motion.a
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          href={`/api/download?music_url=${encodeURIComponent(musicUrl)}&format=${format}`}
          className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-accent/90"
        >
          <DownloadSimple size={17} aria-hidden="true" />
          下载音频
        </motion.a>
        <div className="relative">
          <select
            value={format}
            onChange={(event) => setFormat(event.target.value)}
            aria-label="下载格式"
            className="cursor-pointer appearance-none rounded-full border border-line bg-white py-3 pl-4 pr-9 text-sm text-ink transition-colors hover:border-accent/50"
          >
            <option value="m4a">M4A</option>
            <option value="mp3">MP3</option>
          </select>
          <CaretDown
            size={12}
            className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-5 py-3 text-sm text-ink transition-colors hover:border-accent/50"
        >
          {copied ? <Check size={17} aria-hidden="true" /> : <Copy size={17} aria-hidden="true" />}
          {copied ? '已复制' : '复制链接'}
        </motion.button>
      </div>
      <p className="text-xs text-muted/70">
        点击唱片中央播放或暂停 · 也可
        <a
          href={song.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mx-1 underline underline-offset-2 hover:text-accent"
        >
          在浏览器打开
        </a>
      </p>
    </motion.div>
  );
}

function ErrorState({ error }) {
  return (
    <motion.div
      key="error"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.35 }}
      className="flex flex-col items-center gap-4 text-center"
    >
      <span className="grid h-14 w-14 place-items-center rounded-full bg-accent/10 text-accent">
        <WarningCircle size={30} aria-hidden="true" />
      </span>
      <p className="text-lg font-medium">没能读出这条作品</p>
      <p className="max-w-[36ch] text-sm leading-relaxed text-muted">{error}</p>
      <p className="text-xs text-muted/70">请确认链接完整、作品未被删除后再试</p>
    </motion.div>
  );
}

export default function VisualPanel({ status, song, error, musicUrl }) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.aside
      initial={reduceMotion ? false : { opacity: 0, scale: 0.97, x: 20 }}
      animate={{ opacity: 1, scale: 1, x: 0 }}
      transition={{
        duration: reduceMotion ? 0 : 0.7,
        delay: reduceMotion ? 0 : 0.15,
        ease: [0.16, 1, 0.3, 1],
      }}
      className="relative overflow-hidden rounded-[2.5rem] border border-line bg-white/75 p-7 backdrop-blur-xl md:p-10"
    >
      <div
        className="absolute inset-0 opacity-[0.05]"
        style={{
          backgroundImage: "url('/assets/images/bg-header.jpg')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
        aria-hidden="true"
      />
      <div
        className="relative flex min-h-[390px] flex-col justify-between gap-8"
        aria-live="polite"
      >
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium tracking-[0.2em] text-muted uppercase">作品预览</p>
          <span className="breath h-2 w-2 rounded-full bg-accent/70" aria-hidden="true" />
        </div>

        <AnimatePresence mode="wait" initial={false}>
          {status === 'loading' ? (
            <LoadingState />
          ) : status === 'success' && song ? (
            <SuccessState key={musicUrl} song={song} musicUrl={musicUrl} />
          ) : status === 'error' ? (
            <ErrorState error={error} />
          ) : (
            <EmptyState />
          )}
        </AnimatePresence>
      </div>
    </motion.aside>
  );
}
