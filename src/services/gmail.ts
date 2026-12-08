// Client-side Gmail API v1 Service (uses in-memory Google OAuth access token)

const GMAIL_API_BASE = 'https://gmail.googleapis.com/gmail/v1/users/me';

export class GmailAuthError extends Error {
  constructor(message = 'Your Google Gmail session has expired. Please sign in with Google again.') {
    super(message);
    this.name = 'GmailAuthError';
  }
}

export interface GmailLabel {
  id: string;
  name: string;
  type?: string;
}

export interface GmailMessageItem {
  id: string;
  threadId: string;
  labelIds: string[];
  snippet: string;
  subject: string;
  from: string;
  to: string;
  date: string;
  isUnread: boolean;
  isStarred: boolean;
  bodyText?: string;
}

export interface GmailProfileInfo {
  emailAddress: string;
  messagesTotal: number;
  threadsTotal: number;
}

function decodeBase64Url(input: string): string {
  try {
    const normalized = input.replace(/-/g, '+').replace(/_/g, '/');
    const padLength = (4 - (normalized.length % 4)) % 4;
    const padded = normalized + '='.repeat(padLength);
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return new TextDecoder('utf-8', { fatal: false }).decode(bytes);
  } catch {
    return '';
  }
}

function encodeBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function stripHtmlTagsSafely(html: string): string {
  // Parse safely using DOMParser in memory without executing scripts, then extract plain text
  try {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    return (doc.body.textContent || '').replace(/\n{3,}/g, '\n\n').trim();
  } catch {
    return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  }
}

function extractBodyText(payload: any): string {
  if (!payload) return '';

  if (payload.mimeType === 'text/plain' && payload.body?.data) {
    return decodeBase64Url(payload.body.data);
  }

  if (Array.isArray(payload.parts)) {
    // Prefer text/plain first
    for (const part of payload.parts) {
      if (part.mimeType === 'text/plain' && part.body?.data) {
        return decodeBase64Url(part.body.data);
      }
    }
    // Recurse into multipart containers
    for (const part of payload.parts) {
      const nested = extractBodyText(part);
      if (nested) return nested;
    }
  }

  if (payload.mimeType === 'text/html' && payload.body?.data) {
    return stripHtmlTagsSafely(decodeBase64Url(payload.body.data));
  }

  if (payload.body?.data) {
    return decodeBase64Url(payload.body.data);
  }

  return '';
}

function parseHeaders(headers: Array<{ name: string; value: string }> = []) {
  const map: Record<string, string> = {};
  for (const h of headers) {
    map[h.name.toLowerCase()] = h.value;
  }
  return {
    subject: map['subject'] || '(No subject)',
    from: map['from'] || 'Unknown sender',
    to: map['to'] || '',
    date: map['date'] || '',
  };
}

async function gmailFetch(accessToken: string, path: string, init: RequestInit = {}) {
  const res = await fetch(`${GMAIL_API_BASE}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      ...(init.headers || {}),
    },
  });

  if (res.status === 401 || res.status === 403) {
    const errBody = await res.json().catch(() => ({}));
    if (res.status === 401) {
      throw new GmailAuthError();
    }
    throw new Error(errBody?.error?.message || 'Permission denied for Gmail API.');
  }

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(errBody?.error?.message || `Gmail request failed (${res.status}).`);
  }

  if (res.status === 204) return null;
  return res.json();
}

function sanitizeHeaderValue(value: string): string {
  // Prevent CRLF header injection
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function buildRawMimeMessage(to: string, subject: string, body: string): string {
  const safeTo = sanitizeHeaderValue(to);
  const safeSubject = sanitizeHeaderValue(subject);
  const rawEmail = [
    `To: ${safeTo}`,
    `Subject: ${safeSubject}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset="UTF-8"',
    '',
    body,
  ].join('\r\n');
  return encodeBase64Url(rawEmail);
}

export async function fetchGmailProfile(accessToken: string): Promise<GmailProfileInfo> {
  return gmailFetch(accessToken, '/profile');
}

export async function fetchGmailLabels(accessToken: string): Promise<GmailLabel[]> {
  const data = await gmailFetch(accessToken, '/labels');
  return data?.labels || [];
}

export async function fetchGmailMessages(
  accessToken: string,
  options: { labelId?: string; q?: string; maxResults?: number } = {}
): Promise<GmailMessageItem[]> {
  const params = new URLSearchParams();
  params.set('maxResults', String(options.maxResults || 15));
  if (options.labelId && options.labelId !== 'ALL') {
    params.append('labelIds', options.labelId);
  }
  if (options.q?.trim()) {
    params.set('q', options.q.trim());
  }

  const listData = await gmailFetch(accessToken, `/messages?${params.toString()}`);
  const refs: Array<{ id: string; threadId: string }> = listData?.messages || [];
  if (refs.length === 0) return [];

  const hydrated = await Promise.all(
    refs.map(async (ref) => {
      const msg = await gmailFetch(
        accessToken,
        `/messages/${encodeURIComponent(ref.id)}?format=metadata&metadataHeaders=Subject&metadataHeaders=From&metadataHeaders=To&metadataHeaders=Date`
      );
      const headers = parseHeaders(msg?.payload?.headers);
      const labelIds: string[] = msg?.labelIds || [];
      return {
        id: msg.id,
        threadId: msg.threadId,
        labelIds,
        snippet: msg.snippet || '',
        subject: headers.subject,
        from: headers.from,
        to: headers.to,
        date: headers.date,
        isUnread: labelIds.includes('UNREAD'),
        isStarred: labelIds.includes('STARRED'),
      } as GmailMessageItem;
    })
  );

  return hydrated;
}

export async function fetchGmailMessageDetail(
  accessToken: string,
  messageId: string
): Promise<GmailMessageItem> {
  const msg = await gmailFetch(
    accessToken,
    `/messages/${encodeURIComponent(messageId)}?format=full`
  );
  const headers = parseHeaders(msg?.payload?.headers);
  const labelIds: string[] = msg?.labelIds || [];
  const bodyText = extractBodyText(msg?.payload) || msg?.snippet || '';
  return {
    id: msg.id,
    threadId: msg.threadId,
    labelIds,
    snippet: msg.snippet || '',
    subject: headers.subject,
    from: headers.from,
    to: headers.to,
    date: headers.date,
    isUnread: labelIds.includes('UNREAD'),
    isStarred: labelIds.includes('STARRED'),
    bodyText,
  };
}

export async function sendGmailMessage(
  accessToken: string,
  params: { to: string; subject: string; body: string }
) {
  const raw = buildRawMimeMessage(params.to, params.subject, params.body);
  return gmailFetch(accessToken, '/messages/send', {
    method: 'POST',
    body: JSON.stringify({ raw }),
  });
}

export async function createGmailDraft(
  accessToken: string,
  params: { to: string; subject: string; body: string }
) {
  const raw = buildRawMimeMessage(params.to, params.subject, params.body);
  return gmailFetch(accessToken, '/drafts', {
    method: 'POST',
    body: JSON.stringify({ message: { raw } }),
  });
}

export async function modifyGmailMessageLabels(
  accessToken: string,
  messageId: string,
  params: { addLabelIds?: string[]; removeLabelIds?: string[] }
) {
  return gmailFetch(accessToken, `/messages/${encodeURIComponent(messageId)}/modify`, {
    method: 'POST',
    body: JSON.stringify(params),
  });
}

export async function trashGmailMessage(accessToken: string, messageId: string) {
  return gmailFetch(accessToken, `/messages/${encodeURIComponent(messageId)}/trash`, {
    method: 'POST',
  });
}
