import { useState } from 'react';
import { Keyboard, Laptop, Usb } from 'lucide-react';
import type { KeyboardProfile, LayoutId } from '../types/keyboard';
import { GENERIC_VENDOR, KEYBOARDS, keyboardsByVendor } from '../data/keyboards';
import { LAYOUT_IDS, LAYOUT_NAMES } from '../core/layouts';
import { detectWithWebHid, formatHidId, isWebHidSupported, type DetectedOs, type HidResult } from '../core/detection';
import { OS_LABELS } from '../core/platforms';
import { newKeyboardIssueUrl, profileErrorIssueUrl } from '../core/issues';
import { useI18n } from '../i18n/context';
import type { Messages } from '../i18n/messages';
import { Badge, Button, selectClass } from './ui';

const formFactorName = (f: KeyboardProfile['formFactor'], t: Messages) =>
  f === 'fullsize' ? '100%' : f === 'tkl' ? 'TKL' : f === 'custom' ? t.detection.compact : `${f}%`;

export type LayoutSource = 'api' | 'keystroke' | 'language';

export function DetectionBar({ os, detectedLayout, layoutSource, layoutSetting, onLayout, profile, onProfile }: {
  os: DetectedOs;
  detectedLayout: LayoutId;
  layoutSource: LayoutSource;
  layoutSetting: LayoutId | 'auto';
  onLayout: (layout: LayoutId | 'auto') => void;
  profile: KeyboardProfile;
  onProfile: (id: string) => void;
}) {
  const { t, tx } = useI18n();
  // The raw detection result is kept, so the message follows language changes.
  const [hid, setHid] = useState<HidResult | null>(null);
  const [busy, setBusy] = useState(false);

  const runHid = async () => {
    setBusy(true);
    const r = await detectWithWebHid(KEYBOARDS);
    setBusy(false);
    if (r.status === 'matched') onProfile(r.profile.id);
    setHid(r.status === 'cancelled' ? null : r);
  };

  const hidMessage = ((): { ok: boolean; text: string; requestUrl?: string } | null => {
    switch (hid?.status) {
      case 'matched':
        return { ok: true, text: t.detection.detected(tx(hid.profile.name), formatHidId(hid.device)) };
      case 'unknown':
        return {
          ok: false,
          text: t.detection.unknownDevice(hid.device.productName || t.detection.device, formatHidId(hid.device)),
          requestUrl: newKeyboardIssueUrl({ name: hid.device.productName || undefined, hid: formatHidId(hid.device) }),
        };
      case 'unsupported':
        return { ok: false, text: t.detection.hidUnavailable };
      case 'error':
        return { ok: false, text: t.detection.hidFailed(hid.message) };
      default:
        return null;
    }
  })();

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <Badge>
          <Laptop size={12} /> {os === 'unknown' ? t.detection.unknownOs : OS_LABELS[os]}
        </Badge>
        <Badge tone={layoutSource === 'language' ? 'slate' : 'emerald'}>
          <Keyboard size={12} /> {tx(LAYOUT_NAMES[detectedLayout])}
          <span className="font-normal opacity-70">({t.detection.layoutSource[layoutSource]})</span>
        </Badge>
      </div>
      <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
        <label className="flex items-center gap-2 text-sm text-slate-400">
          {t.detection.layout}
          <select
            className={selectClass}
            value={layoutSetting}
            onChange={(e) => onLayout(e.target.value as LayoutId | 'auto')}
          >
            <option value="auto">{t.detection.auto(tx(LAYOUT_NAMES[detectedLayout]))}</option>
            {LAYOUT_IDS.map((id) => (
              <option key={id} value={id}>
                {tx(LAYOUT_NAMES[id])}
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm text-slate-400">
          {t.detection.keyboard}
          <select className={selectClass} value={profile.id} onChange={(e) => onProfile(e.target.value)}>
            {keyboardsByVendor().map(([vendor, models]) => (
              <optgroup key={vendor} label={vendor === GENERIC_VENDOR ? t.detection.genericVendor : vendor}>
                {models.map((k) => (
                  <option key={k.id} value={k.id}>
                    {tx(k.name)} · {formFactorName(k.formFactor, t)} {k.standard}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
        <Button
          onClick={runHid}
          disabled={busy || !isWebHidSupported()}
          title={isWebHidSupported() ? t.detection.hidTitle : t.detection.hidUnsupportedTitle}
        >
          <Usb size={15} /> {busy ? t.detection.detecting : t.detection.detectUsb}
        </Button>
      </div>
      {hidMessage && (
        <p className={`w-full text-xs ${hidMessage.ok ? 'text-emerald-300' : 'text-amber-300'}`}>
          {hidMessage.text}
          {hidMessage.requestUrl && (
            <>
              {' '}
              <a href={hidMessage.requestUrl} target="_blank" rel="noreferrer" className="underline hover:text-amber-200">
                {t.detection.requestAdd}
              </a>
            </>
          )}
        </p>
      )}
      <p className="w-full text-xs text-slate-500 sm:text-right">
        <a href={newKeyboardIssueUrl()} target="_blank" rel="noreferrer" className="hover:text-slate-300 hover:underline">
          {t.detection.missingKeyboard}
        </a>
        {' · '}
        <a href={profileErrorIssueUrl(profile)} target="_blank" rel="noreferrer" className="hover:text-slate-300 hover:underline">
          {t.detection.reportError}
        </a>
      </p>
    </div>
  );
}
