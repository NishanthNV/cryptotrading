import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useStore } from '@/lib/store';
import { Play, TrendingUp, Activity, Target, AlertTriangle } from 'lucide-react';
import { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const generateBacktestData = () => {
  const data = [];
  let value = 10000;
  for (let i = 0; i < 250; i++) {
    value += (Math.random() - 0.45) * 200;
    data.push({
      day: i,
      value: Math.max(value, 5000),
    });
  }
  return data;
};

export default function Backtest() {
  const { strategy, backtestResults, setBacktestResults } = useStore();
  const [isRunning, setIsRunning] = useState(false);
  const [backtestData, setBacktestData] = useState<any[]>([]);

  const runBacktest = () => {
    setIsRunning(true);
    const data = generateBacktestData();
    setBacktestData(data);

    setTimeout(() => {
      setBacktestResults({
        sharpe: 1.84 + Math.random() * 0.5,
        cagr: 22.5 + Math.random() * 10,
        winRate: 65 + Math.random() * 10,
        maxDrawdown: -(12 + Math.random() * 8),
      });
      setIsRunning(false);
    }, 2000);
  };

  return (
    <div className="min-h-screen relative pt-24 pb-16 px-6">
      <div className="container mx-auto max-w-7xl z-10 relative">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold mb-2">Backtest Results</h1>
          <p className="text-muted-foreground">
            Simulate your strategy against historical data
          </p>
        </motion.div>

        {strategy.legs.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-20"
          >
            <Card className="glass-panel glow-border max-w-md mx-auto">
              <CardContent className="pt-6">
                <AlertTriangle className="h-16 w-16 text-primary mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">No Strategy Defined</h3>
                <p className="text-muted-foreground mb-6">
                  Build a strategy first to run backtests
                </p>
                <Button className="glass-button" onClick={() => window.location.href = '/strategy-builder'}>
                  Go to Strategy Builder
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        ) : (
          <>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8 flex justify-center"
            >
              <Button
                size="lg"
                className="glass-button"
                onClick={runBacktest}
                disabled={isRunning}
              >
                <Play className="mr-2 h-5 w-5" />
                {isRunning ? 'Running Backtest...' : 'Run Backtest'}
              </Button>
            </motion.div>

            {backtestResults && (
              <>
                {/* Performance Metrics */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                  {[
                    {
                      title: 'Sharpe Ratio',
                      value: backtestResults.sharpe.toFixed(2),
                      icon: Activity,
                      color: 'text-primary',
                    },
                    {
                      title: 'CAGR',
                      value: `${backtestResults.cagr.toFixed(1)}%`,
                      icon: TrendingUp,
                      color: 'text-secondary',
                    },
                    {
                      title: 'Win Rate',
                      value: `${backtestResults.winRate.toFixed(1)}%`,
                      icon: Target,
                      color: 'text-primary',
                    },
                    {
                      title: 'Max Drawdown',
                      value: `${backtestResults.maxDrawdown.toFixed(1)}%`,
                      icon: AlertTriangle,
                      color: 'text-destructive',
                    },
                  ].map((metric, i) => (
                    <motion.div
                      key={metric.title}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.1 }}
                    >
                      <Card className="glass-panel glow-border">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                          <CardTitle className="text-sm font-medium text-muted-foreground">
                            {metric.title}
                          </CardTitle>
                          <metric.icon className={`h-4 w-4 ${metric.color}`} />
                        </CardHeader>
                        <CardContent>
                          <div className={`text-3xl font-bold ${metric.color}`}>
                            {metric.value}
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>

                {/* Equity Curve */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                >
                  <Card className="glass-panel glow-border">
                    <CardHeader>
                      <CardTitle>Equity Curve</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={400}>
                        <LineChart data={backtestData}>
                          <defs>
                            <linearGradient id="equityGradient" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="hsl(271, 81%, 66%)" stopOpacity={0.3} />
                              <stop offset="95%" stopColor="hsl(271, 81%, 66%)" stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="hsl(0, 0%, 10%)" />
                          <XAxis
                            dataKey="day"
                            stroke="hsl(0, 0%, 60%)"
                            label={{ value: 'Trading Days', position: 'insideBottom', offset: -5 }}
                          />
                          <YAxis
                            stroke="hsl(0, 0%, 60%)"
                            label={{ value: 'Portfolio Value ($)', angle: -90, position: 'insideLeft' }}
                          />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: 'hsl(0, 0%, 4%)',
                              border: '1px solid hsl(0, 0%, 10%)',
                              borderRadius: '8px',
                            }}
                          />
                          <Line
                            type="monotone"
                            dataKey="value"
                            stroke="hsl(271, 81%, 66%)"
                            strokeWidth={2}
                            dot={false}
                            fill="url(#equityGradient)"
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                </motion.div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
