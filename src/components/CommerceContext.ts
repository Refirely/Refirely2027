import { createContext, type ReactNode } from 'react';
import type { DossierAccountData } from './DossierAccount';

// No checkout or private API is enabled by the default website entry point.
export const CommerceContext = createContext<{
  research?: (id:string,topic:string,signal:AbortSignal)=>Promise<{text:string;end:number}>;
  membership?: {plan:string|null; choose:(plan:'monthly'|'annual')=>void; unlocked:string[]; upgrade:()=>void};
  comparison?: (ids: string[], signal: AbortSignal) => Promise<ComparisonAccess>;
  storefront?: ReactNode;
  dashboard?: ReactNode;
  data?: DossierAccountData;
} | null>(null);

export type ComparisonAccess = {
  subscription: boolean;
  destinations: {id:string; detail?: Record<string,string[]>}[];
};
