export type Language = 'ar' | 'fr';
export type AppTheme = 'dark' | 'light' | 'high-contrast';
export type TextSize = 'normal' | 'large' | 'xlarge';

export type LSAValidationStatus = 'verified_lsa' | 'administrative_standard' | 'community_proposal' | 'needs_validation';

export interface LSASign {
  id: string;
  gloss: string;
  labelAr: string;
  labelFr: string;
  category: 'identity' | 'civil_status' | 'finance_post' | 'health' | 'requests' | 'greetings' | 'daily_life' | 'emergency' | 'transport';
  status: LSAValidationStatus;
  descriptionAr: string;
  descriptionFr: string;
  motionPattern: 'hand_to_chest' | 'card_swipe' | 'finger_wave' | 'two_hands_open' | 'pointing' | 'circular_hands' | 'nod_sign';
  nonManualFeatures?: string;
  verifiedBy?: string;
}

export interface QuickPhrase {
  id: string;
  category: 'documents' | 'requests' | 'employee_responses' | 'emergency' | 'daily_life';
  textAr: string;
  textFr: string;
  iconName: string;
  signId?: string;
  adminSector: 'baladiya' | 'daira' | 'poste' | 'cnas' | 'hopital' | 'general';
}

export interface ChatMessage {
  id: string;
  sender: 'deaf_citizen' | 'employee';
  contentAr: string;
  contentFr: string;
  signGloss?: string;
  source: 'sign_camera' | 'quick_board' | 'employee_input' | 'simulation';
  timestamp: string;
  isVerifiedSign?: boolean;
}

export interface AIModelConfig {
  backendUrl: string;
  isConnected: boolean;
  modelName: string;
  version: string;
  confidenceThreshold: number;
  simulationMode: boolean;
  handsDetected: boolean;
  landmarksCount: number;
}