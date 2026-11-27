export default function SiteFooter() {
  return (
    <footer className="border-t border-line/70">
      <div className="mx-auto flex max-w-[1400px] flex-col gap-3 px-4 py-8 text-xs leading-relaxed text-muted md:flex-row md:items-center md:justify-between md:px-10">
        <p>本站不托管任何歌曲，音频所有权归原作者所有。请遵守当地法律与平台条款。</p>
        <p>React · Node.js · MIT License</p>
      </div>
    </footer>
  );
}
