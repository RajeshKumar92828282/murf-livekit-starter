'use client';

import type { AppConfig } from '@/app-config';
import { HealthAccessView } from '@/components/health/health-access-view';

interface ViewControllerProps {
  appConfig: AppConfig;
}

export function ViewController({ appConfig }: ViewControllerProps) {
  return <HealthAccessView />;
}
