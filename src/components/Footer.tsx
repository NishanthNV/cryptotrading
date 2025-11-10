import { motion } from 'framer-motion';

export const Footer = () => {
  return (
    <motion.footer
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="glass-panel border-t mt-auto"
    >
      <div className="container mx-auto px-6 py-6 text-center text-sm text-muted-foreground">
        <p>© 2025 TradeLens AI. Built with precision and motion.</p>
      </div>
    </motion.footer>
  );
};
