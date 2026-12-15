import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  ChevronRight,
  Loader2,
  Phone,
  Search,
  Settings,
  Sparkles,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { NEARBY_PROFILES, PROFILES, UserProfile } from '../data/communityData';
import { triggerGatherRipple } from '../utils/gatherRipple';
import {
  fetchContactsPage,
  getContactsPermissionState,
  NativeContactItem,
  openNativeAppSettings,
  requestContactsAccess,
  shareSparkInvite,
  subscribeContactsPermissions,
  triggerHaptic,
} from '../utils/machBridge';

interface ContactsSheetModalProps {
  isOpen: boolean;
  onClose: () => void;
  sparkedContactIds: Record<string, boolean>;
  onToggleSparkContact: (contact: NativeContactItem) => void;
  onOpenMatchedProfile: (profile: UserProfile) => void;
}

const PAGE_SIZE = 30;

const normalizePhone = (s: string) => s.replace(/\D/g, '').slice(-7);

export const ContactsSheetModal: React.FC<ContactsSheetModalProps> = ({
  isOpen,
  onClose,
  sparkedContactIds,
  onToggleSparkContact,
  onOpenMatchedProfile,
}) => {
  const [isNative, setIsNative] = useState(false);
  const [granted, setGranted] = useState(false);
  const [needsSettings, setNeedsSettings] = useState(false);
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');

  const [contacts, setContacts] = useState<NativeContactItem[]>([]);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loadingInitial, setLoadingInitial] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadMoreRef = useRef<HTMLDivElement>(null);
  const allRoquProfiles = useMemo(
    () => [...Object.values(PROFILES), ...NEARBY_PROFILES],
    []
  );

  // Match any device contact with existing Roqu profiles by phone tail or name
  const findMatchedProfile = useCallback(
    (c: NativeContactItem): UserProfile | undefined => {
      const cPhones = c.phones.map(normalizePhone).filter((p) => p.length >= 6);
      const lowerName = c.name.trim().toLowerCase();
      return allRoquProfiles.find((prof) => {
        if (prof.phone && cPhones.includes(normalizePhone(prof.phone))) {
          return true;
        }
        return prof.name.toLowerCase() === lowerName;
      });
    },
    [allRoquProfiles]
  );

  // Debounce search input cleanly
  useEffect(() => {
    const t = window.setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 240);
    return () => window.clearTimeout(t);
  }, [query]);

  // Verify real OS permission state & subscribe to OS Settings / visibility changes
  const refreshPerm = useCallback(async () => {
    const status = await getContactsPermissionState();
    setIsNative(status.isNative);
    setGranted(status.granted);
    if (status.granted) setNeedsSettings(false);
    return status;
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    refreshPerm();
    return subscribeContactsPermissions(() => {
      refreshPerm();
    });
  }, [isOpen, refreshPerm]);

  // Load first page whenever granted or debounced query changes
  const loadFirstPage = useCallback(async () => {
    if (!isNative || !granted) return;
    setLoadingInitial(true);
    setErrorMsg(null);
    try {
      const res = await fetchContactsPage({
        limit: PAGE_SIZE,
        offset: 0,
        query: debouncedQuery,
      });
      setContacts(res.contacts);
      setTotal(res.total);
      setHasMore(Boolean(res.hasMore));
    } catch {
      setErrorMsg('Unable to read device contacts right now.');
    } finally {
      setLoadingInitial(false);
    }
  }, [debouncedQuery, granted, isNative]);

  useEffect(() => {
    if (isOpen && isNative && granted) {
      loadFirstPage();
    }
  }, [isOpen, isNative, granted, loadFirstPage]);

  // Load next page using bridge offset pagination
  const loadNextPage = useCallback(async () => {
    if (!isNative || !granted || loadingMore || loadingInitial || !hasMore) {
      return;
    }
    setLoadingMore(true);
    try {
      const nextOffset = contacts.length;
      const res = await fetchContactsPage({
        limit: PAGE_SIZE,
        offset: nextOffset,
        query: debouncedQuery,
      });
      setContacts((prev) => {
        const seen = new Set(prev.map((item) => item.id));
        const fresh = res.contacts.filter((item) => !seen.has(item.id));
        return [...prev, ...fresh];
      });
      setTotal(res.total);
      setHasMore(Boolean(res.hasMore));
    } catch {
      setErrorMsg('Could not load additional contacts.');
    } finally {
      setLoadingMore(false);
    }
  }, [contacts.length, debouncedQuery, granted, hasMore, isNative, loadingInitial, loadingMore]);

  // Auto-paginate smoothly when user scrolls near bottom
  useEffect(() => {
    const el = loadMoreRef.current;
    if (!el || !hasMore || !granted || !isOpen) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          loadNextPage();
        }
      },
      { threshold: 0.1 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [granted, hasMore, isOpen, loadNextPage]);

  const handleRequestAccess = async () => {
    triggerHaptic('medium');
    const res = await requestContactsAccess();
    setIsNative(res.isNative);
    setGranted(res.granted);
    setNeedsSettings(res.needsSettingsRedirect);
  };

  const handleSparkContact = async (
    e: React.MouseEvent<HTMLButtonElement>,
    contact: NativeContactItem
  ) => {
    const rect = e.currentTarget.getBoundingClientRect();
    triggerHaptic('medium');
    triggerGatherRipple(
      {
        x: e.clientX || rect.left + rect.width / 2,
        y: e.clientY || rect.top + rect.height / 2,
      },
      { keep: e.currentTarget, span: 340 }
    );
    onToggleSparkContact(contact);
    if (!sparkedContactIds[contact.id]) {
      await shareSparkInvite(
        contact.name,
        contact.phones[0] || contact.emails[0]
      );
    }
  };

  const connectedCount = Object.values(sparkedContactIds).filter(Boolean).length;

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Contacts connection sheet"
          className="fixed inset-0 z-50 flex flex-col justify-end font-tight"
        >
          {/* Backdrop Blur Scrim */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/28 dark:bg-black/68 backdrop-blur-[14px]"
          />

          {/* iOS Frosted Liquid Glass Sheet */}
          <motion.section
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className="relative z-10 w-full max-w-[460px] mx-auto h-[84dvh] max-h-[760px] flex flex-col rounded-t-[34px] overflow-hidden backdrop-blur-2xl bg-white/88 dark:bg-[#16171d]/92 border-t border-x border-white/80 dark:border-white/[0.12] shadow-[0_-20px_60px_rgba(0,0,0,0.22)]"
          >
            {/* Subtle Spark Ambient Wash at Top Lip */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-24 opacity-35 dark:opacity-20 blur-2xl"
              style={{
                background:
                  'radial-gradient(80% 100% at 50% 0%, rgba(246,246,0,0.45), rgba(116,118,242,0.25) 60%, transparent 100%)',
              }}
            />

            {/* iOS Grabber Pill */}
            <div className="relative z-10 pt-2.5 pb-1 flex justify-center shrink-0">
              <div className="w-9 h-[4.5px] rounded-full bg-black/15 dark:bg-white/25" />
            </div>

            {/* Header */}
            <header className="relative z-10 px-5 pt-2 pb-3 flex items-center justify-between gap-3 border-b border-black/[0.06] dark:border-white/[0.08]">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-[21px] font-bold tracking-[-0.025em] text-[#14151a] dark:text-white">
                    Contacts
                  </h2>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                      !isNative
                        ? 'bg-neutral-200/80 dark:bg-white/10 text-neutral-600 dark:text-neutral-300'
                        : granted
                        ? 'bg-[#3ddc68]/18 text-[#159947] dark:text-[#4be879]'
                        : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                    }`}
                  >
                    {!isNative
                      ? 'APK Required'
                      : granted
                      ? 'Synced'
                      : 'Access Needed'}
                  </span>
                </div>
                <p className="mt-0.5 text-[12.5px] text-[#7a7d89] dark:text-[#989ca9]">
                  {connectedCount > 0
                    ? `${connectedCount} contact${connectedCount === 1 ? '' : 's'} connected on Roqu`
                    : 'Connect people from your address book'}
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close contacts"
                className="w-8 h-8 rounded-full bg-black/[0.06] dark:bg-white/[0.1] flex items-center justify-center text-[#2a2c35] dark:text-white cursor-pointer active:scale-90 transition-transform"
              >
                <X className="w-4 h-4 stroke-[2.2]" />
              </button>
            </header>

            {/* iOS Search Field */}
            <div className="relative z-10 px-4 py-3 shrink-0">
              <div className="h-[40px] px-3 rounded-[13px] bg-black/[0.055] dark:bg-white/[0.08] flex items-center gap-2">
                <Search className="w-4 h-4 text-[#8d8f9a] shrink-0" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search contacts by name or number"
                  className="w-full bg-transparent text-[14.5px] text-[#14151a] dark:text-white placeholder:text-[#8d8f9a] outline-none"
                />
              </div>
            </div>

            {/* Body */}
            <div className="relative z-10 flex-1 overflow-y-auto no-scrollbar px-4 pb-[max(var(--safe-bottom),24px)]">
              {/* Permission Card when inside APK and not granted OR outside APK */}
              {(!isNative || !granted) && (
                <div className="mb-4 rounded-[22px] p-4 bg-white/90 dark:bg-[#1e2029] border border-black/[0.06] dark:border-white/[0.09] shadow-[0_6px_24px_rgba(0,0,0,0.05)]">
                  <div className="flex items-start gap-3.5">
                    <div className="w-11 h-11 rounded-[13px] bg-[#f6f600] text-[#14151a] flex items-center justify-center shrink-0 shadow-sm">
                      <Users className="w-5 h-5 stroke-[2.2]" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-[15.5px] font-semibold text-[#14151a] dark:text-white">
                        {isNative
                          ? 'Allow Contact Access'
                          : 'Device Contacts in Roqu APK'}
                      </h3>
                      <p className="mt-1 text-[13px] leading-[1.4] text-[#7a7d89] dark:text-[#a0a4b2]">
                        {isNative
                          ? 'See who in your address book is already on Roqu, send direct Sparks, and load your full paginated contact list.'
                          : 'Native Android contact pagination (READ_CONTACTS) activates automatically when opened inside the installed Roqu v2 APK.'}
                      </p>
                    </div>
                  </div>

                  {isNative ? (
                    <div className="mt-3.5 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleRequestAccess}
                        className="flex-1 h-11 rounded-[14px] bg-[#14151a] dark:bg-[#f6f600] text-white dark:text-[#14151a] text-[14px] font-semibold cursor-pointer active:scale-[0.98] transition-transform"
                      >
                        Allow Contact Access
                      </button>
                      {needsSettings && (
                        <button
                          type="button"
                          onClick={openNativeAppSettings}
                          className="h-11 px-3.5 rounded-[14px] bg-black/[0.06] dark:bg-white/[0.1] text-[#14151a] dark:text-white text-[13.5px] font-medium flex items-center gap-1.5 cursor-pointer"
                        >
                          <Settings className="w-4 h-4" />
                          <span>Settings</span>
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="mt-3.5 flex items-center justify-between px-3.5 py-2.5 rounded-[13px] bg-[#f3f4f7] dark:bg-white/[0.06] text-[12.5px] text-[#7a7d89] dark:text-[#a0a4b2]">
                      <span>Quick preview below: people already on Roqu</span>
                      <Sparkles className="w-4 h-4 text-[#fb8a2e] shrink-0" />
                    </div>
                  )}
                </div>
              )}

              {/* Connected People from Roqu (always visible & interactive!) */}
              {(!isNative || !granted) && (
                <div>
                  <div className="px-1 mb-2 text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#8d8f9a]">
                    Quick Connect · On Roqu
                  </div>
                  <div className="rounded-[20px] overflow-hidden bg-white/90 dark:bg-[#1c1e26] border border-black/[0.05] dark:border-white/[0.08] divide-y divide-black/[0.05] dark:divide-white/[0.07]">
                    {Object.values(PROFILES)
                      .filter(
                        (p) =>
                          !p.isCurrentUser &&
                          (!debouncedQuery ||
                            p.name
                              .toLowerCase()
                              .includes(debouncedQuery.toLowerCase()) ||
                            (p.phone || '').includes(debouncedQuery))
                      )
                      .map((person) => {
                        const contactStub: NativeContactItem = {
                          id: person.id,
                          name: person.name,
                          phones: person.phone ? [person.phone] : [],
                          emails: [],
                        };
                        const isConnected = Boolean(sparkedContactIds[person.id]);
                        return (
                          <div
                            key={person.id}
                            className="px-3.5 py-3 flex items-center justify-between gap-3"
                          >
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                onOpenMatchedProfile(person);
                              }}
                              className="min-w-0 flex-1 flex items-center gap-3 text-left cursor-pointer"
                            >
                              <img
                                src={person.avatar}
                                alt={person.name}
                                className="w-10 h-10 rounded-full object-cover shrink-0"
                              />
                              <div className="min-w-0">
                                <div className="text-[14.5px] font-semibold text-[#14151a] dark:text-white truncate">
                                  {person.name}
                                </div>
                                <div className="text-[12px] text-[#8d8f9a] flex items-center gap-1.5 truncate">
                                  <Phone className="w-3 h-3 shrink-0" />
                                  <span>{person.phone || person.handle}</span>
                                </div>
                              </div>
                            </button>

                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={(e) => handleSparkContact(e, contactStub)}
                                className={`h-8 px-3 rounded-full text-[12.5px] font-semibold flex items-center gap-1 cursor-pointer active:scale-95 transition-all ${
                                  isConnected
                                    ? 'bg-[#f6f600] text-[#14151a]'
                                    : 'bg-black/[0.06] dark:bg-white/[0.1] text-[#14151a] dark:text-white'
                                }`}
                              >
                                {isConnected ? (
                                  <>
                                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                                    <span>Sparked</span>
                                  </>
                                ) : (
                                  <>
                                    <UserPlus className="w-3.5 h-3.5" />
                                    <span>Spark</span>
                                  </>
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  onClose();
                                  onOpenMatchedProfile(person);
                                }}
                                aria-label={`Open ${person.name}`}
                                className="w-7 h-7 rounded-full flex items-center justify-center text-[#8d8f9a] cursor-pointer"
                              >
                                <ChevronRight className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>
              )}

              {/* Paginated Native Android Contacts List */}
              {isNative && granted && (
                <div>
                  <div className="px-1 mb-2 flex items-center justify-between text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#8d8f9a]">
                    <span>Your Address Book</span>
                    <span>
                      {contacts.length} / {total}
                    </span>
                  </div>

                  {loadingInitial ? (
                    <div className="py-12 flex flex-col items-center justify-center text-[#8d8f9a]">
                      <Loader2 className="w-6 h-6 animate-spin mb-2" />
                      <span className="text-[13px]">Loading contacts...</span>
                    </div>
                  ) : errorMsg ? (
                    <div className="rounded-[20px] bg-white dark:bg-[#1c1e26] p-5 text-center">
                      <p className="text-[14px] font-medium text-[#14151a] dark:text-white">
                        {errorMsg}
                      </p>
                      <button
                        type="button"
                        onClick={loadFirstPage}
                        className="mt-3 px-4 py-2 rounded-full bg-[#14151a] dark:bg-white text-white dark:text-[#14151a] text-[13px] font-semibold cursor-pointer"
                      >
                        Retry
                      </button>
                    </div>
                  ) : contacts.length === 0 ? (
                    <div className="rounded-[20px] bg-white dark:bg-[#1c1e26] p-6 text-center text-[13.5px] text-[#8d8f9a]">
                      No contacts found matching “{debouncedQuery}”.
                    </div>
                  ) : (
                    <>
                      <div className="rounded-[20px] overflow-hidden bg-white/92 dark:bg-[#1c1e26] border border-black/[0.05] dark:border-white/[0.08] divide-y divide-black/[0.05] dark:divide-white/[0.07]">
                        {contacts.map((c) => {
                          const matched = findMatchedProfile(c);
                          const isSparked = Boolean(sparkedContactIds[c.id]);
                          const primaryDetail =
                            c.phones[0] || c.emails[0] || 'Saved contact';
                          const initials = c.name
                            .split(' ')
                            .filter(Boolean)
                            .slice(0, 2)
                            .map((w) => w[0]?.toUpperCase())
                            .join('');

                          return (
                            <div
                              key={c.id}
                              className="px-3.5 py-3 flex items-center justify-between gap-3"
                            >
                              <div className="min-w-0 flex-1 flex items-center gap-3">
                                {matched ? (
                                  <img
                                    src={matched.avatar}
                                    alt={c.name}
                                    className="w-10 h-10 rounded-full object-cover shrink-0 ring-2 ring-[#f6f600]"
                                  />
                                ) : (
                                  <div className="w-10 h-10 rounded-full bg-[#ececf1] dark:bg-white/[0.1] text-[#14151a] dark:text-white text-[13px] font-bold flex items-center justify-center shrink-0">
                                    {initials || '?'}
                                  </div>
                                )}

                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5">
                                    <span className="text-[14.5px] font-semibold text-[#14151a] dark:text-white truncate">
                                      {c.name || 'Unnamed Contact'}
                                    </span>
                                    {matched && (
                                      <span className="px-1.5 py-0.5 rounded-full bg-[#f6f600] text-[#14151a] text-[10px] font-bold shrink-0">
                                        On Roqu
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-[12px] text-[#8d8f9a] truncate">
                                    {primaryDetail}
                                  </div>
                                </div>
                              </div>

                              {matched ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    onClose();
                                    onOpenMatchedProfile(matched);
                                  }}
                                  className="h-8 px-3.5 rounded-full bg-[#14151a] dark:bg-white text-white dark:text-[#14151a] text-[12.5px] font-semibold shrink-0 cursor-pointer active:scale-95 transition-transform"
                                >
                                  Open
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={(e) => handleSparkContact(e, c)}
                                  className={`h-8 px-3 rounded-full text-[12.5px] font-semibold flex items-center gap-1 shrink-0 cursor-pointer active:scale-95 transition-all ${
                                    isSparked
                                      ? 'bg-[#f6f600] text-[#14151a]'
                                      : 'bg-black/[0.06] dark:bg-white/[0.1] text-[#14151a] dark:text-white'
                                  }`}
                                >
                                  {isSparked ? (
                                    <>
                                      <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                                      <span>Sparked</span>
                                    </>
                                  ) : (
                                    <>
                                      <Sparkles className="w-3.5 h-3.5" />
                                      <span>Invite</span>
                                    </>
                                  )}
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      {/* Bridge Pagination Sentinel & Load More Button */}
                      <div
                        ref={loadMoreRef}
                        className="mt-4 flex flex-col items-center gap-2"
                      >
                        {hasMore ? (
                          <button
                            type="button"
                            disabled={loadingMore}
                            onClick={loadNextPage}
                            className="h-10 px-5 rounded-full bg-black/[0.06] dark:bg-white/[0.1] text-[13px] font-semibold text-[#14151a] dark:text-white flex items-center gap-2 cursor-pointer"
                          >
                            {loadingMore && (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            )}
                            <span>
                              {loadingMore
                                ? 'Loading next page...'
                                : `Load more (${Math.max(0, total - contacts.length)} left)`}
                            </span>
                          </button>
                        ) : (
                          <span className="text-[12px] text-[#8d8f9a] py-2">
                            All {total} contacts loaded
                          </span>
                        )}
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          </motion.section>
        </div>
      )}
    </AnimatePresence>
  );
};
