import {
  CoreApp,
  DataQueryRequest,
  DataQueryResponse,
  DataSourceApi,
  DataSourceInstanceSettings,
  createDataFrame,
  FieldType,
} from '@grafana/data';

import { MyQuery, MyDataSourceOptions, DEFAULT_QUERY, WeatherMetric } from './types';

interface OpenMeteoResponse {
  hourly?: {
    time?: string[];
    temperature_2m?: Array<number | null>;
    relative_humidity_2m?: Array<number | null>;
    wind_speed_10m?: Array<number | null>;
  };
  hourly_units?: Partial<Record<WeatherMetric, string>>;
}

export class DataSource extends DataSourceApi<MyQuery, MyDataSourceOptions> {
  baseUrl: string;

  constructor(instanceSettings: DataSourceInstanceSettings<MyDataSourceOptions>) {
    super(instanceSettings);
    this.baseUrl = instanceSettings.jsonData.apiUrl ?? 'https://api.open-meteo.com/v1/forecast';
  }

  getDefaultQuery(_: CoreApp): Partial<MyQuery> {
    return DEFAULT_QUERY;
  }

  filterQuery(_query: MyQuery): boolean {
    return true;
  }

  private async request(url: string): Promise<OpenMeteoResponse> {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`API HTTP ${response.status}: ${response.statusText}`);
    }

    return (await response.json()) as OpenMeteoResponse;
  }

  async query(options: DataQueryRequest<MyQuery>): Promise<DataQueryResponse> {
    const data = await Promise.all(
      options.targets.map(async (target) => {
        const metric = target.metric ?? 'temperature_2m';
        const latitude = target.latitude ?? 41.0082;
        const longitude = target.longitude ?? 28.9784;
        const forecastDays = Math.min(7, Math.max(1, Math.floor(target.forecastDays ?? 1)));

        const url = new URL(this.baseUrl);
        url.searchParams.set('latitude', String(latitude));
        url.searchParams.set('longitude', String(longitude));
        url.searchParams.set('hourly', metric);
        url.searchParams.set('forecast_days', String(forecastDays));
        url.searchParams.set('timezone', 'Europe/Istanbul');

        const response = await this.request(url.toString());
        const hourly = response.hourly;
        const times = hourly?.time;
        const values = hourly?.[metric];

        if (!times || !values || times.length !== values.length) {
          throw new Error('API yanıtında saatlik veri bulunamadı.');
        }

        return createDataFrame({
          refId: target.refId,
          fields: [
            {
              name: 'Time',
              type: FieldType.time,
              values: times.map((time) => new Date(time).getTime()),
            },
            {
              name: `${metric} (${response.hourly_units?.[metric] ?? ''})`,
              type: FieldType.number,
              values,
            },
          ],
        });
      })
    );

    return { data };
  }

  async testDatasource() {
    const url = new URL(this.baseUrl);
    url.searchParams.set('latitude', '41.0082');
    url.searchParams.set('longitude', '28.9784');
    url.searchParams.set('hourly', 'temperature_2m');
    url.searchParams.set('forecast_days', '1');
    url.searchParams.set('timezone', 'Europe/Istanbul');

    try {
      const response = await this.request(url.toString());

      if (response.hourly?.time?.length) {
        return { status: 'success', message: 'Open-Meteo bağlantısı başarılı.' };
      }

      return { status: 'error', message: 'API yanıtında saatlik veri bulunamadı.' };
    } catch (error) {
      return {
        status: 'error',
        message: error instanceof Error ? error.message : 'Bilinmeyen bağlantı hatası.',
      };
    }
  }
}