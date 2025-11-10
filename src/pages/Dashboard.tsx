import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, Activity, DollarSign, BarChart3 } from 'lucide-react';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TradingViewChart } from '@/components/TradingViewChart';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

const performanceData = [
  { date: 'Jan', value: 1000 },
  { date: 'Feb', value: 1200 },
  { date: 'Mar', value: 1100 },
  { date: 'Apr', value: 1400 },
  { date: 'May', value: 1600 },
  { date: 'Jun', value: 1800 },
];

const volumeData = [
  { date: 'Mon', volume: 400 },
  { date: 'Tue', volume: 300 },
  { date: 'Wed', volume: 500 },
  { date: 'Thu', volume: 450 },
  { date: 'Fri', volume: 600 },
];

const cryptoSymbols = ['BTCUSD', 'ETHUSD', 'SOLUSD', 'BNBUSD'];

export default function Dashboard() {
  const [selectedSymbol, setSelectedSymbol] = useState('BTCUSD');
  return (
    <div className="min-h-screen relative pt-24 pb-16 px-6">
      <div className="container mx-auto max-w-7xl z-10 relative">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold mb-2">Dashboard</h1>
          <p className="text-muted-foreground">
            Monitor your trading strategies and performance
          </p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[
            {
              title: 'Total Value',
              value: '$24,580',
              change: '+12.5%',
              icon: DollarSign,
            },
            {
              title: 'Win Rate',
              value: '68.4%',
              change: '+3.2%',
              icon: TrendingUp,
            },
            {
              title: 'Active Strategies',
              value: '12',
              change: '+2',
              icon: BarChart3,
            },
            {
              title: 'Sharpe Ratio',
              value: '1.84',
              change: '+0.12',
              icon: Activity,
            },
          ].map((stat, i) => (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className="glass-panel glow-border">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    {stat.title}
                  </CardTitle>
                  <stat.icon className="h-4 w-4 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stat.value}</div>
                  <p className="text-xs text-primary mt-1">{stat.change}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Live Trading Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mb-6"
        >
          <Card className="glass-panel glow-border">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Live Market Data</CardTitle>
                <div className="flex gap-2">
                  {cryptoSymbols.map((symbol) => (
                    <Button
                      key={symbol}
                      variant={selectedSymbol === symbol ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setSelectedSymbol(symbol)}
                      className="text-xs"
                    >
                      {symbol.replace('USD', '')}
                    </Button>
                  ))}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <TradingViewChart symbol={selectedSymbol} height={500} />
            </CardContent>
          </Card>
        </motion.div>

        {/* Charts */}
        <div className="grid lg:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Card className="glass-panel glow-border">
              <CardHeader>
                <CardTitle>Portfolio Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={performanceData}>
                    <defs>
                      <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(271, 81%, 66%)" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="hsl(271, 81%, 66%)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(0, 0%, 10%)" />
                    <XAxis dataKey="date" stroke="hsl(0, 0%, 60%)" />
                    <YAxis stroke="hsl(0, 0%, 60%)" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(0, 0%, 4%)',
                        border: '1px solid hsl(0, 0%, 10%)',
                        borderRadius: '8px',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="value"
                      stroke="hsl(271, 81%, 66%)"
                      strokeWidth={2}
                      fill="url(#colorValue)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6 }}
          >
            <Card className="glass-panel glow-border">
              <CardHeader>
                <CardTitle>Trading Volume</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={volumeData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(0, 0%, 10%)" />
                    <XAxis dataKey="date" stroke="hsl(0, 0%, 60%)" />
                    <YAxis stroke="hsl(0, 0%, 60%)" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(0, 0%, 4%)',
                        border: '1px solid hsl(0, 0%, 10%)',
                        borderRadius: '8px',
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="volume"
                      stroke="hsl(173, 80%, 40%)"
                      strokeWidth={2}
                      dot={{ fill: 'hsl(173, 80%, 40%)' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
