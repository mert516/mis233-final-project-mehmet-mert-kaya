import React from 'react';
import { PanelProps } from '@grafana/data';
import { SimpleOptions } from 'types';
import { css, cx } from '@emotion/css';
import { useStyles2, useTheme2 } from '@grafana/ui';
import { PanelDataErrorView } from '@grafana/runtime';

interface Props extends PanelProps<SimpleOptions> {}

const getStyles = () => ({
  wrapper: css`
    font-family: Open Sans;
    position: relative;
  `,
  svg: css`
    position: absolute;
    top: 0;
    left: 0;
  `,
  textBox: css`
    position: absolute;
    bottom: 0;
    left: 0;
    padding: 10px;
  `,
});

export const SimplePanel: React.FC<Props> = ({ options, data, width, height, fieldConfig, id }) => {
  const theme = useTheme2();
  const styles = useStyles2(getStyles);
  const [aiSummary, setAiSummary] = React.useState('');
const [aiLoading, setAiLoading] = React.useState(false);
const [aiError, setAiError] = React.useState('');

const createAiSummary = async () => {
  const field = data.series[0]?.fields.find((item) => item.type === 'number');
  const values = field
    ? Array.from(field.values as ArrayLike<number | null>).filter(
        (value): value is number => typeof value === 'number'
      )
    : [];

  if (values.length === 0) {
    setAiError('Analiz edilecek sayısal veri yok.');
    return;
  }

  setAiLoading(true);
  setAiError('');

  try {
    const response = await fetch('http://127.0.0.1:11434/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'llama3.2:3b',
        prompt: `Bu Grafana verisini Türkçe ve kısa analiz et. Eğilimi ve en yüksek/en düşük değerleri belirt. Veriler: ${values.slice(-24).join(', ')}`,
        stream: false,
      }),
    });

    if (!response.ok) {
      throw new Error(`Ollama HTTP ${response.status}`);
    }

    const result = await response.json();
    setAiSummary(result.response);
  } catch (error) {
    setAiError(error instanceof Error ? error.message : 'AI isteği başarısız.');
  } finally {
    setAiLoading(false);
  }
};
  const [liveValue, setLiveValue] = React.useState<number | null>(null);

React.useEffect(() => {
  const socket = new WebSocket('ws://localhost:3001');

  socket.onmessage = (event) => {
    const message = JSON.parse(event.data);
    setLiveValue(message.value);
  };

  return () => socket.close();
}, []);
  const [clicked, setClicked] = React.useState(false);
  if (data.series.length === 0) {
    return (
      <div style={{ width, height, position: 'relative' }}>
        <PanelDataErrorView fieldConfig={fieldConfig} panelId={id} data={data} needsStringField />
        <div style={{ position: 'absolute', bottom: 8, left: 8, zIndex: 1 }}>
          Developed by Mehmet Mert Kaya
        </div>
        <div>Canlı WebSocket değeri: {liveValue ?? 'bağlanıyor...'}</div>
      </div>
    );
  }

  const field = data.series[0]?.fields.find((item) => item.type === 'number');
  const lastValue =
    field && field.values.length > 0
    ? String(field.values[field.values.length - 1])
      : 'Veri yok';

  return (
    <div
      className={cx(
        styles.wrapper,
        css`
          width: ${width}px;
          height: ${height}px;
        `
      )}
    >
      <svg
        className={styles.svg}
        width={width}
        height={height}
        xmlns="http://www.w3.org/2000/svg"
        xmlnsXlink="http://www.w3.org/1999/xlink"
        viewBox={`-${width / 2} -${height / 2} ${width} ${height}`}
      >
        <g>
        <circle
  data-testid="simple-panel-circle"
  style={{
    fill: options.circleColor || theme.colors.primary.main,
    cursor: 'pointer',
    opacity: clicked ? 0.5 : 1,
  }}
  onClick={() => setClicked((value) => !value)}
  r={Math.min(width, height) * 0.2}
/>
        </g>
      </svg>

      <div className={styles.textBox}>
        <div>Developed by Mehmet Mert Kaya</div>
        <div>Canlı WebSocket değeri: {liveValue ?? 'bağlanıyor...'}</div>
        <div>Son değer: {lastValue}</div>

        {options.showSeriesCount && (
          <div
  data-testid="simple-panel-series-counter"
  style={{
    fontSize:
      options.seriesCountSize === 'lg'
        ? 22
        : options.seriesCountSize === 'md'
          ? 16
          : 12,
  }}
>
  Number of series: {data.series.length}
</div>
        )}
<button onClick={createAiSummary} disabled={aiLoading}>
  {aiLoading ? 'Analiz ediliyor...' : 'AI ile analiz et'}
</button>

{aiError && <div>Hata: {aiError}</div>}
{aiSummary && <div>AI özeti: {aiSummary}</div>}
        <div>Text option value: {options.text}</div>
      </div>
    </div>
  );
};
