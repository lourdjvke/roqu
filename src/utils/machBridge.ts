export interface NativeContactItem {
  id: string;
  name: string;
  phones: string[];
  emails: string[];
}

export interface ContactsPageResult {
  ok: boolean;
  granted?: boolean;
  needsSettingsRedirect?: boolean;
  contacts: NativeContactItem[];
  total: number;
  offset: number;
  limit: number;
  hasMore?: boolean;
  error?: string;
}

export interface MachPermissionStates {
  ok?: boolean;
  native?: boolean;
  contacts?: boolean;
  notifications?: boolean;
  fineLocation?: boolean;
}

interface MachBridgeGlobal {
  isNative?: boolean;
  haptics?: {
    impact?: (style: 'light' | 'medium' | 'heavy') => void;
    notify?: (type: 'success' | 'warning' | 'error') => void;
  };
  storage?: {
    get?: (key: string) => Promise<{ ok?: boolean; value?: string | null }>;
    set?: (key: string, value: string) => Promise<{ ok?: boolean }>;
  };
  share?: {
    text?: (text: string, title?: string) => Promise<{ ok?: boolean }>;
  };
  contacts?: {
    requestPermission?: () => Promise<{
      ok?: boolean;
      granted?: boolean;
      needsSettingsRedirect?: boolean;
    }>;
    getAll?: (opts?: {
      limit?: number;
      offset?: number;
      query?: string;
    }) => Promise<ContactsPageResult>;
  };
  system?: {
    getPermissionStates?: () => Promise<MachPermissionStates>;
    onPermissionsUpdated?: (cb: () => void) => () => void;
    openAppSettings?: () => Promise<void>;
    setBars?: (statusHex: string, navHex: string, isDark: boolean) => void;
  };
}

const getMach = (): MachBridgeGlobal | undefined =>
  (window as unknown as { Mach?: MachBridgeGlobal }).Mach;

export const isMachNative = (): boolean => Boolean(getMach()?.isNative);

export const triggerHaptic = (style: 'light' | 'medium' | 'heavy' = 'light') => {
  try {
    getMach()?.haptics?.impact?.(style);
  } catch {
    // Ignore on web
  }
};

export const syncNativeBars = (isDark: boolean, overrideHex?: string) => {
  const hex = overrideHex || (isDark ? '#0A0B0E' : '#FAFAFA');
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', hex);
  }
  try {
    getMach()?.system?.setBars?.(hex, hex, isDark);
  } catch {
    // Ignore outside native APK
  }
};

export async function readVaultJson<T>(key: string, fallback: T): Promise<T> {
  try {
    const mach = getMach();
    if (mach?.isNative && mach.storage?.get) {
      const res = await mach.storage.get(key);
      if (res?.value) {
        return JSON.parse(res.value) as T;
      }
    }
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export async function writeVaultJson<T>(key: string, value: T): Promise<void> {
  const serialized = JSON.stringify(value);
  try {
    localStorage.setItem(key, serialized);
  } catch {
    // Ignore storage quota issues
  }
  try {
    const mach = getMach();
    if (mach?.isNative && mach.storage?.set) {
      await mach.storage.set(key, serialized);
    }
  } catch {
    // Ignore native write errors
  }
}

export async function getContactsPermissionState(): Promise<{
  isNative: boolean;
  granted: boolean;
}> {
  const mach = getMach();
  if (!mach?.isNative) {
    return { isNative: false, granted: false };
  }
  try {
    const states = await mach.system?.getPermissionStates?.();
    return {
      isNative: true,
      granted: Boolean(states?.contacts),
    };
  } catch {
    return { isNative: true, granted: false };
  }
}

export async function requestContactsAccess(): Promise<{
  isNative: boolean;
  granted: boolean;
  needsSettingsRedirect: boolean;
}> {
  const mach = getMach();
  if (!mach?.isNative || !mach.contacts?.requestPermission) {
    return { isNative: false, granted: false, needsSettingsRedirect: false };
  }
  try {
    const res = await mach.contacts.requestPermission();
    return {
      isNative: true,
      granted: Boolean(res?.granted),
      needsSettingsRedirect: Boolean(res?.needsSettingsRedirect),
    };
  } catch {
    return { isNative: true, granted: false, needsSettingsRedirect: false };
  }
}

export async function fetchContactsPage(opts: {
  limit: number;
  offset: number;
  query?: string;
}): Promise<ContactsPageResult> {
  const mach = getMach();
  if (!mach?.isNative || !mach.contacts?.getAll) {
    return {
      ok: false,
      granted: false,
      contacts: [],
      total: 0,
      offset: opts.offset,
      limit: opts.limit,
      hasMore: false,
    };
  }

  const res = await mach.contacts.getAll({
    limit: opts.limit,
    offset: opts.offset,
    query: opts.query || undefined,
  });

  const contacts = Array.isArray(res?.contacts) ? res.contacts : [];
  const total = typeof res?.total === 'number' ? res.total : contacts.length;
  const hasMore =
    typeof res?.hasMore === 'boolean'
      ? res.hasMore
      : opts.offset + contacts.length < total;

  return {
    ok: Boolean(res?.ok ?? true),
    granted: res?.granted ?? true,
    contacts,
    total,
    offset: opts.offset,
    limit: opts.limit,
    hasMore,
  };
}

export function subscribeContactsPermissions(onChange: () => void): () => void {
  const mach = getMach();
  const unsubMach = mach?.system?.onPermissionsUpdated?.(onChange);
  const onVis = () => {
    if (document.visibilityState === 'visible') {
      onChange();
    }
  };
  document.addEventListener('visibilitychange', onVis);
  return () => {
    unsubMach?.();
    document.removeEventListener('visibilitychange', onVis);
  };
}

export async function openNativeAppSettings(): Promise<void> {
  try {
    await getMach()?.system?.openAppSettings?.();
  } catch {
    // Ignore outside APK
  }
}

export async function shareSparkInvite(contactName: string, phoneOrEmail?: string) {
  const text = `Hey ${contactName.split(' ')[0]} — join me on Roqu and send a spark ✨ https://roqu.getmach.cloud`;
  const mach = getMach();
  if (mach?.isNative && mach.share?.text) {
    try {
      await mach.share.text(text, 'Spark on Roqu');
      return 'shared';
    } catch {
      // Fallback below
    }
  }
  if (phoneOrEmail && !phoneOrEmail.includes('@')) {
    window.location.href = `sms:${encodeURIComponent(phoneOrEmail)}?body=${encodeURIComponent(text)}`;
    return 'sms';
  }
  if (navigator.share) {
    try {
      await navigator.share({ title: 'Roqu', text, url: 'https://roqu.getmach.cloud' });
      return 'shared';
    } catch {
      // Cancelled or unsupported
    }
  }
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return 'copied';
  }
  return 'copied';
}
