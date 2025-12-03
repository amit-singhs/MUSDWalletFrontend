import AsyncStorage from '@react-native-async-storage/async-storage';

export const ONBOARDING_STAGE1_KEY = '@musd_onboarding_stage1';
export const ONBOARDING_STAGE1_COMPLETE_KEY = '@musd_onboarding_stage1_complete';

export type LocalCurrency = 
  | 'NGN'  // Nigerian Naira
  | 'KES'  // Kenyan Shilling
  | 'PHP'  // Philippine Peso
  | 'PKR'  // Pakistani Rupee
  | 'GHS'  // Ghanaian Cedi
  | string; // Other currencies

export type DevaluationAwareness = 'high' | 'moderate' | 'low' | 'unaware';

export type PainPoint = 
  | 'inflation_loss'
  | 'access_difficulty'
  | 'scam_victim'
  | 'slow_transfers'
  | 'bank_distrust'
  | 'none';

export type DollarNeedFrequency = 
  | 'frequent'
  | 'occasional'
  | 'savings_only'
  | 'new_to_dollars';

export type CurrentDollarSource = 
  | 'formal_exchange'
  | 'personal_network'
  | 'existing_p2p'
  | 'remittance_recipient'
  | 'unmet_need';

export interface OnboardingStage1Data {
  local_currency: LocalCurrency;
  devaluation_awareness: DevaluationAwareness;
  pain_points: PainPoint[];
  dollar_need_frequency: DollarNeedFrequency;
  current_dollar_source?: CurrentDollarSource;
  completed_at: string;
}

export interface CurrencyInfo {
  code: LocalCurrency;
  name: string;
  symbol: string;
  flag: string;
}

export const SUPPORTED_CURRENCIES: CurrencyInfo[] = [
  { code: 'NGN', name: 'Nigerian Naira', symbol: '\u20A6', flag: '\u{1F1F3}\u{1F1EC}' },
  { code: 'KES', name: 'Kenyan Shilling', symbol: 'KSh', flag: '\u{1F1F0}\u{1F1EA}' },
  { code: 'PHP', name: 'Philippine Peso', symbol: '\u20B1', flag: '\u{1F1F5}\u{1F1ED}' },
  { code: 'PKR', name: 'Pakistani Rupee', symbol: 'Rs', flag: '\u{1F1F5}\u{1F1F0}' },
  { code: 'GHS', name: 'Ghanaian Cedi', symbol: '\u20B5', flag: '\u{1F1EC}\u{1F1ED}' },
];

export const getCurrencyInfo = (code: LocalCurrency): CurrencyInfo | undefined => {
  return SUPPORTED_CURRENCIES.find(c => c.code === code);
};

export const getCurrencyName = (code: LocalCurrency): string => {
  const info = getCurrencyInfo(code);
  return info ? info.name : code;
};

export const saveOnboardingStage1Data = async (data: OnboardingStage1Data): Promise<void> => {
  try {
    await AsyncStorage.setItem(ONBOARDING_STAGE1_KEY, JSON.stringify(data));
    await AsyncStorage.setItem(ONBOARDING_STAGE1_COMPLETE_KEY, 'true');
    console.log('[OnboardingData] Stage 1 data saved successfully');
  } catch (error) {
    console.error('[OnboardingData] Error saving Stage 1 data:', error);
    throw error;
  }
};

export const loadOnboardingStage1Data = async (): Promise<OnboardingStage1Data | null> => {
  try {
    const data = await AsyncStorage.getItem(ONBOARDING_STAGE1_KEY);
    if (data) {
      return JSON.parse(data) as OnboardingStage1Data;
    }
    return null;
  } catch (error) {
    console.error('[OnboardingData] Error loading Stage 1 data:', error);
    return null;
  }
};

export const isStage1Complete = async (): Promise<boolean> => {
  try {
    const complete = await AsyncStorage.getItem(ONBOARDING_STAGE1_COMPLETE_KEY);
    return complete === 'true';
  } catch (error) {
    console.error('[OnboardingData] Error checking Stage 1 completion:', error);
    return false;
  }
};

export const resetOnboardingStage1 = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(ONBOARDING_STAGE1_KEY);
    await AsyncStorage.removeItem(ONBOARDING_STAGE1_COMPLETE_KEY);
    console.log('[OnboardingData] Stage 1 data reset');
  } catch (error) {
    console.error('[OnboardingData] Error resetting Stage 1:', error);
  }
};

export const shouldShowCurrentMethodScreen = (
  painPoints: PainPoint[],
  dollarFrequency: DollarNeedFrequency
): boolean => {
  const hasNoPainPoints = painPoints.length === 0 || (painPoints.length === 1 && painPoints[0] === 'none');
  const neverNeededDollars = dollarFrequency === 'new_to_dollars';
  return !(hasNoPainPoints && neverNeededDollars);
};

export const shouldShowPivotVersionA = (
  painPoints: PainPoint[],
  dollarFrequency: DollarNeedFrequency
): boolean => {
  const hasNoPainPoints = painPoints.length === 0 || (painPoints.length === 1 && painPoints[0] === 'none');
  const neverNeededDollars = dollarFrequency === 'new_to_dollars';
  return !(hasNoPainPoints && neverNeededDollars);
};
