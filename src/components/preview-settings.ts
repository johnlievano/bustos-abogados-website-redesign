'use client';

import { createContext } from 'react';
import type { Settings } from '@/lib/cms';

export const PreviewSettings = createContext<(Settings & { liveImages?: Record<string, string> }) | null>(null);
