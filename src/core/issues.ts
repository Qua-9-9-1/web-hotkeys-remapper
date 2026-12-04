import type { KeyboardProfile } from '../types/keyboard';
import { tr } from '../i18n/lang';

export const REPO_URL = 'https://github.com/Qua-9-9-1/win-media-hotkeys-remapper';

/** Link to a GitHub issue form, with fields prefilled through query parameters (field ids of .github/ISSUE_TEMPLATE). */
function issueFormUrl(template: string, fields: Record<string, string | undefined>): string {
  const params = new URLSearchParams({ template });
  for (const [k, v] of Object.entries(fields)) if (v) params.set(k, v);
  return `${REPO_URL}/issues/new?${params}`;
}

export function newKeyboardIssueUrl(device?: { name?: string; hid?: string }): string {
  return issueFormUrl('new-keyboard.yml', {
    title: device?.name ? `[Keyboard] ${device.name}` : undefined,
    model: device?.name,
    hid: device?.hid,
  });
}

export function profileErrorIssueUrl(profile: KeyboardProfile): string {
  return issueFormUrl('profile-error.yml', {
    title: `[Profile error] ${tr(profile.name, 'en')}`,
    profile: profile.id,
  });
}
