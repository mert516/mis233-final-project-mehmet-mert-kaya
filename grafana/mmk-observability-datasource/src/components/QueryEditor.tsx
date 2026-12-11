import React, { ChangeEvent } from 'react';
import { InlineField, Input, Select, Stack } from '@grafana/ui';
import { QueryEditorProps, SelectableValue } from '@grafana/data';
import { DataSource } from '../datasource';
import { MyDataSourceOptions, MyQuery, WeatherMetric } from '../types';

type Props = QueryEditorProps<DataSource, MyQuery, MyDataSourceOptions>;

const metricOptions: Array<SelectableValue<WeatherMetric>> = [
  { label: 'Sıcaklık (°C)', value: 'temperature_2m' },
  { label: 'Nem (%)', value: 'relative_humidity_2m' },
  { label: 'Rüzgâr (km/sa)', value: 'wind_speed_10m' },
];

export function QueryEditor({ query, onChange, onRunQuery }: Props) {
  const onNumberChange =
    (key: 'latitude' | 'longitude' | 'forecastDays') =>
    (event: ChangeEvent<HTMLInputElement>) => {
      const value = Number(event.target.value);
      onChange({ ...query, [key]: value });
    };

  return (
    <Stack gap={1}>
      <InlineField label="Enlem">
        <Input
          type="number"
          value={query.latitude ?? 41.0082}
          onChange={onNumberChange('latitude')}
          onBlur={onRunQuery}
          width={12}
        />
      </InlineField>

      <InlineField label="Boylam">
        <Input
          type="number"
          value={query.longitude ?? 28.9784}
          onChange={onNumberChange('longitude')}
          onBlur={onRunQuery}
          width={12}
        />
      </InlineField>

      <InlineField label="Gün">
        <Input
          type="number"
          min={1}
          max={7}
          value={query.forecastDays ?? 1}
          onChange={onNumberChange('forecastDays')}
          onBlur={onRunQuery}
          width={8}
        />
      </InlineField>

      <InlineField label="Hava verisi">
        <Select
          options={metricOptions}
          value={metricOptions.find((option) => option.value === (query.metric ?? 'temperature_2m'))}
          onChange={(option) => {
            onChange({ ...query, metric: option.value ?? 'temperature_2m' });
            onRunQuery();
          }}
          width={24}
        />
      </InlineField>
    </Stack>
  );
}