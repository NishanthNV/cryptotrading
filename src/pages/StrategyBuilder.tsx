import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useStore, type OptionLeg, type Indicator } from '@/lib/store';
import { Plus, Trash2, TrendingUp } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useState } from 'react';
import { Input } from '@/components/ui/input';

const indicators: Indicator[] = ['RSI', 'MACD', 'EMA', 'SMA'];

const generatePayoffData = (legs: OptionLeg[]) => {
  const data = [];
  for (let price = 80; price <= 120; price += 2) {
    let payoff = 0;
    legs.forEach((leg) => {
      const intrinsic =
        leg.type === 'call'
          ? Math.max(0, price - leg.strike)
          : Math.max(0, leg.strike - price);
      payoff += (leg.action === 'buy' ? 1 : -1) * intrinsic * leg.quantity;
    });
    data.push({ price, payoff });
  }
  return data;
};

export default function StrategyBuilder() {
  const { strategy, addLeg, removeLeg, toggleIndicator } = useStore();
  const [newLeg, setNewLeg] = useState<Omit<OptionLeg, 'id'>>({
    type: 'call',
    strike: 100,
    action: 'buy',
    quantity: 1,
  });

  // Indian market analyzer states
  const [tickerInput, setTickerInput] = useState('');
  const [dataInput, setDataInput] = useState('');
  const [analysisResults, setAnalysisResults] = useState<
    {
      ticker: string;
      years: string[];
      prices: number[];
      yoy: number[]; // percent
      avgYoY: number;
      positiveCount: number;
      suggestion: string;
    }[]
  >([]);

  const payoffData = generatePayoffData(strategy.legs);

  const handleAddLeg = () => {
    addLeg({
      ...newLeg,
      id: Date.now().toString(),
    });
  };

  // Parse pasted data format. Expected formats supported:
  // 1) Multiple lines: TICKER,2020:100,2021:120,2022:140
  // 2) For single ticker you can paste: 2020:100,2021:120,2022:140 and set ticker above
  const parseAndAnalyze = (tickerField: string, raw: string) => {
    const lines = raw
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    const entries: { ticker: string; map: Record<string, number> }[] = [];

    if (lines.length === 0) return [];

    lines.forEach((line) => {
      const parts = line.split(',').map((p) => p.trim());
      // If first part contains year:value then we assume single-ticker line
      const firstIsYear = /^\d{4}:/.test(parts[0]);
      if (firstIsYear) {
        // use tickerField from input
        const map: Record<string, number> = {};
        parts.forEach((p) => {
          const [y, v] = p.split(':');
          const n = Number(v?.replace(/[^0-9.\-]/g, ''));
          if (y && !Number.isNaN(n)) map[y] = n;
        });
        if (tickerField.trim()) entries.push({ ticker: tickerField.trim().toUpperCase(), map });
      } else {
        // first part is ticker
        const ticker = parts[0].toUpperCase();
        const map: Record<string, number> = {};
        parts.slice(1).forEach((p) => {
          const [y, v] = p.split(':');
          const n = Number(v?.replace(/[^0-9.\-]/g, ''));
          if (y && !Number.isNaN(n)) map[y] = n;
        });
        entries.push({ ticker, map });
      }
    });

    const analyze = (ticker: string, map: Record<string, number>) => {
      const years = Object.keys(map).sort();
      const prices = years.map((y) => map[y]);
      const yoy: number[] = [];
      for (let i = 1; i < prices.length; i++) {
        const prev = prices[i - 1];
        const cur = prices[i];
        if (prev === 0) {
          yoy.push(0);
        } else {
          yoy.push(((cur - prev) / Math.abs(prev)) * 100);
        }
      }
      const positiveCount = yoy.filter((v) => v > 0).length;
      const avgYoY = yoy.length ? yoy.reduce((a, b) => a + b, 0) / yoy.length : 0;

      let suggestion = 'Insufficient data';
      if (yoy.length >= 1) {
        if (avgYoY >= 15 && positiveCount === yoy.length) {
          suggestion = 'Strong growth — consistent and high YoY increases. Consider long-term positions.';
        } else if (positiveCount >= Math.ceil(yoy.length * 0.75)) {
          suggestion = 'Consistent growth — mostly positive YoY. Worth further fundamental review.';
        } else if (avgYoY > 0) {
          suggestion = 'Moderate growth — mixed performance. Use caution and additional checks.';
        } else {
          suggestion = 'Declining or volatile — not suitable for a growth-only strategy.';
        }
      }

      return {
        ticker,
        years,
        prices,
        yoy,
        avgYoY: Number(avgYoY.toFixed(2)),
        positiveCount,
        suggestion,
      };
    };

    return entries.map((e) => analyze(e.ticker, e.map));
  };

  const handleAnalyze = () => {
    let results: any[] = [];
    try {
      results = parseAndAnalyze(tickerInput, dataInput);
    } catch (e) {
      results = [];
    }
    setAnalysisResults(results);
  };

  return (
    <div className="min-h-screen relative pt-24 pb-16 px-6">
      <div className="container mx-auto max-w-7xl z-10 relative">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold mb-2">Strategy Builder</h1>
          <p className="text-muted-foreground">
            Design and visualize your option strategies
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left Panel - Strategy Legs */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-1"
          >
            <Card className="glass-panel glow-border">
              <CardHeader>
                <CardTitle>Option Legs</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {strategy.legs.map((leg) => (
                  <motion.div
                    key={leg.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="glass-panel p-4 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-medium">
                        {leg.action === 'buy' ? '+ ' : '- '}
                        {leg.quantity}x {leg.type.toUpperCase()}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Strike: ${leg.strike}
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeLeg(leg.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </motion.div>
                ))}

                <div className="glass-panel p-4 space-y-3">
                  <select
                    className="w-full bg-muted/20 border border-border rounded-lg px-3 py-2"
                    value={newLeg.type}
                    onChange={(e) =>
                      setNewLeg({ ...newLeg, type: e.target.value as 'call' | 'put' })
                    }
                  >
                    <option value="call">Call</option>
                    <option value="put">Put</option>
                  </select>

                  <select
                    className="w-full bg-muted/20 border border-border rounded-lg px-3 py-2"
                    value={newLeg.action}
                    onChange={(e) =>
                      setNewLeg({ ...newLeg, action: e.target.value as 'buy' | 'sell' })
                    }
                  >
                    <option value="buy">Buy</option>
                    <option value="sell">Sell</option>
                  </select>

                  <input
                    type="number"
                    placeholder="Strike"
                    className="w-full bg-muted/20 border border-border rounded-lg px-3 py-2"
                    value={newLeg.strike}
                    onChange={(e) =>
                      setNewLeg({ ...newLeg, strike: Number(e.target.value) })
                    }
                  />

                  <input
                    type="number"
                    placeholder="Quantity"
                    className="w-full bg-muted/20 border border-border rounded-lg px-3 py-2"
                    value={newLeg.quantity}
                    onChange={(e) =>
                      setNewLeg({ ...newLeg, quantity: Number(e.target.value) })
                    }
                  />

                  <Button onClick={handleAddLeg} className="w-full glass-button">
                    <Plus className="mr-2 h-4 w-4" />
                    Add Leg
                  </Button>
                </div>

                <div className="space-y-2">
                  <div className="text-sm font-medium">Indicators</div>
                  <div className="flex flex-wrap gap-2">
                    {indicators.map((indicator) => (
                      <Badge
                        key={indicator}
                        variant={
                          strategy.indicators.includes(indicator)
                            ? 'default'
                            : 'outline'
                        }
                        className="cursor-pointer"
                        onClick={() => toggleIndicator(indicator)}
                      >
                        {indicator}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Right Panel - Payoff Chart */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-2"
          >
            <Card className="glass-panel glow-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Payoff Diagram
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart data={payoffData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(0, 0%, 10%)" />
                    <XAxis
                      dataKey="price"
                      stroke="hsl(0, 0%, 60%)"
                      label={{ value: 'Price', position: 'insideBottom', offset: -5 }}
                    />
                    <YAxis
                      stroke="hsl(0, 0%, 60%)"
                      label={{ value: 'P&L', angle: -90, position: 'insideLeft' }}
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
                      dataKey="payoff"
                      stroke="hsl(271, 81%, 66%)"
                      strokeWidth={3}
                      dot={false}
                    />
                    <Line
                      type="monotone"
                      data={[
                        { price: 80, zero: 0 },
                        { price: 120, zero: 0 },
                      ]}
                      dataKey="zero"
                      stroke="hsl(0, 0%, 30%)"
                      strokeWidth={1}
                      strokeDasharray="5 5"
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>

                {strategy.legs.length === 0 && (
                  <div className="text-center py-12 text-muted-foreground">
                    Add option legs to visualize your strategy
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
