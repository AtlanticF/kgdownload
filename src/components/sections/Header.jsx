import { Waveform } from '@phosphor-icons/react';

export default function Header() {
  return (
    <header className="mx-auto flex max-w-[1400px] items-center justify-between px-4 py-6 md:px-10">
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-accent text-white">
          <Waveform size={22} weight="bold" aria-hidden="true" />
        </span>
        <div>
          <p className="font-sans text-lg font-semibold tracking-tight">声集</p>
          <p className="text-xs text-muted">kgdownload · 作品音频解析</p>
        </div>
      </div>
      <span className="rounded-full border border-line px-3 py-1.5 text-xs text-muted">
        开源项目 · MIT
      </span>
    </header>
  );
}
