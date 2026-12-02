/**
 * Central publication policy controlling visibility of dashboard cards
 * and main indicators. Only aggregated national yearly totals and shares
 * are published; restricted breakdowns are never exposed.
 */

export type DashboardCardId =
  | 'legislation'
  | 'complaints_by_source'
  | 'complaints_by_method'
  | 'completed_complaints'
  | 'investigation_by_crime'
  | 'files_referred_to_prosecution'
  | 'cases_referred_to_court'
  | 'cases_adjudicated'
  | 'convicted_in_court';

export const DASHBOARD_CARD_POLICY: Record<DashboardCardId, boolean> = {
  legislation: true,
  complaints_by_source: true,
  complaints_by_method: true,
  completed_complaints: true,
  investigation_by_crime: true,
  files_referred_to_prosecution: true,
  cases_referred_to_court: true,
  cases_adjudicated: true,
  convicted_in_court: true,
};

export type IndicatorPolicyStatus = 'published' | 'under_development' | 'hidden';

export const MAIN_INDICATOR_POLICY: Record<number, IndicatorPolicyStatus> = {
  1: 'published',
  2: 'under_development',
  3: 'published',
  4: 'published',
  5: 'published',
  6: 'published',
  7: 'hidden',
  8: 'published',
  9: 'published',
  10: 'hidden',
  11: 'published',
  12: 'published',
  13: 'published',
  14: 'published',
  15: 'hidden',
  16: 'under_development',
  17: 'under_development',
  18: 'hidden',
  19: 'hidden',
  20: 'published',
  21: 'hidden',
  22: 'hidden',
  23: 'published',
  24: 'published',
  25: 'under_development',
  26: 'under_development',
  27: 'under_development',
  28: 'under_development',
  29: 'hidden',
  30: 'hidden',
  31: 'hidden',
};

export function isIndicatorVisible(id: number): boolean {
  const status = MAIN_INDICATOR_POLICY[id];
  return status === 'published' || status === 'under_development';
}

export function isIndicatorPublishable(id: number): boolean {
  return MAIN_INDICATOR_POLICY[id] === 'published';
}
