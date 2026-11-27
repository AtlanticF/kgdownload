import { motion } from 'framer-motion';

export default function Button({ children, className = '', disabled = false, ...props }) {
  const interactive = disabled ? undefined : { scale: 1.02 };

  return (
    <motion.button
      whileHover={interactive}
      whileTap={disabled ? undefined : { scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 300, damping: 24 }}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-full bg-accent px-6 py-3.5 text-[15px] font-medium text-white transition-colors hover:bg-accent/90 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
}
