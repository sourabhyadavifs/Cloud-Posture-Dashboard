export type CloudProvider = 'AWS' | 'Azure' | 'GCP';

export type EnvironmentType = 'Production' | 'Staging' | 'Development';

export type SeverityLevel = 'Critical' | 'High' | 'Medium' | 'Low';

export type RemediationStatus =
  | 'Open'
  | 'In Progress'
  | 'Ready for Verification'
  | 'Verification Failed'
  | 'Resolved';

export type TeamName =
  | 'Cloud Infrastructure'
  | 'Platform Security'
  | 'IAM & Identity'
  | 'Workload Engineering';

export interface SimulatedTicket {
  id: string;
  title: string;
  priority: SeverityLevel;
  createdAt: string;
  system: 'Simulated Issue Tracker';
}

export interface VerificationResult {
  outcome: 'Passed' | 'Failed';
  scannedAt: string;
  summary: string;
  checkDetail: string;
}

export interface ActivityEvent {
  id: string;
  findingId: string;
  findingTitle: string;
  type:
    | 'assignment'
    | 'ticket_created'
    | 'status_changed'
    | 'verification_passed'
    | 'verification_failed';
  message: string;
  actor: string;
  timestamp: string;
}

export interface Finding {
  id: string;
  title: string;
  provider: CloudProvider;
  environment: EnvironmentType;
  severity: SeverityLevel;
  service: string;
  resourceId: string;
  region: string;
  accountLabel: string;
  policyBasis: string;
  isOrgSpecificPolicy?: boolean;
  detectedAt: string;
  riskContext: string;
  exposurePath: string;
  remediationSteps: string[];
  verificationCheckName: string;
  failedVerificationReason: string;
  passedVerificationReason: string;
  status: RemediationStatus;
  ownerTeam: TeamName | null;
  assignee: string | null;
  ticket: SimulatedTicket | null;
  lastVerification: VerificationResult | null;
}

export interface OverviewFilters {
  provider: CloudProvider | 'All';
  environment: EnvironmentType | 'All';
  severity: SeverityLevel | 'All';
  status: RemediationStatus | 'All';
  search: string;
}
