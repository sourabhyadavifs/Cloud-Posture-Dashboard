import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  ScanSearch,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { usePosture } from '../context/PostureContext';
import {
  Modal,
  ProviderMark,
  SeverityBadge,
  StatusBadge,
} from '../components/SharedUI';
import { Finding, RemediationStatus } from '../types';

const STATUS_TABS: (RemediationStatus | 'All')[] = [
  'All',
  'Open',
  'In Progress',
  'Ready for Verification',
  'Verification Failed',
  'Resolved',
];

function formatTimestamp(iso: string): string {
  try {
    return new Date(iso).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export function RemediationTracking() {
  const {
    findings,
    activityLog,
    navigate,
    markReadyForVerification,
    runVerificationScan,
    scanningFindingId,
  } = usePosture();

  const [statusFilter, setStatusFilter] = useState<RemediationStatus | 'All'>(
    'All'
  );
  const [scanModalFinding, setScanModalFinding] = useState<Finding | null>(null);
  const [feedbackBanner, setFeedbackBanner] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const openOrInProgress = findings.filter(
    (f) => f.status === 'Open' || f.status === 'In Progress'
  ).length;
  const readyCount = findings.filter(
    (f) => f.status === 'Ready for Verification'
  ).length;
  const failedCount = findings.filter(
    (f) => f.status === 'Verification Failed'
  ).length;
  const resolvedCount = findings.filter((f) => f.status === 'Resolved').length;

  const visibleFindings = findings.filter((f) =>
    statusFilter === 'All' ? true : f.status === statusFilter
  );

  const handleMarkReady = (finding: Finding) => {
    const res = markReadyForVerification(finding.id);
    setFeedbackBanner(res);
  };

  const handleRunScan = async (outcome: 'Passed' | 'Failed') => {
    if (!scanModalFinding) return;
    const targetId = scanModalFinding.id;
    const res = await runVerificationScan(targetId, outcome);
    setFeedbackBanner({
      ok: res.ok,
      message: `${targetId}: ${res.message}`,
    });
    setScanModalFinding(null);
  };

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900">
            Remediation Tracking
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage remediation ownership, simulated tickets, and simulated
            verification scans before resolving findings.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('overview')}
          className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap self-start sm:self-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <span>Cloud Posture Overview</span>
          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </button>
      </div>

      {/* Workflow Stage KPIs */}
      <section aria-label="Remediation workflow metrics">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium text-slate-500">
              Open & In Progress
            </p>
            <div className="mt-2 font-display text-3xl font-semibold tabular-nums text-slate-900">
              {openOrInProgress}
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Awaiting remediation completion
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium text-slate-500">
              Ready for Verification
            </p>
            <div className="mt-2 font-display text-3xl font-semibold tabular-nums text-indigo-700">
              {readyCount}
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Queued for simulated posture check
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium text-slate-500">
              Verification Failed
            </p>
            <div
              className={`mt-2 font-display text-3xl font-semibold tabular-nums ${
                failedCount > 0 ? 'text-red-700' : 'text-slate-900'
              }`}
            >
              {failedCount}
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Remains unresolved until re-verified
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium text-slate-500">Resolved</p>
            <div className="mt-2 font-display text-3xl font-semibold tabular-nums text-emerald-700">
              {resolvedCount}
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Confirmed compliant by simulated scan
            </p>
          </div>
        </div>
      </section>

      {/* Live Action Feedback Banner */}
      {feedbackBanner && (
        <div
          role="status"
          aria-live="polite"
          className={`flex items-center justify-between gap-4 rounded-lg border px-4 py-3 text-sm ${
            feedbackBanner.ok
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : 'border-red-200 bg-red-50 text-red-900'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {feedbackBanner.ok ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span className="font-medium">{feedbackBanner.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedbackBanner(null)}
            className="text-xs font-medium underline hover:no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Remediation Queue Table */}
      <section
        aria-label="Remediation queue"
        className="rounded-lg border border-slate-200 bg-white"
      >
        <div className="border-b border-slate-200 p-5 space-y-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Remediation Queue
              </h2>
              <p className="text-xs text-slate-500">
                Verification scans are simulated locally. Only passing scans
                transition a finding to Resolved.
              </p>
            </div>
            <span className="text-xs text-slate-500 tabular-nums">
              {visibleFindings.length} of {findings.length} shown
            </span>
          </div>

          <div
            role="group"
            aria-label="Filter remediation queue by status"
            className="flex flex-wrap gap-1.5"
          >
            {STATUS_TABS.map((status) => {
              const active = statusFilter === status;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  aria-pressed={active}
                  className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                    active
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {status}
                </button>
              );
            })}
          </div>
        </div>

        {visibleFindings.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-slate-900">
              No findings in "{statusFilter}" status.
            </p>
            <button
              type="button"
              onClick={() => setStatusFilter('All')}
              className="mt-3 rounded-md bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              Show All Findings
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                  <th scope="col" className="px-5 py-3 whitespace-nowrap">
                    Finding
                  </th>
                  <th scope="col" className="px-4 py-3 whitespace-nowrap">
                    Cloud / Env
                  </th>
                  <th scope="col" className="px-4 py-3 whitespace-nowrap">
                    Severity
                  </th>
                  <th scope="col" className="px-4 py-3 whitespace-nowrap">
                    Owner
                  </th>
                  <th scope="col" className="px-4 py-3 whitespace-nowrap">
                    Ticket
                  </th>
                  <th scope="col" className="px-4 py-3 whitespace-nowrap">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-3 whitespace-nowrap">
                    Last Verification Check
                  </th>
                  <th scope="col" className="px-5 py-3 text-right whitespace-nowrap">
                    Workflow Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {visibleFindings.map((finding) => {
                  const isScanning = scanningFindingId === finding.id;
                  return (
                    <tr
                      key={finding.id}
                      className="transition-colors hover:bg-slate-50/80"
                    >
                      <td className="px-5 py-4 align-top">
                        <button
                          type="button"
                          onClick={() => navigate('investigation', finding.id)}
                          className="text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
                        >
                          <div className="font-mono text-xs text-slate-500">
                            {finding.id}
                          </div>
                          <div className="mt-0.5 font-medium text-slate-900 group-hover:text-blue-700 group-hover:underline">
                            {finding.title}
                          </div>
                        </button>
                      </td>
                      <td className="px-4 py-4 align-top">
                        <div className="flex flex-col items-start gap-1">
                          <ProviderMark provider={finding.provider} />
                          <span className="text-xs text-slate-600">
                            {finding.environment}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-4 align-top">
                        <SeverityBadge severity={finding.severity} />
                      </td>
                      <td className="px-4 py-4 align-top whitespace-nowrap">
                        {finding.assignee ? (
                          <div>
                            <div className="text-sm font-medium text-slate-900">
                              {finding.assignee}
                            </div>
                            <div className="text-xs text-slate-500">
                              {finding.ownerTeam}
                            </div>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => navigate('investigation', finding.id)}
                            className="text-xs font-medium text-blue-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
                          >
                            Assign owner
                          </button>
                        )}
                      </td>
                      <td className="px-4 py-4 align-top whitespace-nowrap">
                        {finding.ticket ? (
                          <span className="font-mono text-xs font-medium text-slate-900">
                            {finding.ticket.id}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-600">No ticket</span>
                        )}
                      </td>
                      <td className="px-4 py-4 align-top">
                        <StatusBadge status={finding.status} />
                      </td>
                      <td className="px-4 py-4 align-top max-w-xs">
                        {finding.lastVerification ? (
                          <div className="text-xs">
                            <p
                              className={`font-medium ${
                                finding.lastVerification.outcome === 'Passed'
                                  ? 'text-emerald-800'
                                  : 'text-red-800'
                              }`}
                            >
                              {finding.lastVerification.summary}
                            </p>
                            <p className="mt-0.5 text-slate-600">
                              {finding.lastVerification.checkDetail}
                            </p>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-600">
                            Not scanned yet
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4 align-top text-right whitespace-nowrap">
                        {(finding.status === 'Open' ||
                          finding.status === 'In Progress') && (
                          <button
                            type="button"
                            onClick={() => handleMarkReady(finding)}
                            className="inline-flex items-center gap-1.5 rounded-md border border-indigo-300 bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-800 transition-colors hover:bg-indigo-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                          >
                            <ScanSearch
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            <span>Mark Ready for Verification</span>
                          </button>
                        )}

                        {finding.status === 'Ready for Verification' && (
                          <button
                            type="button"
                            disabled={Boolean(scanningFindingId)}
                            onClick={() => setScanModalFinding(finding)}
                            className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                          >
                            {isScanning ? (
                              <>
                                <Loader2
                                  className="h-3.5 w-3.5 animate-spin"
                                  aria-hidden="true"
                                />
                                <span>Scanning...</span>
                              </>
                            ) : (
                              <>
                                <ShieldCheck
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                                <span>Run Verification Scan</span>
                              </>
                            )}
                          </button>
                        )}

                        {finding.status === 'Verification Failed' && (
                          <button
                            type="button"
                            disabled={Boolean(scanningFindingId)}
                            onClick={() => setScanModalFinding(finding)}
                            className="inline-flex items-center gap-1.5 rounded-md border border-red-300 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-800 transition-colors hover:bg-red-100 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                          >
                            {isScanning ? (
                              <>
                                <Loader2
                                  className="h-3.5 w-3.5 animate-spin"
                                  aria-hidden="true"
                                />
                                <span>Scanning...</span>
                              </>
                            ) : (
                              <>
                                <ScanSearch
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                                <span>Retry Verification</span>
                              </>
                            )}
                          </button>
                        )}

                        {finding.status === 'Resolved' && (
                          <button
                            type="button"
                            onClick={() => navigate('investigation', finding.id)}
                            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                          >
                            <span>Inspect</span>
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Recent Activity Log */}
      <section
        aria-label="Recent remediation activity"
        className="rounded-lg border border-slate-200 bg-white p-6"
      >
        <h2 className="text-base font-semibold text-slate-900">
          Recent Activity Log
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Chronological record of owner assignments, simulated tickets, and
          verification scan outcomes.
        </p>

        {activityLog.length === 0 ? (
          <p className="mt-4 text-xs text-slate-500">
            No remediation events recorded yet.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-slate-100">
            {activityLog.slice(0, 10).map((evt) => (
              <li
                key={evt.id}
                className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="text-sm">
                  <button
                    type="button"
                    onClick={() => navigate('investigation', evt.findingId)}
                    className="font-mono text-xs font-medium text-blue-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
                  >
                    {evt.findingId}
                  </button>
                  <span className="mx-2 text-slate-400" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-medium text-slate-900">
                    {evt.findingTitle}
                  </span>
                  <span className="mx-2 text-slate-400" aria-hidden="true">
                    —
                  </span>
                  <span className="text-slate-700">{evt.message}</span>
                </div>
                <div className="text-xs text-slate-500 tabular-nums whitespace-nowrap">
                  {evt.actor} · {formatTimestamp(evt.timestamp)}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Simulated Verification Scan Modal */}
      <Modal
        open={Boolean(scanModalFinding)}
        onClose={() => setScanModalFinding(null)}
        title="Run Simulated Verification Scan"
        description={
          scanModalFinding
            ? `${scanModalFinding.id}: ${scanModalFinding.title} (${scanModalFinding.verificationCheckName})`
            : undefined
        }
      >
        {scanModalFinding && (
          <div className="space-y-4">
            <div className="rounded-md border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-700">
              <p className="font-medium text-slate-900">
                Target Resource:{' '}
                <span className="font-mono">{scanModalFinding.resourceId}</span>
              </p>
              <p className="mt-1">
                Verification scans are simulated in this prototype. Choose an
                outcome below to evaluate how posture state transitions under
                compliant vs. incomplete remediation.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                disabled={Boolean(scanningFindingId)}
                onClick={() => handleRunScan('Passed')}
                className="flex items-center justify-center gap-2 rounded-md bg-emerald-700 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-800 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Simulate Successful Scan</span>
              </button>

              <button
                type="button"
                disabled={Boolean(scanningFindingId)}
                onClick={() => handleRunScan('Failed')}
                className="flex items-center justify-center gap-2 rounded-md border border-red-300 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-800 transition-colors hover:bg-red-100 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2"
              >
                <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Simulate Failed Scan</span>
              </button>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setScanModalFinding(null)}
                className="rounded-md border border-slate-300 bg-white px-4 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
