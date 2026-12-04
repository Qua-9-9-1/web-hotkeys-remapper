import { useEffect, useRef, useState, type ReactNode } from 'react';
import { X } from 'lucide-react';
import type { TargetOs } from '../types/actions';
import { EXPORT_TOOLS, OS_LABELS, TARGET_OSES, type ExportFormat } from '../core/platforms';
import { useI18n } from '../i18n/context';
import { tr, type Lang } from '../i18n/lang';
import { Button } from './ui';

const Code = ({ children }: { children: ReactNode }) => (
  <code className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-xs text-cyan-200">{children}</code>
);
const Link = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noreferrer" className="text-cyan-300 underline underline-offset-2 hover:text-cyan-200">
    {children}
  </a>
);

/** Inline list of the direct download links of a tool. */
const Downloads = ({ format, os, lang }: { format: ExportFormat; os: TargetOs; lang: Lang }) => (
  <>
    {EXPORT_TOOLS[format][os]?.downloads.map((d, i) => (
      <span key={d.url}>
        {i > 0 && ' · '}
        <Link href={d.url}>{tr(d.label, lang)}</Link>
      </span>
    ))}
  </>
);

const KANATA = 'https://github.com/jtroo/kanata';
const KARABINER = EXPORT_TOOLS.kanata.macos!.requires!;
const KARABINER_ACTIVATE =
  'sudo /Applications/.Karabiner-VirtualHIDDevice-Manager.app/Contents/MacOS/Karabiner-VirtualHIDDevice-Manager activate';

type Steps = Record<ExportFormat, Record<TargetOs, Array<{ title: string; body: ReactNode }>>>;

const EN: Steps = {
  kanata: {
    windows: [
      { title: 'Download Kanata', body: <>Latest release archive: <Downloads format="kanata" os="windows" lang="en" />. Extract it and keep the <Code>winIOv2</Code> executable; if your configuration locks the PC, opens the calculator or puts the computer to sleep, take its <Code>cmd_allowed</Code> variant.</> },
      { title: 'Place the file', body: <>Put the downloaded <Code>.kbd</Code> file in the same folder as the executable.</> },
      { title: 'Run', body: <>Open a terminal in that folder and run <Code>.\kanata.exe --cfg kanata-xxx.kbd</Code> (with the actual executable name). The window must stay open; the <Code>gui</Code> variant runs in the notification area instead. To start it automatically, put a shortcut in <Code>shell:startup</Code> (Win + R).</> },
    ],
    macos: [
      { title: 'Install the Karabiner driver', body: <>Kanata emulates the keyboard through the <Link href={KARABINER.url}>{tr(KARABINER.label, 'en')}</Link>. Install the <Code>.pkg</Code>, then activate it with <Code>{KARABINER_ACTIVATE}</Code>.</> },
      { title: 'Download Kanata', body: <>Latest release archive: <Downloads format="kanata" os="macos" lang="en" />. Extract it and make the binary executable: <Code>chmod +x kanata_macos_arm64</Code> (or <Code>x64</Code> on an Intel Mac).</> },
      { title: 'Run and allow', body: <>Run <Code>sudo ./kanata_macos_arm64 --cfg kanata-xxx.kbd</Code>. On first launch, allow the terminal in System Settings › Privacy & Security › <strong>Input Monitoring</strong>. In the file, the Windows key is Cmd.</> },
    ],
    linux: [
      { title: 'Install Kanata', body: <>Latest release archive: <Downloads format="kanata" os="linux" lang="en" />, or <Code>cargo install kanata</Code>.</> },
      { title: 'Grant permissions', body: <>Add your user to the <Code>input</Code> and <Code>uinput</Code> groups and load the <Code>uinput</Code> module (see the <Link href={`${KANATA}/blob/main/docs/setup-linux.md`}>Linux guide</Link>), then log in again. Otherwise, run Kanata with <Code>sudo</Code>.</> },
      { title: 'Run', body: <>Run <Code>kanata_linux_x64 --cfg kanata-xxx.kbd</Code>. To start it at login, create a <Code>systemd --user</Code> service.</> },
    ],
  },
  ahk: {
    windows: [
      { title: 'Install AutoHotkey v2', body: <>Download the <Downloads format="ahk" os="windows" lang="en" /> from <Link href="https://www.autohotkey.com/">autohotkey.com</Link> and run it.</> },
      { title: 'Run the script', body: <>Double-click the downloaded <Code>.ahk</Code> file: a green “H” icon appears in the notification area.</> },
      { title: 'Start automatically', body: <>Press Win + R, type <Code>shell:startup</Code> and put a shortcut to the script there.</> },
    ],
    macos: [{ title: 'AutoHotkey is Windows-only', body: <>On macOS, use the <strong>Kanata .kbd</strong> tab: it produces an equivalent configuration.</> }],
    linux: [{ title: 'AutoHotkey is Windows-only', body: <>On Linux, use the <strong>Kanata .kbd</strong> tab: it produces an equivalent configuration.</> }],
  },
};

const FR: Steps = {
  kanata: {
    windows: [
      { title: 'Télécharger Kanata', body: <>Archive de la dernière version : <Downloads format="kanata" os="windows" lang="fr" />. Extrayez-la et gardez l'exécutable <Code>winIOv2</Code> ; si votre config verrouille le PC, lance la calculatrice ou met en veille, prenez sa variante <Code>cmd_allowed</Code>.</> },
      { title: 'Placer le fichier', body: <>Mettez le fichier <Code>.kbd</Code> téléchargé dans le même dossier que l'exécutable.</> },
      { title: 'Lancer', body: <>Ouvrez un terminal dans ce dossier et lancez <Code>.\kanata.exe --cfg kanata-xxx.kbd</Code> (en adaptant le nom de l'exécutable). La fenêtre doit rester ouverte ; la variante <Code>gui</Code> tourne dans la zone de notification. Pour un démarrage automatique, placez un raccourci dans <Code>shell:startup</Code> (Win + R).</> },
    ],
    macos: [
      { title: 'Installer le pilote Karabiner', body: <>Kanata simule le clavier grâce au <Link href={KARABINER.url}>{tr(KARABINER.label, 'fr')}</Link>. Installez le <Code>.pkg</Code>, puis activez-le en lançant <Code>{KARABINER_ACTIVATE}</Code>.</> },
      { title: 'Télécharger Kanata', body: <>Archive de la dernière version : <Downloads format="kanata" os="macos" lang="fr" />. Extrayez-la et rendez le binaire exécutable : <Code>chmod +x kanata_macos_arm64</Code> (ou <Code>x64</Code> sur Mac Intel).</> },
      { title: 'Lancer et autoriser', body: <>Exécutez <Code>sudo ./kanata_macos_arm64 --cfg kanata-xxx.kbd</Code>. Au premier lancement, autorisez le terminal dans Réglages Système › Confidentialité et sécurité › <strong>Surveillance de l'entrée</strong>. Dans le fichier, la touche Windows correspond à Cmd.</> },
    ],
    linux: [
      { title: 'Installer Kanata', body: <>Archive de la dernière version : <Downloads format="kanata" os="linux" lang="fr" />, ou <Code>cargo install kanata</Code>.</> },
      { title: 'Donner les permissions', body: <>Ajoutez votre utilisateur aux groupes <Code>input</Code> et <Code>uinput</Code> et chargez le module <Code>uinput</Code> (voir le <Link href={`${KANATA}/blob/main/docs/setup-linux.md`}>guide Linux</Link>), puis reconnectez-vous. Sinon, lancez Kanata avec <Code>sudo</Code>.</> },
      { title: 'Lancer', body: <>Exécutez <Code>kanata_linux_x64 --cfg kanata-xxx.kbd</Code>. Pour un lancement au démarrage, créez un service <Code>systemd --user</Code>.</> },
    ],
  },
  ahk: {
    windows: [
      { title: 'Installer AutoHotkey v2', body: <>Téléchargez l'<Downloads format="ahk" os="windows" lang="fr" /> depuis <Link href="https://www.autohotkey.com/">autohotkey.com</Link> et lancez-le.</> },
      { title: 'Lancer le script', body: <>Double-cliquez sur le fichier <Code>.ahk</Code> téléchargé : une icône « H » verte apparaît dans la zone de notification.</> },
      { title: 'Démarrage automatique', body: <>Appuyez sur Win + R, tapez <Code>shell:startup</Code> et placez-y un raccourci vers le script.</> },
    ],
    macos: [{ title: 'AutoHotkey est réservé à Windows', body: <>Sous macOS, utilisez l'onglet <strong>Kanata .kbd</strong> : il produit une configuration équivalente.</> }],
    linux: [{ title: 'AutoHotkey est réservé à Windows', body: <>Sous Linux, utilisez l'onglet <strong>Kanata .kbd</strong> : il produit une configuration équivalente.</> }],
  },
};

const STEPS: Record<Lang, Steps> = { en: EN, fr: FR };

export function HelpModal({ format, os, onClose }: { format: ExportFormat; os: TargetOs; onClose: () => void }) {
  const { t, lang } = useI18n();
  const [platform, setPlatform] = useState<TargetOs>(os);
  const dialog = useRef<HTMLDialogElement>(null);
  const steps = STEPS[lang][format][platform];

  useEffect(() => {
    // Guard: StrictMode runs effects twice and showModal() throws if already open.
    if (dialog.current && !dialog.current.open) dialog.current.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onClick={(e) => e.target === dialog.current && onClose()}
      className="m-auto w-[min(36rem,calc(100vw-2rem))] rounded-2xl border border-slate-700 bg-slate-900 p-0 text-slate-200 shadow-2xl backdrop:bg-black/70 backdrop:backdrop-blur-sm"
    >
      <div className="flex items-center gap-3 border-b border-slate-800 px-5 py-3">
        <h2 className="font-semibold">{t.help.title(format === 'kanata' ? 'Kanata (.kbd)' : 'AutoHotkey (.ahk)')}</h2>
        <Button variant="ghost" className="ml-auto px-1.5" onClick={onClose} aria-label={t.help.close}>
          <X size={16} />
        </Button>
      </div>
      <div className="p-5">
        <div role="tablist" className="mb-4 inline-flex rounded-lg border border-slate-800 bg-slate-950 p-1">
          {TARGET_OSES.map((p) => (
            <button
              key={p}
              type="button"
              role="tab"
              aria-selected={platform === p}
              onClick={() => setPlatform(p)}
              className={`rounded-md px-3 py-1 text-sm ${platform === p ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-slate-200'}`}
            >
              {OS_LABELS[p]}
            </button>
          ))}
        </div>
        {platform !== os && steps.length > 1 && (
          <p className="mb-4 rounded-lg bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
            {t.help.otherOs(OS_LABELS[os], OS_LABELS[platform])}
          </p>
        )}
        <ol className="space-y-4">
          {steps.map((s, i) => (
            <li key={s.title} className="flex gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-cyan-500/15 text-sm font-semibold text-cyan-300">
                {i + 1}
              </span>
              <div>
                <h3 className="font-medium text-slate-100">{s.title}</h3>
                <p className="mt-0.5 text-sm leading-relaxed text-slate-400">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </dialog>
  );
}
