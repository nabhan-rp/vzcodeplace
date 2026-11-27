import { useCallback, useEffect, useState } from 'react';
import { CODEPLACE_CATALOG } from '../data/codeplaceCatalog';
import type { CodeplaceStack } from '../data/services';

export interface RecentViewedEntry {
  id: string;
  viewedAt: number;
}

export type SubmissionType = 'submit_code' | 'custom_request';

export interface CodeplaceSubmission {
  id: string;
  type: SubmissionType;
  projectTitle: string;
  email: string;
  stack: CodeplaceStack;
  demoOrRepoUrl: string;
  licenseModel: string;
  notes: string;
  submittedAt: number;
  syncedToEdge: boolean;
  savedToD1?: boolean;
  notifiedChannels?: string[];
}

const BOOKMARKS_KEY = 'vz_codeplace_bookmarks';
const RECENT_KEY = 'vz_codeplace_recent';
const SUBMISSIONS_KEY = 'vz_codeplace_submissions';
const MAX_RECENT = 6;
const MAX_SUBMISSIONS = 10;
const VALID_ITEM_IDS = new Set(CODEPLACE_CATALOG.map((item) => item.id));

function readBookmarks(): string[] {
  try {
    const raw = localStorage.getItem(BOOKMARKS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.filter(
          (id): id is string => typeof id === 'string' && VALID_ITEM_IDS.has(id)
        );
      }
    }
  } catch {
    // Ignore storage error
  }
  return [];
}

function readRecentViewed(): RecentViewedEntry[] {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.filter(
          (entry): entry is RecentViewedEntry =>
            typeof entry === 'object' &&
            entry !== null &&
            typeof entry.id === 'string' &&
            VALID_ITEM_IDS.has(entry.id) &&
            typeof entry.viewedAt === 'number'
        );
      }
    }
  } catch {
    // Ignore storage error
  }
  return [];
}

function readSubmissions(): CodeplaceSubmission[] {
  try {
    const raw = localStorage.getItem(SUBMISSIONS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.filter(
          (entry): entry is CodeplaceSubmission =>
            typeof entry === 'object' &&
            entry !== null &&
            typeof entry.id === 'string' &&
            typeof entry.projectTitle === 'string'
        );
      }
    }
  } catch {
    // Ignore storage error
  }
  return [];
}

export function useCodeplaceState() {
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(readBookmarks);
  const [recentViewed, setRecentViewed] = useState<RecentViewedEntry[]>(readRecentViewed);
  const [submissions, setSubmissions] = useState<CodeplaceSubmission[]>(readSubmissions);

  useEffect(() => {
    try {
      localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bookmarkedIds));
    } catch {
      // Ignore storage error
    }
  }, [bookmarkedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(recentViewed));
    } catch {
      // Ignore storage error
    }
  }, [recentViewed]);

  useEffect(() => {
    try {
      localStorage.setItem(SUBMISSIONS_KEY, JSON.stringify(submissions));
    } catch {
      // Ignore storage error
    }
  }, [submissions]);

  const toggleBookmark = useCallback((id: string) => {
    setBookmarkedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [id, ...prev]
    );
  }, []);

  const isBookmarked = useCallback(
    (id: string) => bookmarkedIds.includes(id),
    [bookmarkedIds]
  );

  const recordView = useCallback((id: string) => {
    const now = Date.now();
    setRecentViewed((prev) => {
      const withoutCurrent = prev.filter((entry) => entry.id !== id);
      return [{ id, viewedAt: now }, ...withoutCurrent].slice(0, MAX_RECENT);
    });
  }, []);

  const clearRecent = useCallback(() => {
    setRecentViewed([]);
  }, []);

  const addSubmission = useCallback((submission: CodeplaceSubmission) => {
    setSubmissions((prev) => [submission, ...prev].slice(0, MAX_SUBMISSIONS));
  }, []);

  return {
    bookmarkedIds,
    recentViewed,
    submissions,
    isBookmarked,
    toggleBookmark,
    recordView,
    clearRecent,
    addSubmission,
  };
}
