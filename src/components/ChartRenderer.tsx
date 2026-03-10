import React, { useMemo } from 'react';
import { Bar, Line, Pie, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  LogarithmicScale,
} from 'chart.js';
import zoomPlugin from 'chartjs-plugin-zoom';
import type { ChartDefinition, Theme } from '../types';
import { CHART_COLORS, CHART_BORDERS, buildScaleConfig, buildPluginConfig } from '../utils/chartConfig';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  LogarithmicScale,
  zoomPlugin
);

interface ChartRendererProps {
  chart: ChartDefinition;
  theme: Theme;
}

/**
 * Renders a Chart.js chart (bar, line, pie, or doughnut) from a ChartDefinition.
 * Memoised to avoid unnecessary re-renders when unrelated state changes.
 */
const ChartRenderer = React.memo(({ chart, theme }: ChartRendererProps) => {
  const isPolar = chart.type === 'pie' || chart.type === 'doughnut';

  const options = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index' as const, intersect: false },
      plugins: buildPluginConfig(theme),
      scales: isPolar ? {} : buildScaleConfig(theme),
      animation: { duration: 750, easing: 'easeOutQuart' as const },
    }),
    [theme, isPolar]
  );

  const data = useMemo(() => {
    return {
      labels: chart.labels,
      datasets: chart.datasets.map((ds, i) => {
        const bgColor = isPolar ? CHART_COLORS : CHART_COLORS[i % CHART_COLORS.length];
        const borderColor = isPolar ? '#111720' : CHART_BORDERS[i % CHART_BORDERS.length];

        return {
          ...ds,
          backgroundColor: bgColor,
          borderColor,
          borderWidth: 2,
          hoverBackgroundColor: Array.isArray(bgColor)
            ? bgColor.map((c) => c.replace('0.8', '1'))
            : bgColor.replace('0.8', '1'),
          hoverBorderColor: '#fff',
          hoverBorderWidth: 3,
          tension: 0.4,
          fill: chart.type === 'line',
          pointRadius: chart.type === 'line' ? 4 : 0,
          pointHoverRadius: chart.type === 'line' ? 8 : 0,
          pointHoverBackgroundColor: '#00e5ff',
          pointHoverBorderColor: '#fff',
          pointHoverBorderWidth: 2,
        };
      }),
    };
  }, [chart.labels, chart.datasets, chart.type, isPolar]);

  return (
    <div className="h-full w-full flex items-center justify-center">
      {chart.type === 'bar' && <Bar data={data} options={options} />}
      {chart.type === 'line' && <Line data={data} options={options} />}
      {chart.type === 'pie' && <Pie data={data} options={options} />}
      {chart.type === 'doughnut' && <Doughnut data={data} options={options} />}
    </div>
  );
});

ChartRenderer.displayName = 'ChartRenderer';

export default ChartRenderer;
