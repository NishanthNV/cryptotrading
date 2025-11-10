import { useEffect, useRef } from 'react';

interface TradingViewChartProps {
  symbol?: string;
  height?: number;
}

export const TradingViewChart = ({ symbol = 'BTCUSD', height = 500 }: TradingViewChartProps) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Clear previous widget
    containerRef.current.innerHTML = '';

    const script = document.createElement('script');
    script.src = 'https://s3.tradingview.com/tv.js';
    script.async = true;
    script.onload = () => {
      if (typeof (window as any).TradingView !== 'undefined') {
        new (window as any).TradingView.widget({
          autosize: true,
          symbol: `BINANCE:${symbol}`,
          interval: '60',
          timezone: 'Etc/UTC',
          theme: 'dark',
          style: '1',
          locale: 'en',
          toolbar_bg: '#000000',
          enable_publishing: false,
          backgroundColor: '#000000',
          gridColor: 'rgba(255, 255, 255, 0.06)',
          hide_top_toolbar: false,
          hide_legend: false,
          save_image: false,
          container_id: containerRef.current?.id,
          studies: [
            'RSI@tv-basicstudies',
            'MASimple@tv-basicstudies',
            'MACD@tv-basicstudies'
          ],
          overrides: {
            'paneProperties.background': '#000000',
            'paneProperties.backgroundType': 'solid',
            'scalesProperties.textColor': '#999999',
            'mainSeriesProperties.candleStyle.upColor': '#a855f7',
            'mainSeriesProperties.candleStyle.downColor': '#14b8a6',
            'mainSeriesProperties.candleStyle.borderUpColor': '#a855f7',
            'mainSeriesProperties.candleStyle.borderDownColor': '#14b8a6',
            'mainSeriesProperties.candleStyle.wickUpColor': '#a855f7',
            'mainSeriesProperties.candleStyle.wickDownColor': '#14b8a6',
          }
        });
      }
    };
    document.head.appendChild(script);

    return () => {
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };
  }, [symbol]);

  return (
    <div
      ref={containerRef}
      id={`tradingview-widget-${symbol}`}
      className="w-full rounded-xl overflow-hidden"
      style={{ height: `${height}px` }}
    />
  );
};
