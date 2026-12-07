import { environment } from '../../environments/environment';

export const AppConstants = {
  api: environment.apiUrl,
  jwtKey: 'jwtToken',
  appName: 'Conduit',
} as const;
