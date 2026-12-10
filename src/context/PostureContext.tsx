import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  DEFAULT_FILTERS,
  SEED_ACTIVITY,
  SEED_FINDINGS,
} from '../data/seedFindings';
import {
  ActivityEvent,
  Finding,
  OverviewFilters,
  RemediationStatus,
  TeamName,
} from '../types';

const STORAGE_KEY = 'accuknox_cspm_prototype_v1';

interface PersistedState {
  findings: Finding[];
  activityLog: ActivityEvent[];
  filters: OverviewFilters;
}

export type AppScreen = 'overview' | 'investigation' | 'remediation';

interface RouteState {
  screen: AppScreen;
  findingId: string;
}

interface ActionResult {
  ok: boolean;
  message: string;
}

interface PostureContextValue {
  route: RouteState;
  navigate: (screen: AppScreen, findingId?: string) => void;
  findings: Finding[];
  activityLog: ActivityEvent[];
  filters: OverviewFilters;
  setFilters: React.Dispatch<React.SetStateAction<OverviewFilters>>;
  resetFilters: () => void;
  getFindingById: (id: string) => Finding;
  assignFinding: (findingId: string, team: TeamName, assignee: string) => ActionResult;
  createSimulatedTicket: (findingId: string, ticketId: string, title?: string) => ActionResult;
  markReadyForVerification: (findingId: string) => ActionResult;
  runVerificationScan: (findingId: string, outcome: 'Passed' | 'Failed') => Promise<ActionResult>;
  scanningFindingId: string | null;
  resetDemo: () => void;
}

const PostureContext = createContext<PostureContextValue | null>(null);

function parseRouteFromPath(pathname: string): RouteState {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  if (normalized === '/remediation') {
    return { screen: 'remediation', findingId: 'FND-101' };
  }
  if (normalized === '/investigation') {
    return { screen: 'investigation', findingId: 'FND-101' };
  }
  if (normalized.startsWith('/findings/')) {
    const id = decodeURIComponent(normalized.slice('/findings/'.length)).trim();
    return { screen: 'investigation', findingId: id || 'FND-101' };
  }
  return { screen: 'overview', findingId: 'FND-101' };
}

function pathForRoute(screen: AppScreen, findingId?: string): string {
  if (screen === 'remediation') return '/remediation';
  if (screen === 'investigation') {
    return `/findings/${encodeURIComponent(findingId || 'FND-101')}`;
  }
  return '/';
}

function loadInitialState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        findings: structuredClone(SEED_FINDINGS),
        activityLog: structuredClone(SEED_ACTIVITY),
        filters: { ...DEFAULT_FILTERS },
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    if (!Array.isArray(parsed.findings) || parsed.findings.length === 0) {
      throw new Error('Invalid persisted findings');
    }
    return {
      findings: parsed.findings,
      activityLog: Array.isArray(parsed.activityLog) ? parsed.activityLog : structuredClone(SEED_ACTIVITY),
      filters: parsed.filters ? { ...DEFAULT_FILTERS, ...parsed.filters } : { ...DEFAULT_FILTERS },
    };
  } catch {
    return {
      findings: structuredClone(SEED_FINDINGS),
      activityLog: structuredClone(SEED_ACTIVITY),
      filters: { ...DEFAULT_FILTERS },
    };
  }
}

export function PostureProvider({ children }: { children: React.ReactNode }) {
  const [initial] = useState<PersistedState>(() => loadInitialState());
  const [findings, setFindings] = useState<Finding[]>(initial.findings);
  const [activityLog, setActivityLog] = useState<ActivityEvent[]>(initial.activityLog);
  const [filters, setFilters] = useState<OverviewFilters>(initial.filters);
  const [route, setRoute] = useState<RouteState>(() =>
    parseRouteFromPath(window.location.pathname)
  );
  const [scanningFindingId, setScanningFindingId] = useState<string | null>(null);
  const scanLockRef = useRef<string | null>(null);

  // Persist state reliably on every change
  useEffect(() => {
    try {
      const payload: PersistedState = { findings, activityLog, filters };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota issues gracefully
    }
  }, [findings, activityLog, filters]);

  // Listen to browser back / forward navigation
  useEffect(() => {
    const onPopState = () => {
      setRoute(parseRouteFromPath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((screen: AppScreen, findingId?: string) => {
    const targetId = findingId || route.findingId || 'FND-101';
    const nextPath = pathForRoute(screen, targetId);
    if (window.location.pathname !== nextPath) {
      window.history.pushState({ screen, findingId: targetId }, '', nextPath);
    }
    setRoute({ screen, findingId: targetId });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [route.findingId]);

  const getFindingById = useCallback(
    (id: string): Finding => {
      return findings.find((f) => f.id === id) || findings[0];
    },
    [findings]
  );

  const appendActivity = useCallback(
    (event: Omit<ActivityEvent, 'id' | 'timestamp'>) => {
      const now = new Date().toISOString();
      setActivityLog((prev) => {
        // Prevent duplicate consecutive identical events for the same finding
        const latestForFinding = prev.find((e) => e.findingId === event.findingId);
        if (
          latestForFinding &&
          latestForFinding.type === event.type &&
          latestForFinding.message === event.message
        ) {
          return prev;
        }
        const nextEvent: ActivityEvent = {
          ...event,
          id: `EVT-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          timestamp: now,
        };
        return [nextEvent, ...prev];
      });
    },
    []
  );

  const assignFinding = useCallback(
    (findingId: string, team: TeamName, assignee: string): ActionResult => {
      const trimmedAssignee = assignee.trim();
      if (!trimmedAssignee) {
        return { ok: false, message: 'Select an assignee before saving.' };
      }

      const current = findings.find((f) => f.id === findingId);
      if (!current) {
        return { ok: false, message: 'Finding not found.' };
      }

      if (current.ownerTeam === team && current.assignee === trimmedAssignee) {
        return {
          ok: true,
          message: `Assignment unchanged (${team} · ${trimmedAssignee}).`,
        };
      }

      const nextStatus: RemediationStatus =
        current.status === 'Open' ? 'In Progress' : current.status;

      setFindings((prev) =>
        prev.map((f) =>
          f.id === findingId
            ? {
                ...f,
                ownerTeam: team,
                assignee: trimmedAssignee,
                status: nextStatus,
              }
            : f
        )
      );

      appendActivity({
        findingId: current.id,
        findingTitle: current.title,
        type: 'assignment',
        message: `Assigned to ${team} · ${trimmedAssignee}`,
        actor: 'Security Operations',
      });

      return {
        ok: true,
        message: `Saved assignment: ${team} · ${trimmedAssignee}.`,
      };
    },
    [findings, appendActivity]
  );

  const createSimulatedTicket = useCallback(
    (findingId: string, ticketId: string, title?: string): ActionResult => {
      const normalizedId = ticketId.trim().toUpperCase();
      if (!normalizedId) {
        return { ok: false, message: 'Enter a ticket identifier such as SEC-1042.' };
      }
      if (!/^[A-Z]{2,10}-\d{1,6}$/.test(normalizedId)) {
        return {
          ok: false,
          message: 'Use standard ticket format such as SEC-1042.',
        };
      }

      const current = findings.find((f) => f.id === findingId);
      if (!current) {
        return { ok: false, message: 'Finding not found.' };
      }

      if (current.ticket) {
        return {
          ok: false,
          message: `Ticket ${current.ticket.id} is already linked to this finding.`,
        };
      }

      const duplicateElsewhere = findings.find(
        (f) => f.id !== findingId && f.ticket?.id.toUpperCase() === normalizedId
      );
      if (duplicateElsewhere) {
        return {
          ok: false,
          message: `Ticket ${normalizedId} is already linked to ${duplicateElsewhere.id}.`,
        };
      }

      const ticketTitle =
        (title && title.trim()) ||
        `Remediate ${current.title} (${current.resourceId})`;

      const nextStatus: RemediationStatus =
        current.status === 'Open' ? 'In Progress' : current.status;

      setFindings((prev) =>
        prev.map((f) =>
          f.id === findingId
            ? {
                ...f,
                status: nextStatus,
                ticket: {
                  id: normalizedId,
                  title: ticketTitle,
                  priority: f.severity,
                  createdAt: new Date().toISOString(),
                  system: 'Simulated Issue Tracker',
                },
              }
            : f
        )
      );

      appendActivity({
        findingId: current.id,
        findingTitle: current.title,
        type: 'ticket_created',
        message: `Created simulated ticket ${normalizedId}`,
        actor: current.assignee || 'Security Operations',
      });

      return {
        ok: true,
        message: `Created simulated ticket ${normalizedId}.`,
      };
    },
    [findings, appendActivity]
  );

  const markReadyForVerification = useCallback(
    (findingId: string): ActionResult => {
      const current = findings.find((f) => f.id === findingId);
      if (!current) {
        return { ok: false, message: 'Finding not found.' };
      }
      if (current.status === 'Resolved') {
        return { ok: false, message: 'Finding is already resolved.' };
      }
      if (current.status === 'Ready for Verification') {
        return {
          ok: true,
          message: 'Finding is already marked Ready for Verification.',
        };
      }

      setFindings((prev) =>
        prev.map((f) =>
          f.id === findingId ? { ...f, status: 'Ready for Verification' } : f
        )
      );

      appendActivity({
        findingId: current.id,
        findingTitle: current.title,
        type: 'status_changed',
        message: 'Marked Ready for Verification',
        actor: current.assignee || 'Security Operations',
      });

      return {
        ok: true,
        message: 'Status updated to Ready for Verification.',
      };
    },
    [findings, appendActivity]
  );

  const runVerificationScan = useCallback(
    async (findingId: string, outcome: 'Passed' | 'Failed'): Promise<ActionResult> => {
      if (scanLockRef.current) {
        return {
          ok: false,
          message: 'A simulated verification scan is already in progress.',
        };
      }

      const current = findings.find((f) => f.id === findingId);
      if (!current) {
        return { ok: false, message: 'Finding not found.' };
      }

      if (current.status !== 'Ready for Verification' && current.status !== 'Verification Failed') {
        return {
          ok: false,
          message: 'Mark the finding Ready for Verification before running a scan.',
        };
      }

      scanLockRef.current = findingId;
      setScanningFindingId(findingId);

      await new Promise((resolve) => setTimeout(resolve, 450));

      const scannedAt = new Date().toISOString();
      const nextStatus: RemediationStatus =
        outcome === 'Passed' ? 'Resolved' : 'Verification Failed';
      const checkDetail =
        outcome === 'Passed'
          ? current.passedVerificationReason
          : current.failedVerificationReason;
      const summary =
        outcome === 'Passed'
          ? 'Verification passed — finding resolved'
          : 'Verification failed — posture check still non-compliant';

      setFindings((prev) =>
        prev.map((f) =>
          f.id === findingId
            ? {
                ...f,
                status: nextStatus,
                lastVerification: {
                  outcome,
                  scannedAt,
                  summary,
                  checkDetail,
                },
              }
            : f
        )
      );

      appendActivity({
        findingId: current.id,
        findingTitle: current.title,
        type: outcome === 'Passed' ? 'verification_passed' : 'verification_failed',
        message:
          outcome === 'Passed'
            ? 'Simulated verification scan passed — marked Resolved'
            : 'Simulated verification scan failed — remains unresolved',
        actor: 'Simulated Posture Scanner',
      });

      scanLockRef.current = null;
      setScanningFindingId(null);

      return {
        ok: outcome === 'Passed',
        message: summary,
      };
    },
    [findings, appendActivity]
  );

  const resetFilters = useCallback(() => {
    setFilters({ ...DEFAULT_FILTERS });
  }, []);

  const resetDemo = useCallback(() => {
    scanLockRef.current = null;
    setScanningFindingId(null);
    const freshFindings = structuredClone(SEED_FINDINGS);
    const freshActivity = structuredClone(SEED_ACTIVITY);
    const freshFilters = { ...DEFAULT_FILTERS };
    setFindings(freshFindings);
    setActivityLog(freshActivity);
    setFilters(freshFilters);
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          findings: freshFindings,
          activityLog: freshActivity,
          filters: freshFilters,
        })
      );
    } catch {
      // Ignore storage error
    }
  }, []);

  return (
    <PostureContext.Provider
      value={{
        route,
        navigate,
        findings,
        activityLog,
        filters,
        setFilters,
        resetFilters,
        getFindingById,
        assignFinding,
        createSimulatedTicket,
        markReadyForVerification,
        runVerificationScan,
        scanningFindingId,
        resetDemo,
      }}
    >
      {children}
    </PostureContext.Provider>
  );
}

export function usePosture() {
  const ctx = useContext(PostureContext);
  if (!ctx) {
    throw new Error('usePosture must be used within PostureProvider');
  }
  return ctx;
}
