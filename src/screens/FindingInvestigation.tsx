import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Info,
  ShieldCheck,
  Ticket,
  UserCheck,
} from 'lucide-react';
import { usePosture } from '../context/PostureContext';
import { ASSIGNEES, TEAMS } from '../data/seedFindings';
import { ProviderMark, SeverityBadge, StatusBadge } from '../components/SharedUI';
import { TeamName } from '../types';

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

export function FindingInvestigation() {
  const {
    route,
    findings,
    activityLog,
    getFindingById,
    navigate,
    assignFinding,
    createSimulatedTicket,
  } = usePosture();

  const finding = getFindingById(route.findingId);

  const [selectedTeam, setSelectedTeam] = useState<TeamName | ''>(
    finding.ownerTeam || ''
  );
  const [selectedAssignee, setSelectedAssignee] = useState<string>(
    finding.assignee || ''
  );
  const [assignmentFeedback, setAssignmentFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const [ticketIdInput, setTicketIdInput] = useState('');
  const [ticketTitleInput, setTicketTitleInput] = useState('');
  const [ticketFeedback, setTicketFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  // Sync local form state when switching findings or resetting demo
  useEffect(() => {
    setSelectedTeam(finding.ownerTeam || '');
    setSelectedAssignee(finding.assignee || '');
    setAssignmentFeedback(null);
    setTicketIdInput('');
    setTicketTitleInput('');
    setTicketFeedback(null);
  }, [finding.id, finding.ownerTeam, finding.assignee, finding.ticket?.id]);

  const findingEvents = activityLog.filter((e) => e.findingId === finding.id);

  const handleSaveAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTeam) {
      setAssignmentFeedback({
        ok: false,
        message: 'Select an owning team before saving.',
      });
      return;
    }
    if (!selectedAssignee) {
      setAssignmentFeedback({
        ok: false,
        message: 'Select an assignee before saving.',
      });
      return;
    }
    const res = assignFinding(finding.id, selectedTeam, selectedAssignee);
    setAssignmentFeedback(res);
  };

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    const res = createSimulatedTicket(finding.id, ticketIdInput, ticketTitleInput);
    setTicketFeedback(res);
    if (res.ok) {
      setTicketIdInput('');
      setTicketTitleInput('');
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Action & Finding Switcher Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('overview')}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Overview</span>
          </button>

          <div className="flex items-center gap-2">
            <label
              htmlFor="finding-switcher"
              className="text-xs font-medium text-slate-600 whitespace-nowrap"
            >
              Inspecting:
            </label>
            <select
              id="finding-switcher"
              value={finding.id}
              onChange={(e) => navigate('investigation', e.target.value)}
              className="max-w-xs rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              {findings.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.id} — {f.title} ({f.provider})
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate('remediation')}
          className="inline-flex items-center gap-2 rounded-md bg-slate-900 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-800 whitespace-nowrap self-start sm:self-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <span>Go to Remediation Tracking</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Finding Header Summary */}
      <section
        aria-label="Finding summary"
        className="rounded-lg border border-slate-200 bg-white p-6"
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-xs font-medium text-slate-600">
                {finding.id}
              </span>
              <ProviderMark provider={finding.provider} />
              <SeverityBadge severity={finding.severity} />
              <StatusBadge status={finding.status} />
            </div>
            <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900">
              {finding.title}
            </h1>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
              <span>{finding.service}</span>
              <span aria-hidden="true">·</span>
              <span>{finding.environment}</span>
              <span aria-hidden="true">·</span>
              <span>{finding.region}</span>
              <span aria-hidden="true">·</span>
              <span>{finding.accountLabel}</span>
            </div>
          </div>

          <div className="shrink-0 rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-xs">
            <div className="text-slate-600">Current Assignment & Ticket</div>
            <div className="mt-1 font-medium text-slate-900">
              {finding.assignee
                ? `${finding.assignee} (${finding.ownerTeam})`
                : 'Unassigned'}
            </div>
            <div className="mt-0.5 font-mono text-slate-700">
              {finding.ticket
                ? `Ticket: ${finding.ticket.id} (Simulated)`
                : 'No ticket created'}
            </div>
          </div>
        </div>
      </section>

      {/* Main 2-Column Investigation Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Risk Context & Remediation Guidance */}
        <div className="space-y-6 lg:col-span-7">
          <section
            aria-label="Risk context and resource details"
            className="rounded-lg border border-slate-200 bg-white p-6 space-y-5"
          >
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Risk Context
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">
                {finding.riskContext}
              </p>
            </div>

            {finding.isOrgSpecificPolicy && (
              <div className="rounded-md border border-sky-200 bg-sky-50/70 p-4 text-xs leading-relaxed text-sky-950">
                <div className="flex items-start gap-2.5">
                  <Info
                    className="mt-0.5 h-4 w-4 shrink-0 text-sky-700"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold">
                      Organization-Specific Policy Requirement
                    </p>
                    <p className="mt-1 text-sky-900">
                      This check enforces an internal organizational standard
                      rather than a universal cloud provider default or external
                      regulatory compliance mapping.
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 border-t border-slate-200 pt-4 sm:grid-cols-2">
              <div>
                <div className="text-xs font-medium text-slate-600">
                  Affected Resource
                </div>
                <div className="mt-1 break-all font-mono text-xs text-slate-900">
                  {finding.resourceId}
                </div>
              </div>
              <div>
                <div className="text-xs font-medium text-slate-600">
                  Policy Basis
                </div>
                <div className="mt-1 text-xs font-medium text-slate-900">
                  {finding.policyBasis}
                </div>
              </div>
            </div>

            <div>
              <div className="text-xs font-medium text-slate-600">
                Exposure Path
              </div>
              <div className="mt-1.5 rounded-md border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-xs leading-relaxed text-slate-800">
                {finding.exposurePath}
              </div>
            </div>
          </section>

          <section
            aria-label="Remediation guidance"
            className="rounded-lg border border-slate-200 bg-white p-6 space-y-4"
          >
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Recommended Remediation Steps
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Verification check: {finding.verificationCheckName}
              </p>
            </div>
            <ol className="space-y-3">
              {finding.remediationSteps.map((step, idx) => (
                <li
                  key={step}
                  className="flex items-start gap-3 text-sm leading-relaxed text-slate-700"
                >
                  <span className="mt-0.5 font-mono text-xs font-semibold tabular-nums text-slate-600">
                    0{idx + 1}.
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>

            {finding.lastVerification && (
              <div
                className={`rounded-md border p-4 text-xs ${
                  finding.lastVerification.outcome === 'Passed'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                    : 'border-red-200 bg-red-50 text-red-950'
                }`}
              >
                <div className="flex items-center justify-between gap-2 font-semibold">
                  <span>Latest Simulated Verification Scan</span>
                  <span className="tabular-nums">
                    {formatTimestamp(finding.lastVerification.scannedAt)}
                  </span>
                </div>
                <p className="mt-1 font-medium">
                  {finding.lastVerification.summary}
                </p>
                <p className="mt-1">{finding.lastVerification.checkDetail}</p>
              </div>
            )}
          </section>
        </div>

        {/* Right Column: Ownership, Simulated Ticketing, Activity */}
        <div className="space-y-6 lg:col-span-5">
          {/* Ownership Assignment */}
          <section
            aria-label="Owner assignment"
            className="rounded-lg border border-slate-200 bg-white p-6"
          >
            <div className="flex items-center gap-2">
              <UserCheck className="h-4 w-4 text-slate-600" aria-hidden="true" />
              <h2 className="text-base font-semibold text-slate-900">
                Assign Remediation Owner
              </h2>
            </div>
            <p className="mt-1 text-xs text-slate-600">
              Route this finding to the accountable engineering team and owner.
            </p>

            <form onSubmit={handleSaveAssignment} className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="owner-team-select"
                  className="block text-xs font-medium text-slate-700"
                >
                  Owning Team
                </label>
                <select
                  id="owner-team-select"
                  value={selectedTeam}
                  onChange={(e) => setSelectedTeam(e.target.value as TeamName | '')}
                  className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  <option value="">Select team...</option>
                  {TEAMS.map((team) => (
                    <option key={team} value={team}>
                      {team}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="owner-assignee-select"
                  className="block text-xs font-medium text-slate-700"
                >
                  Assignee
                </label>
                <select
                  id="owner-assignee-select"
                  value={selectedAssignee}
                  onChange={(e) => setSelectedAssignee(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  <option value="">Select assignee...</option>
                  {ASSIGNEES.map((person) => (
                    <option key={person.name} value={person.name}>
                      {person.name} — {person.role}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-between gap-3 pt-1">
                <button
                  type="submit"
                  className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                >
                  Save Assignment
                </button>
                {finding.assignee && (
                  <span className="text-xs text-slate-500">
                    Saved: {finding.assignee}
                  </span>
                )}
              </div>

              {assignmentFeedback && (
                <p
                  role="status"
                  aria-live="polite"
                  className={`text-xs font-medium ${
                    assignmentFeedback.ok ? 'text-emerald-700' : 'text-red-700'
                  }`}
                >
                  {assignmentFeedback.message}
                </p>
              )}
            </form>
          </section>

          {/* Simulated Ticket Creation */}
          <section
            aria-label="Simulated remediation ticket"
            className="rounded-lg border border-slate-200 bg-white p-6"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Ticket className="h-4 w-4 text-slate-600" aria-hidden="true" />
                <h2 className="text-base font-semibold text-slate-900">
                  Remediation Ticket
                </h2>
              </div>
              <span className="text-xs text-slate-500">Simulated</span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Ticket creation is simulated locally for demonstration; no external
              issue tracker is connected.
            </p>

            {finding.ticket ? (
              <div className="mt-4 rounded-md border border-slate-200 bg-slate-50 p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-sm font-semibold text-slate-900">
                    <CheckCircle2
                      className="h-4 w-4 text-emerald-700"
                      aria-hidden="true"
                    />
                    {finding.ticket.id}
                  </span>
                  <span className="text-xs text-slate-500">
                    {finding.ticket.system}
                  </span>
                </div>
                <p className="text-xs text-slate-700">{finding.ticket.title}</p>
                <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-slate-500 tabular-nums">
                  <span>Priority: {finding.ticket.priority}</span>
                  <span aria-hidden="true">·</span>
                  <span>Created {formatTimestamp(finding.ticket.createdAt)}</span>
                </div>
                <p className="pt-1 text-xs text-slate-500">
                  Ticket already linked. Duplicate ticket creation is disabled.
                </p>
              </div>
            ) : (
              <form onSubmit={handleCreateTicket} className="mt-4 space-y-4">
                <div>
                  <label
                    htmlFor="ticket-id-input"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Ticket Key
                  </label>
                  <input
                    id="ticket-id-input"
                    type="text"
                    value={ticketIdInput}
                    onChange={(e) => setTicketIdInput(e.target.value)}
                    placeholder="SEC-1042"
                    className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                  />
                </div>

                <div>
                  <label
                    htmlFor="ticket-title-input"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Ticket Summary (optional)
                  </label>
                  <input
                    id="ticket-title-input"
                    type="text"
                    value={ticketTitleInput}
                    onChange={(e) => setTicketTitleInput(e.target.value)}
                    placeholder={`Remediate ${finding.title}`}
                    className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                >
                  <span>Create Simulated Ticket</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </form>
            )}

            {ticketFeedback && (
              <p
                role="status"
                aria-live="polite"
                className={`mt-3 text-xs font-medium ${
                  ticketFeedback.ok ? 'text-emerald-700' : 'text-red-700'
                }`}
              >
                {ticketFeedback.message}
              </p>
            )}
          </section>

          {/* Finding Activity Timeline */}
          <section
            aria-label="Finding activity log"
            className="rounded-lg border border-slate-200 bg-white p-6"
          >
            <div className="flex items-center gap-2">
              <ShieldCheck
                className="h-4 w-4 text-slate-600"
                aria-hidden="true"
              />
              <h2 className="text-base font-semibold text-slate-900">
                Finding Activity
              </h2>
            </div>

            {findingEvents.length === 0 ? (
              <p className="mt-3 text-xs text-slate-500">
                No assignment, ticketing, or verification events recorded yet for{' '}
                {finding.id}.
              </p>
            ) : (
              <ul className="mt-4 space-y-3 divide-y divide-slate-100">
                {findingEvents.map((evt) => (
                  <li key={evt.id} className="pt-3 first:pt-0">
                    <p className="text-xs font-medium text-slate-900">
                      {evt.message}
                    </p>
                    <div className="mt-1 flex items-center gap-2 text-xs text-slate-500 tabular-nums">
                      <span>{evt.actor}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatTimestamp(evt.timestamp)}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
