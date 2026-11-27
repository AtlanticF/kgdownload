import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, CircleNotch } from '@phosphor-icons/react';
import Button from '../ui/Button.jsx';
import TextField from '../ui/TextField.jsx';
import StatusDot from '../ui/StatusDot.jsx';

export default function HeroForm({ status, onSubmit }) {
  const [url, setUrl] = useState('');
  const reduceMotion = useReducedMotion();
  const loading = status === 'loading';

  const container = {
    hidden: {},
    show: {
      transition: {
        staggerChildren: reduceMotion ? 0 : 0.09,
        delayChildren: reduceMotion ? 0 : 0.05,
      },
    },
  };

  const item = {
    hidden: reduceMotion ? {} : { opacity: 0, y: 18 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: reduceMotion ? 0 : 0.55, ease: [0.16, 1, 0.3, 1] },
    },
  };

  function handleSubmit(event) {
    event.preventDefault();
    if (!url.trim() || loading) return;
    onSubmit(url.trim());
  }

  return (
    <motion.section variants={container} initial="hidden" animate="show">
      <motion.p
        variants={item}
        className="text-xs font-medium tracking-[0.22em] text-accent uppercase"
      >
        全民K歌 · 作品解析
      </motion.p>

      <motion.h1
        variants={item}
        className="mt-5 text-4xl font-semibold leading-[1.12] tracking-tighter md:text-6xl"
      >
        把喜欢的声音，
        <br />
        留在手里。
      </motion.h1>

      <motion.p variants={item} className="mt-6 max-w-[65ch] text-base leading-relaxed text-muted">
        粘贴一条全民K歌作品链接，读出它的封面、歌名与播放地址。不上传、不存储任何音频，只帮你找到原本就属于你的那一段。
      </motion.p>

      <motion.form variants={item} onSubmit={handleSubmit} className="mt-9 flex flex-col gap-4">
        <TextField
          id="music-url"
          label="作品链接"
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          placeholder="粘贴 node.kg.qq.com/play?s=... 形式的链接"
          disabled={loading}
        />

        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <Button type="submit" disabled={loading || !url.trim()}>
            {loading ? (
              <>
                <CircleNotch size={18} className="animate-spin" aria-hidden="true" />
                正在解析
              </>
            ) : (
              <>
                解析并获取音频
                <ArrowRight size={18} aria-hidden="true" />
              </>
            )}
          </Button>
          <StatusDot label={loading ? '正在读取作品信息' : '仅解析，不托管歌曲'} />
        </div>
      </motion.form>

      <motion.p variants={item} className="mt-5 text-xs text-muted/70">
        支持 kg.qq.com / kg2.qq.com 分享链接与播放页地址
      </motion.p>
    </motion.section>
  );
}
