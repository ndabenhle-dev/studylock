import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../../context/AuthContext';
import {
  fetchGmailProfile,
  fetchGmailMessages,
  fetchGmailMessageDetail,
  sendGmailMessage,
  createGmailDraft,
  modifyGmailMessageLabels,
  trashGmailMessage,
  GmailMessageItem,
  GmailProfileInfo,
  GmailAuthError,
} from '../../services/gmail';
import {
  Mail,
  Inbox,
  Send,
  FileEdit,
  Star,
  Trash2,
  Search,
  RefreshCw,
  Plus,
  Archive,
  MailOpen,
  Reply,
  AlertCircle,
  CheckCircle2,
  Loader2,
  X,
  ShieldAlert,
} from 'lucide-react';
import { GlassyIcon } from '../common/GlassyIcon';
import { IOS_SPRING } from '../common/MotionPrimitives';

interface ConfirmActionState {
  title: string;
  description: string;
  confirmLabel: string;
  variant: 'primary' | 'danger';
  onConfirm: () => Promise<void>;
}

const FOLDERS = [
  { id: 'INBOX', label: 'Inbox', icon: <Inbox className="w-4 h-4" /> },
  { id: 'STARRED', label: 'Starred', icon: <Star className="w-4 h-4" /> },
  { id: 'SENT', label: 'Sent', icon: <Send className="w-4 h-4" /> },
  { id: 'DRAFT', label: 'Drafts', icon: <FileEdit className="w-4 h-4" /> },
  { id: 'TRASH', label: 'Trash', icon: <Trash2 className="w-4 h-4" /> },
];

export const GmailView: React.FC = () => {
  const { googleAccessToken, connectGmailWithGoogle, clearGmailSession, currentUser } = useAuth();

  const [profile, setProfile] = useState<GmailProfileInfo | null>(null);
  const [activeFolder, setActiveFolder] = useState<string>('INBOX');
  const [searchQuery, setSearchQuery] = useState('');
  const [messages, setMessages] = useState<GmailMessageItem[]>([]);
  const [selectedMessage, setSelectedMessage] = useState<GmailMessageItem | null>(null);
  const [loadingList, setLoadingList] = useState(false);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const [composeTo, setComposeTo] = useState('');
  const [composeSubject, setComposeSubject] = useState('');
  const [composeBody, setComposeBody] = useState('');

  const [confirmState, setConfirmState] = useState<ConfirmActionState | null>(null);
  const [isExecutingAction, setIsExecutingAction] = useState(false);

  const handleAuthError = useCallback(
    (err: unknown) => {
      if (err instanceof GmailAuthError) {
        clearGmailSession();
        setError(err.message);
      } else {
        setError(err instanceof Error ? err.message : 'An unexpected Gmail error occurred.');
      }
    },
    [clearGmailSession]
  );

  const loadMailbox = useCallback(
    async (folderId = activeFolder, q = searchQuery) => {
      if (!googleAccessToken) return;
      setLoadingList(true);
      setError(null);
      try {
        const [prof, msgs] = await Promise.all([
          fetchGmailProfile(googleAccessToken),
          fetchGmailMessages(googleAccessToken, {
            labelId: folderId,
            q,
            maxResults: 15,
          }),
        ]);
        setProfile(prof);
        setMessages(msgs);
      } catch (err) {
        handleAuthError(err);
      } finally {
        setLoadingList(false);
      }
    },
    [googleAccessToken, activeFolder, searchQuery, handleAuthError]
  );

  useEffect(() => {
    if (googleAccessToken) {
      loadMailbox(activeFolder, searchQuery);
    } else {
      setProfile(null);
      setMessages([]);
      setSelectedMessage(null);
    }
  }, [googleAccessToken, activeFolder]);

  const handleConnectGoogle = async () => {
    setIsConnecting(true);
    setError(null);
    try {
      await connectGmailWithGoogle();
    } catch (err: any) {
      setError(err?.message || 'Unable to connect your Google Gmail account.');
    } finally {
      setIsConnecting(false);
    }
  };

  const handleSelectMessage = async (msg: GmailMessageItem) => {
    if (!googleAccessToken) return;
    setSelectedMessage(msg);
    setLoadingDetail(true);
    setError(null);
    try {
      const full = await fetchGmailMessageDetail(googleAccessToken, msg.id);
      setSelectedMessage(full);
    } catch (err) {
      handleAuthError(err);
    } finally {
      setLoadingDetail(false);
    }
  };

  const openComposeTemplate = (template: 'teacher' | 'summary' | 'blank') => {
    if (template === 'teacher') {
      setComposeTo('');
      setComposeSubject(`Grade ${currentUser.grade || 10} CAPS Question`);
      setComposeBody(
        `Hi Teacher,\n\nI am revising Grade ${currentUser.grade || 10} work on StudyLock and would appreciate guidance on:\n\n[Write your question here]\n\nThank you,\n${currentUser.name}`
      );
    } else if (template === 'summary') {
      setComposeTo(profile?.emailAddress || currentUser.email || '');
      setComposeSubject(`StudyLock Grade ${currentUser.grade || 10} Revision Notes`);
      setComposeBody(
        `CAPS Revision Checklist:\n- Key Definitions & Formulas\n- Worked Past Paper Questions\n- Focus Session Target: 45 mins\n\nSent from StudyLock`
      );
    } else {
      setComposeTo('');
      setComposeSubject('');
      setComposeBody('');
    }
    setIsComposeOpen(true);
  };

  const handleReply = (msg: GmailMessageItem) => {
    const replyTarget = msg.from.match(/<([^>]+)>/)?.[1] || msg.from;
    setComposeTo(replyTarget);
    setComposeSubject(msg.subject.startsWith('Re:') ? msg.subject : `Re: ${msg.subject}`);
    setComposeBody(`\n\n--- On ${msg.date}, ${msg.from} wrote ---\n${msg.bodyText || msg.snippet}`);
    setIsComposeOpen(true);
  };

  const requestSendEmail = (e: React.FormEvent) => {
    e.preventDefault();
    if (!googleAccessToken) return;
    setConfirmState({
      title: 'Send Email via Gmail?',
      description: `Are you sure you want to send "${composeSubject || '(No subject)'}" to ${composeTo}?`,
      confirmLabel: 'Confirm & Send Email',
      variant: 'primary',
      onConfirm: async () => {
        await sendGmailMessage(googleAccessToken, {
          to: composeTo,
          subject: composeSubject,
          body: composeBody,
        });
        setIsComposeOpen(false);
        setStatusBanner(`Email sent to ${composeTo}.`);
        await loadMailbox(activeFolder, searchQuery);
      },
    });
  };

  const requestSaveDraft = () => {
    if (!googleAccessToken) return;
    setConfirmState({
      title: 'Save Email as Gmail Draft?',
      description: `Save "${composeSubject || '(No subject)'}" to your Gmail Drafts folder?`,
      confirmLabel: 'Save Draft',
      variant: 'primary',
      onConfirm: async () => {
        await createGmailDraft(googleAccessToken, {
          to: composeTo,
          subject: composeSubject,
          body: composeBody,
        });
        setIsComposeOpen(false);
        setStatusBanner('Draft saved to your Gmail account.');
        await loadMailbox(activeFolder, searchQuery);
      },
    });
  };

  const requestTrashMessage = (msg: GmailMessageItem) => {
    if (!googleAccessToken) return;
    setConfirmState({
      title: 'Move Email to Trash?',
      description: `Are you sure you want to move "${msg.subject}" from ${msg.from} to your Gmail Trash?`,
      confirmLabel: 'Move to Trash',
      variant: 'danger',
      onConfirm: async () => {
        await trashGmailMessage(googleAccessToken, msg.id);
        setSelectedMessage(null);
        setStatusBanner(`Moved "${msg.subject}" to Trash.`);
        await loadMailbox(activeFolder, searchQuery);
      },
    });
  };

  const requestToggleRead = (msg: GmailMessageItem) => {
    if (!googleAccessToken) return;
    const actionText = msg.isUnread ? 'Mark as Read' : 'Mark as Unread';
    setConfirmState({
      title: `${actionText}?`,
      description: `Update Gmail status for "${msg.subject}" to ${msg.isUnread ? 'read' : 'unread'}?`,
      confirmLabel: actionText,
      variant: 'primary',
      onConfirm: async () => {
        await modifyGmailMessageLabels(
          googleAccessToken,
          msg.id,
          msg.isUnread ? { removeLabelIds: ['UNREAD'] } : { addLabelIds: ['UNREAD'] }
        );
        setStatusBanner(`Updated "${msg.subject}" (${actionText}).`);
        await loadMailbox(activeFolder, searchQuery);
        setSelectedMessage((prev) =>
          prev && prev.id === msg.id ? { ...prev, isUnread: !msg.isUnread } : prev
        );
      },
    });
  };

  const requestArchiveMessage = (msg: GmailMessageItem) => {
    if (!googleAccessToken) return;
    setConfirmState({
      title: 'Archive Email?',
      description: `Remove "${msg.subject}" from your Gmail Inbox and archive it?`,
      confirmLabel: 'Archive Email',
      variant: 'primary',
      onConfirm: async () => {
        await modifyGmailMessageLabels(googleAccessToken, msg.id, {
          removeLabelIds: ['INBOX'],
        });
        setSelectedMessage(null);
        setStatusBanner(`Archived "${msg.subject}".`);
        await loadMailbox(activeFolder, searchQuery);
      },
    });
  };

  const executeConfirmedAction = async () => {
    if (!confirmState) return;
    setIsExecutingAction(true);
    setError(null);
    try {
      await confirmState.onConfirm();
      setConfirmState(null);
    } catch (err) {
      setConfirmState(null);
      handleAuthError(err);
    } finally {
      setIsExecutingAction(false);
    }
  };

  if (!googleAccessToken) {
    return (
      <div className="max-w-2xl mx-auto py-10">
        <div className="ios-glass-elevated rounded-3xl p-8 sm:p-10 text-center space-y-5">
          <GlassyIcon icon={Mail} tone="crimson" size="xl" className="mx-auto" />
          <div className="space-y-2">
            <h1 className="font-display text-2xl font-black text-stone-900 dark:text-white">
              Connect Gmail to StudyLock
            </h1>
            <p className="text-xs text-stone-600 dark:text-zinc-400 max-w-md mx-auto leading-relaxed">
              Sign in with Google to read school and study emails, contact teachers, save revision drafts, and manage your inbox without leaving StudyLock.
            </p>
          </div>

          {error && (
            <div className="p-3 bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-400/30 text-rose-800 dark:text-rose-200 rounded-xl text-xs flex items-center justify-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Official Google Sign-In Button Styling */}
          <div className="flex justify-center pt-1">
            <button
              type="button"
              onClick={handleConnectGoogle}
              disabled={isConnecting}
              className="gsi-material-button inline-flex items-center gap-3 px-5 py-2.5 rounded-xl bg-white hover:bg-stone-50 border border-stone-300 shadow-sm text-stone-800 font-bold text-sm transition-all disabled:opacity-60 active:scale-95"
            >
              <div className="gsi-material-button-icon w-5 h-5 shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="block w-full h-full">
                  <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                  <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                  <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                  <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                  <path fill="none" d="M0 0h48v48H0z" />
                </svg>
              </div>
              <span className="gsi-material-button-contents">
                {isConnecting ? 'Connecting Google...' : 'Sign in with Google'}
              </span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="ios-glass p-4 sm:p-5 rounded-3xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <GlassyIcon icon={Mail} tone="crimson" size="md" />
          <div>
            <h1 className="font-display text-lg font-black text-stone-900 dark:text-white">Study Mail (Gmail)</h1>
            <p className="text-xs text-stone-500 dark:text-zinc-400">
              Connected as{' '}
              <strong className="text-stone-700 dark:text-zinc-200">{profile?.emailAddress || currentUser.email}</strong>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => openComposeTemplate('teacher')}
            className="px-3 py-2 rounded-xl border border-stone-200 dark:border-white/15 bg-stone-50 dark:bg-white/[0.05] hover:bg-stone-100 dark:hover:bg-white/[0.1] text-xs font-bold text-stone-700 dark:text-zinc-200 transition-colors"
          >
            Email Teacher
          </button>
          <button
            onClick={() => openComposeTemplate('blank')}
            className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-[0_8px_20px_-6px_rgba(99,102,241,0.6)] transition-all active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Compose Email</span>
          </button>
        </div>
      </div>

      {statusBanner && (
        <div className="p-3 bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-400/30 text-emerald-800 dark:text-emerald-200 rounded-2xl text-xs flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{statusBanner}</span>
          </div>
          <button onClick={() => setStatusBanner(null)} className="text-emerald-700 dark:text-emerald-300 hover:opacity-80">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {error && (
        <div className="p-3 bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-400/30 text-rose-800 dark:text-rose-200 rounded-2xl text-xs flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError(null)} className="text-rose-700 dark:text-rose-300 hover:opacity-80">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Search & Folder Toolbar */}
      <div className="ios-glass p-3 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {FOLDERS.map((folder) => {
            const active = activeFolder === folder.id;
            return (
              <button
                key={folder.id}
                onClick={() => {
                  setSelectedMessage(null);
                  setActiveFolder(folder.id);
                }}
                className={`relative px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0 transition-colors ${
                  active
                    ? 'text-white'
                    : 'bg-stone-100 dark:bg-white/[0.05] text-stone-700 dark:text-zinc-300 hover:bg-stone-200 dark:hover:bg-white/[0.1]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="gmailFolderPill"
                    transition={IOS_SPRING}
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 shadow-xs"
                  />
                )}
                <span className="relative z-10">{folder.icon}</span>
                <span className="relative z-10">{folder.label}</span>
              </button>
            );
          })}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadMailbox(activeFolder, searchQuery);
          }}
          className="flex items-center gap-2"
        >
          <div className="relative flex-1 md:w-64">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-stone-400 dark:text-zinc-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Gmail messages..."
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-stone-200 dark:border-white/15 bg-stone-50 dark:bg-white/[0.05] text-stone-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <button
            type="button"
            onClick={() => loadMailbox(activeFolder, searchQuery)}
            disabled={loadingList}
            className="p-2 rounded-xl border border-stone-200 dark:border-white/15 bg-white dark:bg-white/[0.05] hover:bg-stone-50 dark:hover:bg-white/[0.1] text-stone-700 dark:text-zinc-200 transition-colors"
            title="Refresh Gmail"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingList ? 'animate-spin' : ''}`} />
          </button>
        </form>
      </div>

      {/* Main Split Mailbox */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Message List */}
        <div className="lg:col-span-5 ios-glass rounded-3xl overflow-hidden flex flex-col max-h-[600px]">
          <div className="px-4 py-3 border-b border-stone-200/80 dark:border-white/10 flex items-center justify-between text-xs font-bold text-stone-700 dark:text-zinc-200">
            <span>
              {FOLDERS.find((f) => f.id === activeFolder)?.label} ({messages.length})
            </span>
          </div>
          <div className="overflow-y-auto divide-y divide-stone-100 dark:divide-white/[0.07] flex-1">
            {loadingList ? (
              <div className="p-8 text-center text-xs text-stone-500 dark:text-zinc-400 flex flex-col items-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin text-indigo-500" />
                <span>Loading messages from Gmail...</span>
              </div>
            ) : messages.length === 0 ? (
              <div className="p-8 text-center text-xs text-stone-500 dark:text-zinc-400">
                No messages found in this folder.
              </div>
            ) : (
              messages.map((msg) => {
                const isSelected = selectedMessage?.id === msg.id;
                return (
                  <button
                    key={msg.id}
                    onClick={() => handleSelectMessage(msg)}
                    className={`w-full text-left p-3.5 transition-colors hover:bg-stone-50 dark:hover:bg-white/[0.05] ${
                      isSelected ? 'bg-indigo-50/70 dark:bg-indigo-500/15' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span
                        className={`text-xs truncate ${
                          msg.isUnread
                            ? 'font-black text-stone-900 dark:text-white'
                            : 'font-semibold text-stone-700 dark:text-zinc-300'
                        }`}
                      >
                        {msg.from}
                      </span>
                      {msg.isUnread && (
                        <span className="w-2 h-2 rounded-full bg-cyan-400 shrink-0" />
                      )}
                    </div>
                    <p
                      className={`text-xs truncate ${
                        msg.isUnread
                          ? 'font-bold text-stone-900 dark:text-white'
                          : 'font-medium text-stone-700 dark:text-zinc-300'
                      }`}
                    >
                      {msg.subject}
                    </p>
                    <p className="text-[11px] text-stone-500 dark:text-zinc-400 truncate mt-0.5">{msg.snippet}</p>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Message Reader */}
        <div className="lg:col-span-7 ios-glass rounded-3xl p-5 flex flex-col min-h-[420px] max-h-[600px]">
          {!selectedMessage ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center text-stone-400 dark:text-zinc-500 space-y-3">
              <GlassyIcon icon={Mail} tone="indigo" size="lg" />
              <p className="text-xs font-semibold">Select a message to read or reply</p>
            </div>
          ) : (
            <>
              <div className="pb-4 border-b border-stone-200/80 dark:border-white/10 space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="font-display text-base font-extrabold text-stone-900 dark:text-white leading-snug">
                    {selectedMessage.subject}
                  </h2>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => handleReply(selectedMessage)}
                      className="p-2 rounded-xl border border-stone-200 dark:border-white/15 hover:bg-stone-50 dark:hover:bg-white/[0.08] text-stone-700 dark:text-zinc-200 transition-colors"
                      title="Reply"
                    >
                      <Reply className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => requestToggleRead(selectedMessage)}
                      className="p-2 rounded-xl border border-stone-200 dark:border-white/15 hover:bg-stone-50 dark:hover:bg-white/[0.08] text-stone-700 dark:text-zinc-200 transition-colors"
                      title={selectedMessage.isUnread ? 'Mark as Read' : 'Mark as Unread'}
                    >
                      <MailOpen className="w-4 h-4" />
                    </button>
                    {activeFolder === 'INBOX' && (
                      <button
                        onClick={() => requestArchiveMessage(selectedMessage)}
                        className="p-2 rounded-xl border border-stone-200 dark:border-white/15 hover:bg-stone-50 dark:hover:bg-white/[0.08] text-stone-700 dark:text-zinc-200 transition-colors"
                        title="Archive"
                      >
                        <Archive className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      onClick={() => requestTrashMessage(selectedMessage)}
                      className="p-2 rounded-xl border border-rose-200 dark:border-rose-400/30 hover:bg-rose-50 dark:hover:bg-rose-500/15 text-rose-600 dark:text-rose-400 transition-colors"
                      title="Move to Trash"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="text-xs text-stone-600 dark:text-zinc-400 space-y-0.5">
                  <p>
                    <strong className="text-stone-800 dark:text-zinc-200">From:</strong> {selectedMessage.from}
                  </p>
                  {selectedMessage.to && (
                    <p>
                      <strong className="text-stone-800 dark:text-zinc-200">To:</strong> {selectedMessage.to}
                    </p>
                  )}
                  <p className="text-[11px] text-stone-400 dark:text-zinc-500">{selectedMessage.date}</p>
                </div>
              </div>

              <div className="py-4 flex-1 overflow-y-auto">
                {loadingDetail ? (
                  <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-zinc-400">
                    <Loader2 className="w-4 h-4 animate-spin text-indigo-500" />
                    <span>Loading full email body...</span>
                  </div>
                ) : (
                  <pre className="whitespace-pre-wrap font-sans text-xs text-stone-800 dark:text-zinc-200 leading-relaxed">
                    {selectedMessage.bodyText || selectedMessage.snippet}
                  </pre>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Compose Modal */}
      <AnimatePresence>
        {isComposeOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={IOS_SPRING}
              className="ios-glass-elevated w-full max-w-lg rounded-3xl overflow-hidden"
            >
              <div className="px-5 py-4 border-b border-stone-200/80 dark:border-white/10 flex items-center justify-between">
                <h3 className="font-display text-sm font-extrabold text-stone-900 dark:text-white">Compose Email</h3>
                <button
                  onClick={() => setIsComposeOpen(false)}
                  className="text-stone-400 dark:text-zinc-400 hover:text-stone-700 dark:hover:text-white p-1.5 rounded-xl hover:bg-white/10 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <form onSubmit={requestSendEmail} className="p-5 space-y-3 text-xs">
                <div>
                  <label className="block font-bold text-stone-700 dark:text-zinc-300 mb-1">To</label>
                  <input
                    type="email"
                    required
                    value={composeTo}
                    onChange={(e) => setComposeTo(e.target.value)}
                    placeholder="teacher@school.co.za"
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 dark:border-white/15 bg-white/80 dark:bg-white/[0.05] text-stone-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 dark:text-zinc-300 mb-1">Subject</label>
                  <input
                    type="text"
                    required
                    value={composeSubject}
                    onChange={(e) => setComposeSubject(e.target.value)}
                    placeholder="Study question or note summary"
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 dark:border-white/15 bg-white/80 dark:bg-white/[0.05] text-stone-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 dark:text-zinc-300 mb-1">Message</label>
                  <textarea
                    rows={7}
                    required
                    value={composeBody}
                    onChange={(e) => setComposeBody(e.target.value)}
                    placeholder="Write your email..."
                    className="w-full p-3 rounded-xl border border-stone-300 dark:border-white/15 bg-white/80 dark:bg-white/[0.05] text-stone-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={requestSaveDraft}
                    className="px-3.5 py-2 rounded-xl border border-stone-200 dark:border-white/15 hover:bg-stone-50 dark:hover:bg-white/[0.08] font-bold text-stone-700 dark:text-zinc-200"
                  >
                    Save as Draft
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsComposeOpen(false)}
                      className="px-3.5 py-2 rounded-xl text-stone-600 dark:text-zinc-400 hover:bg-stone-100 dark:hover:bg-white/[0.06] font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold flex items-center gap-1.5"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Send Email</span>
                    </button>
                  </div>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Mandatory Explicit Confirmation Dialog */}
      <AnimatePresence>
        {confirmState && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 backdrop-blur-md p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={IOS_SPRING}
              className="ios-glass-elevated w-full max-w-md rounded-3xl p-6 space-y-4"
            >
              <div className="flex items-start gap-3">
                <GlassyIcon
                  icon={ShieldAlert}
                  tone={confirmState.variant === 'danger' ? 'crimson' : 'indigo'}
                  size="md"
                />
                <div className="space-y-1">
                  <h3 className="font-display text-sm font-extrabold text-stone-900 dark:text-white">
                    {confirmState.title}
                  </h3>
                  <p className="text-xs text-stone-600 dark:text-zinc-400 leading-relaxed">
                    {confirmState.description}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  disabled={isExecutingAction}
                  onClick={() => setConfirmState(null)}
                  className="px-4 py-2 rounded-xl border border-stone-200 dark:border-white/15 hover:bg-stone-50 dark:hover:bg-white/[0.08] text-xs font-bold text-stone-700 dark:text-zinc-200"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isExecutingAction}
                  onClick={executeConfirmedAction}
                  className={`px-4 py-2 rounded-xl text-xs font-bold text-white flex items-center gap-1.5 disabled:opacity-60 ${
                    confirmState.variant === 'danger'
                      ? 'bg-rose-600 hover:bg-rose-500'
                      : 'bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500'
                  }`}
                >
                  {isExecutingAction && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{confirmState.confirmLabel}</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
