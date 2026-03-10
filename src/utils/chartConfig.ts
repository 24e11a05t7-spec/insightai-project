// Shared chart palette used across all visualizations
export const CHART_COLORS = [
  'rgba(0, 229, 255, 0.8)',
  'rgba(124, 58, 237, 0.8)',
  'rgba(245, 158, 11, 0.8)',
  'rgba(16, 185, 129, 0.8)',
  'rgba(239, 68, 68, 0.8)',
  'rgba(59, 130, 246, 0.8)',
];

export const CHART_BORDERS = CHART_COLORS.map((c) => c.replace('0.8', '1'));

/**
 * Builds Chart.js axis scale config, adapting colors to the active theme.
 */
export function buildScaleConfig(theme: 'dark' | 'light') {
  const gridColor =
    theme === 'dark'
      ? 'rgba(30, 42, 58, 0.2)'
      : 'rgba(226, 232, 240, 0.5)';
  const tickColor = theme === 'dark' ? '#8896aa' : '#64748b';

  return {
    x: {
      grid: { color: gridColor, drawBorder: false },
      ticks: { color: tickColor, font: { size: 10 } },
    },
    y: {
      grid: { color: gridColor, drawBorder: false },
      ticks: { color: tickColor, font: { size: 10 } },
    },
  };
}

/**
 * Builds Chart.js plugin config (legend, tooltip, zoom) for the given theme.
 */
export function buildPluginConfig(theme: 'dark' | 'light') {
  return {
    legend: {
      position: 'top' as const,
      labels: {
        color: theme === 'dark' ? '#8896aa' : '#64748b',
        font: { family: 'DM Sans', size: 11 },
        usePointStyle: true,
        padding: 20,
      },
    },
    zoom: {
      zoom: {
        wheel: { enabled: true },
        pinch: { enabled: true },
        mode: 'xy' as const,
      },
      pan: { enabled: true, mode: 'xy' as const },
    },
    tooltip: {
      enabled: true,
      backgroundColor:
        theme === 'dark'
          ? 'rgba(13, 17, 23, 0.95)'
          : 'rgba(255, 255, 255, 0.95)',
      titleColor: '#00e5ff',
      titleFont: { family: 'Syne', size: 13, weight: 'bold' as const },
      bodyColor: theme === 'dark' ? '#e8edf5' : '#0f172a',
      bodyFont: { family: 'DM Sans', size: 12 },
      borderColor: 'rgba(0, 229, 255, 0.3)',
      borderWidth: 1,
      padding: 12,
      boxPadding: 8,
      usePointStyle: true,
      cornerRadius: 12,
      callbacks: {
        label(context: { dataset: { label?: string }; parsed: { y?: number } | number }) {
          let label = (context.dataset.label ?? '') + ': ';
          const val =
            typeof context.parsed === 'object' && context.parsed !== null
              ? (context.parsed as { y?: number }).y
              : context.parsed;
          if (val != null) {
            label += new Intl.NumberFormat('en-US').format(val as number);
          }
          return label;
        },
      },
    },
  };
}
