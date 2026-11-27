const steps = [
  {
    number: '01',
    title: '复制作品链接',
    text: '在全民K歌 App 里分享作品并复制链接，或直接复制 PC 播放页地址。',
  },
  {
    number: '02',
    title: '粘贴并解析',
    text: '把链接放进上面的输入框，服务会读出封面、歌名与播放地址。',
  },
  {
    number: '03',
    title: '打开并另存',
    text: '在新标签页打开音频，右键选择「另存为」保存到本地。',
  },
];

export default function Steps() {
  return (
    <section className="mt-20 border-t border-line pt-10 md:mt-28">
      <div className="grid divide-y divide-line md:grid-cols-3 md:divide-x md:divide-y-0">
        {steps.map((step) => (
          <div key={step.number} className="px-0 py-7 first:pl-0 md:px-8 md:first:pl-0">
            <p className="text-xs font-medium tracking-[0.18em] text-accent">{step.number}</p>
            <h2 className="mt-3 text-base font-semibold tracking-tight">{step.title}</h2>
            <p className="mt-2 max-w-[38ch] text-sm leading-relaxed text-muted">{step.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
