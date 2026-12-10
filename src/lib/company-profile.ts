import type { CompanyProfile } from '@/types/database';

/**
 * Deterministically builds a compact, token-efficient company profile summary
 * (<220 tokens) so every agent call receives grounded business context without
 * sending verbose raw documents.
 */
export function buildCompactCompanySummary(
  orgName: string,
  profile: Partial<
    Pick<
      CompanyProfile,
      'description' | 'industry' | 'services' | 'target_audience' | 'brand_voice' | 'goals'
    >
  > | null
): string {
  if (!profile) {
    return `Organization: ${orgName}. (No detailed company profile saved yet.)`;
  }

  const lines: string[] = [`Organization: ${orgName}`];
  if (profile.industry?.trim()) lines.push(`Industry: ${profile.industry.trim().slice(0, 140)}`);
  if (profile.description?.trim())
    lines.push(`Overview: ${profile.description.trim().slice(0, 280)}`);
  if (profile.services?.trim())
    lines.push(`Services/Products: ${profile.services.trim().slice(0, 240)}`);
  if (profile.target_audience?.trim())
    lines.push(`Target Audience: ${profile.target_audience.trim().slice(0, 220)}`);
  if (profile.brand_voice?.trim())
    lines.push(`Brand Voice: ${profile.brand_voice.trim().slice(0, 180)}`);
  if (profile.goals?.trim()) lines.push(`Strategic Goals: ${profile.goals.trim().slice(0, 240)}`);

  return lines.join('\n');
}
