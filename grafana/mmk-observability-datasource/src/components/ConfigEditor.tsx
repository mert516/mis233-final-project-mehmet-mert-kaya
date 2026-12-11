import React, { ChangeEvent } from 'react';
import { InlineField, Input } from '@grafana/ui';
import { DataSourcePluginOptionsEditorProps } from '@grafana/data';
import { MyDataSourceOptions, MySecureJsonData } from '../types';

interface Props extends DataSourcePluginOptionsEditorProps<MyDataSourceOptions, MySecureJsonData> {}

export function ConfigEditor({ onOptionsChange, options }: Props) {
  const onUrlChange = (event: ChangeEvent<HTMLInputElement>) => {
    onOptionsChange({
      ...options,
      jsonData: {
        ...options.jsonData,
        apiUrl: event.target.value,
      },
    });
  };

  return (
    <InlineField label="API URL" labelWidth={14} interactive>
      <Input
        id="config-editor-api-url"
        value={options.jsonData.apiUrl ?? ''}
        onChange={onUrlChange}
        placeholder="https://api.open-meteo.com/v1/forecast"
        width={50}
      />
    </InlineField>
  );
}