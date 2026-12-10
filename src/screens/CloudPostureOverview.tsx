import { ArrowRight, RotateCcw, Search } from 'lucide-react';
import { usePosture } from '../context/PostureContext';
import { ProviderMark, SeverityBadge, StatusBadge } from '../components/SharedUI';
import {
  CloudProvider,
  EnvironmentType,
  SeverityLevel,
} from '../types';

const PROVIDERS: (CloudProvider | 'All')[] = ['All', 'AWS', 'Azure', 'GCP'];
const ENVIRONMENTS: (EnvironmentType | 'All')[] = [
  'All',
  'Production',
  'Staging',
  'Development',
];
const SEVERITIES: (SeverityLevel | 'All')[] = [
  'All',
  'Critical',
  'High',
  'Medium',
  'Low',
];

export function CloudPostureOverview() {
  const { findings, filters, setFilters, resetFilters, navigate } = usePosture();

  const totalCount = findings.length;
  const unresolvedFindings = findings.filter((f) => f.status !== 'Resolved');
  const unresolvedCount = unresolvedFindings.length;
  const criticalUnresolved = unresolvedFindings.filter(
    (f) => f.severity === 'Critical'
  ).length;
  const pendingVerificationCount = findings.filter(
    (f) =>
      f.status === 'Ready for Verification' || f.status === 'Verification Failed'
  ).length;
  const resolvedCount = findings.filter((f) => f.status === 'Resolved').length;

  const filteredFindings = findings.filter((finding) => {
    if (filters.provider !== 'All' && finding.provider !== filters.provider) {
      return false;
    }
    if (
      filters.environment !== 'All' &&
      finding.environment !== filters.environment
    ) {
      return false;
    }
    if (filters.severity !== 'All' && finding.severity !== filters.severity) {
      return false;
    }
    if (filters.search.trim()) {
      const q = filters.search.trim().toLowerCase();
      const matches =
        finding.title.toLowerCase().includes(q) ||
        finding.id.toLowerCase().includes(q) ||
        finding.resourceId.toLowerCase().includes(q) ||
        finding.service.toLowerCase().includes(q);
      if (!matches) return false;
    }
    return true;
  });

  const hasActiveFilters =
    filters.provider !== 'All' ||
    filters.environment !== 'All' ||
    filters.severity !== 'All' ||
    filters.search.trim() !== '';

  const providerSummary: {
    provider: CloudProvider;
    scope: string;
    open: number;
    resolved: number;
  }[] = (['AWS', 'Azure', 'GCP'] as CloudProvider[]).map((provider) => {
    const items = findings.filter((f) => f.provider === provider);
    return {
      provider,
      scope:
        provider === 'AWS'
          ? 'S3, IAM, EC2'
          : provider === 'Azure'
          ? 'Key Vault, SQL, Storage'
          : 'Compute VPC, GKE',
      open: items.filter((f) => f.status !== 'Resolved').length,
      resolved: items.filter((f) => f.status === 'Resolved').length,
    };
  });

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900">
            Cloud Posture Overview
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Illustrative multi-cloud misconfiguration summary across synthetic AWS,
            Azure, and GCP environments.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('remediation')}
          className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap self-start sm:self-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <span>View Remediation Queue</span>
          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </button>
      </div>

      {/* 4-Column Illustrative KPI Strip */}
      <section aria-label="Posture summary metrics">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium text-slate-500">
              Active Unresolved Findings
            </p>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-display text-3xl font-semibold tabular-nums text-slate-900">
                {unresolvedCount}
              </span>
              <span className="text-xs tabular-nums text-slate-500">
                of {totalCount} illustrative findings
              </span>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium text-slate-500">
              Unresolved Critical Severity
            </p>
            <div className="mt-2 flex items-baseline gap-2">
              <span
                className={`font-display text-3xl font-semibold tabular-nums ${
                  criticalUnresolved > 0 ? 'text-red-700' : 'text-emerald-700'
                }`}
              >
                {criticalUnresolved}
              </span>
              <span className="text-xs text-slate-500">
                {criticalUnresolved > 0
                  ? 'Immediate triage priority'
                  : 'No open critical exposure'}
              </span>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium text-slate-500">
              Awaiting Verification
            </p>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-display text-3xl font-semibold tabular-nums text-slate-900">
                {pendingVerificationCount}
              </span>
              <span className="text-xs text-slate-500">
                Ready or failed scan
              </span>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium text-slate-500">
              Resolved Findings
            </p>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-display text-3xl font-semibold tabular-nums text-emerald-700">
                {resolvedCount}
              </span>
              <span className="text-xs text-slate-500">
                Verified by simulated scan
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Multi-Cloud Coverage Strip */}
      <section aria-label="Cloud provider posture breakdown">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {providerSummary.map((item) => {
            const isSelected = filters.provider === item.provider;
            return (
              <button
                key={item.provider}
                type="button"
                onClick={() =>
                  setFilters((prev) => ({
                    ...prev,
                    provider: isSelected ? 'All' : item.provider,
                  }))
                }
                aria-pressed={isSelected}
                className={`flex items-center justify-between rounded-lg border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  isSelected
                    ? 'border-blue-600 bg-blue-50/40'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2.5">
                    <ProviderMark provider={item.provider} />
                    <span className="text-xs text-slate-500">{item.scope}</span>
                  </div>
                  <p className="mt-2 text-xs text-slate-600">
                    {isSelected
                      ? 'Filtered to provider (click to clear)'
                      : 'Click to filter findings'}
                  </p>
                </div>
                <div className="text-right tabular-nums">
                  <div className="text-lg font-semibold text-slate-900">
                    {item.open} open
                  </div>
                  <div className="text-xs text-slate-500">
                    {item.resolved} resolved
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Filter Controls & Findings Table */}
      <section
        aria-label="Cloud security findings"
        className="rounded-lg border border-slate-200 bg-white"
      >
        <div className="border-b border-slate-200 p-5 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Security Findings
              </h2>
              <p className="text-xs text-slate-500 tabular-nums">
                Showing {filteredFindings.length} of {totalCount} illustrative
                findings
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <label htmlFor="overview-search" className="sr-only">
                  Search findings by ID, title, service, or resource
                </label>
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                  aria-hidden="true"
                />
                <input
                  id="overview-search"
                  type="search"
                  value={filters.search}
                  onChange={(e) =>
                    setFilters((prev) => ({ ...prev, search: e.target.value }))
                  }
                  placeholder="Search ID, title, resource..."
                  className="w-64 max-w-full rounded-md border border-slate-300 bg-white py-1.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                />
              </div>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Clear Filters</span>
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-1">
            {/* Cloud Provider Filter */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-700">Cloud:</span>
              <div
                role="group"
                aria-label="Filter by cloud provider"
                className="inline-flex rounded-md border border-slate-200 bg-slate-100 p-0.5"
              >
                {PROVIDERS.map((provider) => {
                  const active = filters.provider === provider;
                  return (
                    <button
                      key={provider}
                      type="button"
                      onClick={() =>
                        setFilters((prev) => ({ ...prev, provider }))
                      }
                      aria-pressed={active}
                      className={`rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                        active
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-700 hover:text-slate-900'
                      }`}
                    >
                      {provider}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Environment Filter */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-700">
                Environment:
              </span>
              <div
                role="group"
                aria-label="Filter by environment"
                className="inline-flex rounded-md border border-slate-200 bg-slate-100 p-0.5"
              >
                {ENVIRONMENTS.map((environment) => {
                  const active = filters.environment === environment;
                  return (
                    <button
                      key={environment}
                      type="button"
                      onClick={() =>
                        setFilters((prev) => ({ ...prev, environment }))
                      }
                      aria-pressed={active}
                      className={`rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                        active
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-700 hover:text-slate-900'
                      }`}
                    >
                      {environment}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Severity Filter */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-700">
                Severity:
              </span>
              <div
                role="group"
                aria-label="Filter by severity"
                className="inline-flex rounded-md border border-slate-200 bg-slate-100 p-0.5"
              >
                {SEVERITIES.map((severity) => {
                  const active = filters.severity === severity;
                  return (
                    <button
                      key={severity}
                      type="button"
                      onClick={() =>
                        setFilters((prev) => ({ ...prev, severity }))
                      }
                      aria-pressed={active}
                      className={`rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                        active
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-700 hover:text-slate-900'
                      }`}
                    >
                      {severity}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {filteredFindings.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-slate-900">
              No findings match the active filter criteria.
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Adjust cloud, environment, severity, or search filters to view
              illustrative posture findings.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 inline-flex items-center gap-1.5 rounded-md bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-700">
                  <th scope="col" className="px-5 py-3 whitespace-nowrap">
                    Finding
                  </th>
                  <th scope="col" className="px-4 py-3 whitespace-nowrap">
                    Cloud
                  </th>
                  <th scope="col" className="px-4 py-3 whitespace-nowrap">
                    Environment
                  </th>
                  <th scope="col" className="px-4 py-3 whitespace-nowrap">
                    Severity
                  </th>
                  <th scope="col" className="px-4 py-3 whitespace-nowrap">
                    Resource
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
                  <th scope="col" className="px-5 py-3 text-right whitespace-nowrap">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredFindings.map((finding) => (
                  <tr
                    key={finding.id}
                    className="transition-colors hover:bg-slate-50/80"
                  >
                    <td className="px-5 py-3.5 align-top">
                      <button
                        type="button"
                        onClick={() => navigate('investigation', finding.id)}
                        className="text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
                      >
                        <div className="font-mono text-xs text-slate-600">
                          {finding.id}
                        </div>
                        <div className="mt-0.5 font-medium text-slate-900 group-hover:text-blue-700 group-hover:underline">
                          {finding.title}
                        </div>
                      </button>
                    </td>
                    <td className="px-4 py-3.5 align-top">
                      <ProviderMark provider={finding.provider} />
                    </td>
                    <td className="px-4 py-3.5 align-top text-slate-700 whitespace-nowrap">
                      {finding.environment}
                    </td>
                    <td className="px-4 py-3.5 align-top">
                      <SeverityBadge severity={finding.severity} />
                    </td>
                    <td className="px-4 py-3.5 align-top">
                      <div className="max-w-xs truncate font-mono text-xs text-slate-700" title={finding.resourceId}>
                        {finding.resourceId}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-600">
                        {finding.service}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 align-top whitespace-nowrap">
                      {finding.assignee ? (
                        <div>
                          <div className="text-sm font-medium text-slate-900">
                            {finding.assignee}
                          </div>
                          <div className="text-xs text-slate-600">
                            {finding.ownerTeam}
                          </div>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-600">Unassigned</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 align-top whitespace-nowrap">
                      {finding.ticket ? (
                        <span className="font-mono text-xs font-medium text-slate-800">
                          {finding.ticket.id}
                        </span>
                      ) : (
                        <span className="text-xs text-slate-600">None</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 align-top">
                      <StatusBadge status={finding.status} />
                    </td>
                    <td className="px-5 py-3.5 align-top text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => navigate('investigation', finding.id)}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                      >
                        <span>Investigate</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
