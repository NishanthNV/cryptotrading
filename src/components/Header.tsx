import { motion } from 'framer-motion';
import { NavLink } from '@/components/NavLink';
import { Button } from '@/components/ui/button';
import { BarChart3 } from 'lucide-react';

export const Header = () => {
  return (
    <motion.header
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="fixed top-0 left-0 right-0 z-50 glass-panel border-b"
    >
      <div className="container mx-auto px-6 h-16 flex items-center justify-between">
        <NavLink to="/" className="flex items-center gap-2">
          <BarChart3 className="h-6 w-6 text-primary" />
          <span className="text-xl font-bold glow-text">TradeLens AI</span>
        </NavLink>

        <nav className="hidden md:flex items-center gap-6">
          <NavLink
            to="/"
            className="text-muted-foreground hover:text-foreground transition-colors"
            activeClassName="text-foreground font-medium"
          >
            Home
          </NavLink>
          <NavLink
            to="/dashboard"
            className="text-muted-foreground hover:text-foreground transition-colors"
            activeClassName="text-foreground font-medium"
          >
            Dashboard
          </NavLink>
          <NavLink
            to="/strategy-builder"
            className="text-muted-foreground hover:text-foreground transition-colors"
            activeClassName="text-foreground font-medium"
          >
            Strategy Builder
          </NavLink>
          <NavLink
            to="/backtest"
            className="text-muted-foreground hover:text-foreground transition-colors"
            activeClassName="text-foreground font-medium"
          >
            Backtest
          </NavLink>
        </nav>

        <div className="flex items-center gap-3">
          <Button variant="ghost" className="hidden md:inline-flex">
            Sign In
          </Button>
          <Button className="glass-button">
            Get Started
          </Button>
        </div>
      </div>
    </motion.header>
  );
};
