/*
  What visitors send from the website's contact form: one document per
  message in `messages`, saved by `/api/contact` after Turnstile and
  rate-limit checks. Watched live in capped pages so a spam burst can't
  trigger unbounded Firestore reads.
*/

import { useEffect, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from './firebase';

export const PAGE_SIZE = 50;
const UNREAD_CAP = 100;
const SAFE_EMAIL = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export const isSafeEmail = (email: string) => email.length <= 320 && SAFE_EMAIL.test(email);

export interface Message {
  id: string;
  name: string;
  email: string;
  /** Which choices they ticked: services, "a question", "something else". */
  needs: string[];
  message: string;
  /** The language of the page they sent it from. */
  locale: 'ar' | 'en';
  createdAt: Date | null;
  read: boolean;
}

const messages = collection(db, 'messages');

function fromDoc(id: string, data: Record<string, unknown>): Message {
  return {
    id,
    name: String(data.name ?? ''),
    email: String(data.email ?? ''),
    needs: Array.isArray(data.needs) ? data.needs.map(String) : [],
    message: String(data.message ?? ''),
    locale: data.locale === 'en' ? 'en' : 'ar',
    createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : null,
    read: Boolean(data.read),
  };
}

/** Recent messages, newest first, capped to `max` docs (kept live as they arrive). */
export function useMessages(max = PAGE_SIZE) {
  const [list, setList] = useState<Message[] | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState('');

  useEffect(
    () =>
      onSnapshot(
        query(messages, orderBy('createdAt', 'desc'), limit(max + 1)),
        (snap) => {
          setHasMore(snap.docs.length > max);
          setList(snap.docs.slice(0, max).map((d) => fromDoc(d.id, d.data())));
        },
        (e) =>
          setError(
            e.code === 'permission-denied'
              ? 'Firebase isn’t letting the dashboard read messages yet. Publish the latest dashboard/firestore.rules in the Firebase console (Firestore → Rules), then reload.'
              : 'Couldn’t load the messages. Check the connection, then reload.',
          ),
      ),
    [max],
  );

  return { messages: list, hasMore, error };
}

/** Lightweight unread count for the sidebar badge, capped so it never scans the whole collection. */
export function useUnreadCount() {
  const [count, setCount] = useState(0);
  const [capped, setCapped] = useState(false);

  useEffect(
    () =>
      onSnapshot(
        query(messages, where('read', '==', false), limit(UNREAD_CAP)),
        (snap) => {
          setCapped(snap.size >= UNREAD_CAP);
          setCount(snap.size >= UNREAD_CAP ? UNREAD_CAP - 1 : snap.size);
        },
        () => {
          setCount(0);
          setCapped(false);
        },
      ),
    [],
  );

  return { count, capped };
}

export const setRead = (id: string, read: boolean) => updateDoc(doc(messages, id), { read });

export const deleteMessage = (id: string) => deleteDoc(doc(messages, id));
