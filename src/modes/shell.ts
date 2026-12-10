import type { ReactNode } from 'react';
import type { SaveData } from '../store/progress';

/** モードの がめんに App から わたす もの */
export interface ModeShell {
  data: SaveData;
  update: (fn: (d: SaveData) => SaveData) => void;
  stepMs: number;
  topBar: (children?: ReactNode) => ReactNode;
  onClear: (stageId: string, formula: string) => void;
}
