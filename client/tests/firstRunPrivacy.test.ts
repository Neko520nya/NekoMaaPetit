import { readFileSync } from 'node:fs';
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FirstRunSetup, getPrivacyPolicyUrl } from '@/components/FirstRunSetup';
import { needsFirstRunSetup, SETUP_VERSION, SETUP_VERSION_NOTICE } from '@/hooks/app/useAppBindings';
import { useAppStore } from '@/stores/appStore';
import { hasValidTelemetryConsent, TELEMETRY_POLICY_VERSION } from '@/stores/telemetrySwitch';
import { readSettings } from '@/stores/settings';
import { defaultMirrorChyanSettings, defaultWindowPinSettings, type AppSettings } from '@/types/config';
import { makeWorkbenchDom } from './stubs/workbenchDom';

const mocks = vi.hoisted(() => ({
  invoke: vi.fn(async () => undefined),
  isTauri: vi.fn(() => true),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'en-US' } }),
}));
vi.mock('@/utils/paths', async (original) => ({
  ...(await original<object>()),
  isTauri: () => mocks.isTauri(),
}));
vi.mock('@tauri-apps/api/core', () => ({
  invoke: mocks.invoke,
}));
vi.mock('@/stores/configFile', async (original) => ({
  ...(await original<object>()),
  saveConfig: vi.fn(async () => ({ ok: true })),
}));
vi.mock('@/components/ui/Modal', () => ({
  ModalPortal: ({ children }: { children: unknown }) => children,
  useModalFocusTrap: () => undefined,
}));
vi.mock('@/components/TitleBar', () => ({
  TitleBar: () => null,
}));

const releaseInterface = {
  interface_version: 2,
  name: 'NekoMaaPetit',
  version: '1.0.0',
  controller: [],
  resource: [],
  task: [],
};

const debugInterface = {
  ...releaseInterface,
  version: 'DEBUG_VERSION',
};

function mountSetup() {
  const dom = makeWorkbenchDom();
  vi.stubGlobal('document', dom.document);
  vi.stubGlobal(
    'window',
    Object.assign(dom.document.defaultView, {
      location: new URL('http://127.0.0.1:12701/'),
      matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
    }),
  );
  const container = dom.document.createElement('div');
  dom.document.body.appendChild(container);
  const root = createRoot(container as unknown as Element);
  return { container, root };
}

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubEnv('DEV', false);
  mocks.invoke.mockReset();
  mocks.isTauri.mockReturnValue(true);
  useAppStore.setState(useAppStore.getInitialState(), true);
  useAppStore.setState({
    projectInterface: releaseInterface,
    configPersistenceReady: true,
  });
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('first-run and upgrade privacy onboarding', () => {
  it('requires setup for brand-new users and setupVersion 1 upgrades without valid consent', () => {
    expect(needsFirstRunSetup(0, releaseInterface, undefined)).toBe(true);
    expect(needsFirstRunSetup(SETUP_VERSION_NOTICE, releaseInterface, undefined)).toBe(true);
    expect(needsFirstRunSetup(SETUP_VERSION_NOTICE, debugInterface, undefined)).toBe(false);
    expect(needsFirstRunSetup(SETUP_VERSION_NOTICE, null, undefined)).toBe(false);
    expect(
      needsFirstRunSetup(SETUP_VERSION_NOTICE, releaseInterface, {
        policyVersion: TELEMETRY_POLICY_VERSION,
        confirmedAt: 1_700_000_000_000,
      }),
    ).toBe(false);
    expect(needsFirstRunSetup(SETUP_VERSION, releaseInterface, undefined)).toBe(false);

    mocks.isTauri.mockReturnValue(false);
    expect(needsFirstRunSetup(SETUP_VERSION_NOTICE, releaseInterface, undefined)).toBe(false);
  });

  it('commits independent telemetry preferences with consent and supports disable-all', async () => {
    const before = useAppStore.getState();
    expect(before.helpImproveSoftware).toBe(false);
    expect(before.helpImproveUsageTelemetry).toBe(false);
    expect(before.helpImproveCoastalSamples).toBe(false);
    expect(before.telemetryConsent).toBeUndefined();

    useAppStore.getState().applyTelemetryPreferences({
      helpImproveSoftware: false,
      helpImproveUsageTelemetry: true,
      helpImproveCoastalSamples: false,
    });

    const afterApply = useAppStore.getState();
    expect(afterApply.helpImproveSoftware).toBe(false);
    expect(afterApply.helpImproveUsageTelemetry).toBe(true);
    expect(afterApply.helpImproveCoastalSamples).toBe(false);
    expect(afterApply.telemetryConsent?.policyVersion).toBe(TELEMETRY_POLICY_VERSION);
    expect(typeof afterApply.telemetryConsent?.confirmedAt).toBe('number');
    await vi.waitFor(() => {
      expect(mocks.invoke).toHaveBeenCalledWith('telemetry_set_enabled', { enabled: false, routeTelemetryEnabled: false });
    });

    useAppStore.getState().disableAllHelpImprove();
    const afterDisable = useAppStore.getState();
    expect(afterDisable.helpImproveSoftware).toBe(false);
    expect(afterDisable.helpImproveUsageTelemetry).toBe(false);
    expect(afterDisable.helpImproveCoastalSamples).toBe(false);
  });

  it('does not show a telemetry opt-in step in this fork (no telemetry endpoint)', () => {
    const source = readFileSync(new URL('../src/components/FirstRunSetup.tsx', import.meta.url), 'utf8');
    expect(source).not.toContain("'privacy'");
    expect(source).not.toContain('SwitchButton');
    expect(source).not.toContain('applyTelemetryPreferences');
    expect(source).toContain('importLegacyInstall');
  });

  it('resolves privacy policy URL from system language and handles undefined safely', () => {
    vi.stubGlobal('navigator', { language: 'zh-CN', languages: ['zh-CN'] });
    expect(getPrivacyPolicyUrl('system')).toContain('/docs/zh-cn/manual/privacy-policy.md');
    expect(getPrivacyPolicyUrl(undefined)).toContain('/docs/zh-cn/manual/privacy-policy.md');

    vi.stubGlobal('navigator', { language: 'en-US', languages: ['en-US'] });
    expect(getPrivacyPolicyUrl('system')).toContain('/docs/en-us/manual/privacy-policy.md');
    expect(getPrivacyPolicyUrl(undefined)).toContain('/docs/en-us/manual/privacy-policy.md');

    expect(getPrivacyPolicyUrl('zh-TW')).toContain('/docs/zh-cn/manual/privacy-policy.md');
    expect(getPrivacyPolicyUrl('ja-JP')).toContain('/docs/en-us/manual/privacy-policy.md');
  });
});
