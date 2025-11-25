export enum AppStep {
  LANDING = 'LANDING',
  CAPTURE = 'CAPTURE',
  SELECT_ERA = 'SELECT_ERA',
  PROCESSING = 'PROCESSING',
  RESULT = 'RESULT',
}

export interface Era {
  id: string;
  name: string;
  description: string;
  promptModifier: string;
  icon: string;
}

export interface GenerationResult {
  imageUrl: string | null;
}

export type ProcessingState = 'idle' | 'generating' | 'editing';