import { DataSourceJsonData } from '@grafana/data';
import { DataQuery } from '@grafana/schema';

export type WeatherMetric =
  | 'temperature_2m'
  | 'relative_humidity_2m'
  | 'wind_speed_10m';

export interface MyQuery extends DataQuery {
  queryText?: string;
  constant: number;
  latitude: number;
  longitude: number;
  forecastDays: number;
  metric: WeatherMetric;
}

export const DEFAULT_QUERY: Partial<MyQuery> = {
  constant: 6.5,
  latitude: 41.0082,
  longitude: 28.9784,
  forecastDays: 1,
  metric: 'temperature_2m',
};

export interface DataPoint {
  Time: number;
  Value: number;
}

export interface DataSourceResponse {
  datapoints: DataPoint[];
}

export interface MyDataSourceOptions extends DataSourceJsonData {
  apiUrl?: string;
}

export interface MySecureJsonData {
  apiKey?: string;
}