import { ActivityEvent, Finding, OverviewFilters, TeamName } from '../types';

export const TEAMS: TeamName[] = [
  'Cloud Infrastructure',
  'Platform Security',
  'IAM & Identity',
  'Workload Engineering',
];

export const ASSIGNEES: { name: string; defaultTeam: TeamName; role: string }[] = [
  { name: 'Alex Morgan', defaultTeam: 'Cloud Infrastructure', role: 'Staff Cloud Engineer' },
  { name: 'Priya Nair', defaultTeam: 'Platform Security', role: 'Principal Security Architect' },
  { name: 'Marcus Chen', defaultTeam: 'IAM & Identity', role: 'IAM Security Lead' },
  { name: 'Elena Rostova', defaultTeam: 'Workload Engineering', role: 'Senior Platform Engineer' },
  { name: 'Jordan Patel', defaultTeam: 'Cloud Infrastructure', role: 'Site Reliability Engineer' },
];

export const DEFAULT_FILTERS: OverviewFilters = {
  provider: 'All',
  environment: 'All',
  severity: 'All',
  status: 'All',
  search: '',
};

export const SEED_FINDINGS: Finding[] = [
  {
    id: 'FND-101',
    title: 'Public object-storage exposure',
    provider: 'AWS',
    environment: 'Production',
    severity: 'Critical',
    service: 'Amazon S3',
    resourceId: 's3://prod-telemetry-archive',
    region: 'us-east-1',
    accountLabel: 'Synthetic Prod Account (1111-2222-3333)',
    policyBasis: 'AWS S3 Public Access Posture Check',
    detectedAt: '2026-12-10T08:15:00Z',
    riskContext:
      'The production S3 bucket prod-telemetry-archive permits unauthenticated public read access via a wildcard bucket policy statement (Principal: "*") while bucket-level Block Public Access overrides remain disabled. Any external internet client can enumerate object keys and retrieve archived operational telemetry.',
    exposurePath:
      'Public Internet (0.0.0.0/0) -> Bucket Policy Allow s3:GetObject -> s3://prod-telemetry-archive',
    remediationSteps: [
      'Enable all four S3 Block Public Access settings on s3://prod-telemetry-archive and verify account-level safeguards.',
      'Remove the wildcard Principal: "*" statement from the bucket policy and scope s3:GetObject strictly to the analytics VPC endpoint and designated IAM reader role.',
      'Confirm object ACLs are disabled via BucketOwnerEnforced ownership controls.',
    ],
    verificationCheckName: 'Simulated S3 Public Access & Bucket Policy Check',
    failedVerificationReason:
      'Simulated scan detected that bucket-level BlockPublicPolicy remains false and a wildcard Principal statement is still active on s3://prod-telemetry-archive.',
    passedVerificationReason:
      'Simulated scan verified Block Public Access is enforced across all 4 flags and no public bucket policy or ACL grants remain on s3://prod-telemetry-archive.',
    status: 'Open',
    ownerTeam: null,
    assignee: null,
    ticket: null,
    lastVerification: null,
  },
  {
    id: 'FND-102',
    title: 'Unrestricted SSH ingress on compute firewall',
    provider: 'GCP',
    environment: 'Production',
    severity: 'High',
    service: 'Compute Engine VPC Firewall',
    resourceId: 'projects/demo-prod-vpc/global/firewalls/allow-ssh-external',
    region: 'us-central1 (Global VPC)',
    accountLabel: 'Synthetic GCP Project (demo-prod-vpc)',
    policyBasis: 'GCP VPC Public Ingress Posture Check',
    detectedAt: '2026-12-10T07:40:00Z',
    riskContext:
      'VPC firewall rule allow-ssh-external exposes TCP port 22 (SSH) directly to public internet source range 0.0.0.0/0 for Compute Engine instances carrying the web-bastion network tag. Direct public SSH ingress bypasses Identity-Aware Proxy (IAP) authentication and increases brute-force and credential-stuffing surface.',
    exposurePath:
      'Public Internet (0.0.0.0/0) -> TCP/22 Ingress -> VPC Firewall allow-ssh-external -> Tagged Compute VMs (web-bastion)',
    remediationSteps: [
      'Restrict sourceRanges on allow-ssh-external from 0.0.0.0/0 to GCP Identity-Aware Proxy tunnel range (35.235.240.0/20) or approved administrative egress CIDRs.',
      'Require OS Login and IAP TCP forwarding for administrative shell sessions.',
      'Remove external ephemeral IPs from non-edge Compute Engine instances.',
    ],
    verificationCheckName: 'Simulated GCP VPC Firewall Ingress Check',
    failedVerificationReason:
      'Simulated scan still observed 0.0.0.0/0 in sourceRanges for TCP/22 on allow-ssh-external.',
    passedVerificationReason:
      'Simulated scan confirmed 0.0.0.0/0 was removed and TCP/22 ingress is restricted to IAP tunnel range 35.235.240.0/20.',
    status: 'Open',
    ownerTeam: null,
    assignee: null,
    ticket: null,
    lastVerification: null,
  },
  {
    id: 'FND-103',
    title: 'Key Vault cryptographic keys not backed by Dedicated HSM',
    provider: 'Azure',
    environment: 'Production',
    severity: 'Medium',
    service: 'Azure Key Vault',
    resourceId: 'vault-prod-signing-eastus',
    region: 'eastus',
    accountLabel: 'Synthetic Azure Subscription (sub-demo-prod-01)',
    policyBasis: 'Organization-Specific Internal Policy Requirement',
    isOrgSpecificPolicy: true,
    detectedAt: '2026-12-09T18:20:00Z',
    riskContext:
      'Signing keys inside vault-prod-signing-eastus are provisioned as software-protected RSA keys in a Standard-tier Key Vault. This finding reflects an organization-specific internal security policy requirement that mandates Dedicated HSM-backed keys (RSA-HSM / EC-HSM) for Tier-1 production signing workloads, rather than a universal cloud provider default or external compliance framework.',
    exposurePath:
      'Standard Key Vault -> Software-Protected RSA Key -> Non-compliant with internal org hardware key-isolation policy',
    remediationSteps: [
      'Provision a Premium-tier Azure Key Vault or Azure Managed HSM pool aligned with the internal cryptographic policy.',
      'Generate new HSM-backed signing keys (RSA-HSM) and update signing pipeline key references.',
      'Retire and schedule deletion of legacy software-backed key versions after cutover.',
    ],
    verificationCheckName: 'Simulated Azure Key Vault HSM Backing Check',
    failedVerificationReason:
      'Simulated scan found active signing keys still using software-backed RSA kty instead of RSA-HSM.',
    passedVerificationReason:
      'Simulated scan verified active production signing keys use RSA-HSM protection within a Premium HSM-backed vault.',
    status: 'Open',
    ownerTeam: null,
    assignee: null,
    ticket: null,
    lastVerification: null,
  },
  {
    id: 'FND-104',
    title: 'Overly permissive IAM role trust policy',
    provider: 'AWS',
    environment: 'Staging',
    severity: 'High',
    service: 'AWS IAM',
    resourceId: 'arn:aws:iam::111122223333:role/ci-deploy-runner',
    region: 'global',
    accountLabel: 'Synthetic Staging Account (1111-2222-4444)',
    policyBasis: 'IAM Cross-Account Trust Policy Check',
    detectedAt: '2026-12-09T14:10:00Z',
    riskContext:
      'The IAM role ci-deploy-runner allows sts:AssumeRole from a shared automation principal without enforcing an sts:ExternalId condition or explicit repository claim constraint, widening lateral movement risk across staging deployments.',
    exposurePath:
      'Shared Automation Principal -> sts:AssumeRole (Missing ExternalId / Sub Claim) -> Staging Deploy Role',
    remediationSteps: [
      'Add strict sts:ExternalId or OIDC sub claim conditions to the role trust policy.',
      'Scope attached deployment permissions down to specific staging resource prefixes.',
    ],
    verificationCheckName: 'Simulated IAM Trust Policy Condition Check',
    failedVerificationReason:
      'Simulated scan found trust relationship still lacks an explicit sts:ExternalId or OIDC subject condition.',
    passedVerificationReason:
      'Simulated scan confirmed strict OIDC subject and sts:ExternalId conditions are enforced on ci-deploy-runner.',
    status: 'In Progress',
    ownerTeam: 'IAM & Identity',
    assignee: 'Marcus Chen',
    ticket: {
      id: 'SEC-1038',
      title: 'Restrict sts:AssumeRole trust policy on staging ci-deploy-runner',
      priority: 'High',
      createdAt: '2026-12-09T15:05:00Z',
      system: 'Simulated Issue Tracker',
    },
    lastVerification: null,
  },
  {
    id: 'FND-105',
    title: 'Managed SQL endpoint permits public network access',
    provider: 'Azure',
    environment: 'Production',
    severity: 'High',
    service: 'Azure SQL Database',
    resourceId: 'sql-prod-reporting-eastus',
    region: 'eastus',
    accountLabel: 'Synthetic Azure Subscription (sub-demo-prod-01)',
    policyBasis: 'Azure SQL Public Endpoint Posture Check',
    detectedAt: '2026-12-09T11:30:00Z',
    riskContext:
      'The production reporting SQL server has publicNetworkAccess enabled alongside a permissive server-level IP firewall rule, exposing the database gateway outside the internal Private Link VNet boundary.',
    exposurePath:
      'Public Endpoint -> Permissive SQL Firewall Rule -> sql-prod-reporting-eastus',
    remediationSteps: [
      'Confirm all reporting services route over the Azure Private Endpoint in the production VNet.',
      'Remove broad IP firewall rules and set publicNetworkAccess to Disabled.',
    ],
    verificationCheckName: 'Simulated Azure SQL Public Access Check',
    failedVerificationReason:
      'Simulated scan detected publicNetworkAccess is still set to Enabled on sql-prod-reporting-eastus.',
    passedVerificationReason:
      'Simulated scan verified publicNetworkAccess is Disabled and connections route solely via Private Endpoint.',
    status: 'Open',
    ownerTeam: null,
    assignee: null,
    ticket: null,
    lastVerification: null,
  },
  {
    id: 'FND-106',
    title: 'Kubernetes control plane authorized networks disabled',
    provider: 'GCP',
    environment: 'Staging',
    severity: 'High',
    service: 'Google Kubernetes Engine',
    resourceId: 'projects/demo-staging-k8s/locations/us-west1/clusters/app-cluster-01',
    region: 'us-west1',
    accountLabel: 'Synthetic GCP Project (demo-staging-k8s)',
    policyBasis: 'GKE Control Plane Endpoint Posture Check',
    detectedAt: '2026-12-08T16:45:00Z',
    riskContext:
      'Master authorized networks are disabled on the public GKE control plane endpoint for app-cluster-01, permitting TLS handshakes to the Kubernetes API server from arbitrary external networks.',
    exposurePath:
      'Public Internet -> GKE API Server Endpoint (443) -> Unfiltered by Master Authorized Networks',
    remediationSteps: [
      'Enable masterAuthorizedNetworksConfig and allowlist only corporate VPN and CI runner egress CIDRs.',
      'Evaluate migrating staging cluster control plane to private endpoint access.',
    ],
    verificationCheckName: 'Simulated GKE Master Authorized Networks Check',
    failedVerificationReason:
      'Simulated scan found masterAuthorizedNetworksConfig.enabled is still false.',
    passedVerificationReason:
      'Simulated scan confirmed masterAuthorizedNetworksConfig is enabled with scoped CIDR blocks.',
    status: 'Open',
    ownerTeam: 'Workload Engineering',
    assignee: 'Elena Rostova',
    ticket: null,
    lastVerification: null,
  },
  {
    id: 'FND-107',
    title: 'Storage account permits unencrypted HTTP transport',
    provider: 'Azure',
    environment: 'Staging',
    severity: 'Medium',
    service: 'Azure Storage',
    resourceId: 'ststagingartifacts02',
    region: 'westeurope',
    accountLabel: 'Synthetic Azure Subscription (sub-demo-stg-02)',
    policyBasis: 'Azure Storage Secure Transfer Check',
    detectedAt: '2026-12-08T10:00:00Z',
    riskContext:
      'The staging storage account ststagingartifacts02 has supportsHttpsTrafficOnly set to false, allowing client connections over cleartext HTTP.',
    exposurePath:
      'HTTP Client (Port 80) -> Unencrypted Blob Request -> ststagingartifacts02',
    remediationSteps: [
      'Enable Secure transfer required (supportsHttpsTrafficOnly = true) on ststagingartifacts02.',
      'Set minimum TLS version to TLS 1.2.',
    ],
    verificationCheckName: 'Simulated Azure Storage HTTPS Enforcement Check',
    failedVerificationReason:
      'Simulated scan observed supportsHttpsTrafficOnly remains false.',
    passedVerificationReason:
      'Simulated scan verified supportsHttpsTrafficOnly is true and minimumTlsVersion is TLS1_2.',
    status: 'Open',
    ownerTeam: null,
    assignee: null,
    ticket: null,
    lastVerification: null,
  },
  {
    id: 'FND-108',
    title: 'Unencrypted EBS volume snapshot in development',
    provider: 'AWS',
    environment: 'Development',
    severity: 'Low',
    service: 'Amazon EC2',
    resourceId: 'snap-0demo84f291c4e12b',
    region: 'us-west-2',
    accountLabel: 'Synthetic Dev Account (1111-2222-5555)',
    policyBasis: 'AWS EBS Snapshot Encryption Check',
    detectedAt: '2026-12-07T13:15:00Z',
    riskContext:
      'A development snapshot was generated prior to enabling account-level EBS encryption by default. Contains synthetic fixture volumes only, remediated via encrypted copy.',
    exposurePath:
      'Unencrypted Source EBS Volume -> Unencrypted Snapshot Artifact',
    remediationSteps: [
      'Enable EBS encryption by default in us-west-2.',
      'Copy snapshot with KMS encryption enabled and delete the unencrypted original.',
    ],
    verificationCheckName: 'Simulated EBS Snapshot KMS Encryption Check',
    failedVerificationReason:
      'Simulated scan still finds unencrypted snapshot snap-0demo84f291c4e12b in development.',
    passedVerificationReason:
      'Simulated scan confirmed unencrypted snapshot was replaced by KMS-encrypted snapshot.',
    status: 'Resolved',
    ownerTeam: 'Platform Security',
    assignee: 'Priya Nair',
    ticket: {
      id: 'SEC-1019',
      title: 'Replace unencrypted dev EBS snapshot with KMS-encrypted copy',
      priority: 'Low',
      createdAt: '2026-12-07T14:00:00Z',
      system: 'Simulated Issue Tracker',
    },
    lastVerification: {
      outcome: 'Passed',
      scannedAt: '2026-12-08T09:12:00Z',
      summary: 'Verification passed — finding resolved',
      checkDetail:
        'Simulated scan confirmed unencrypted snapshot was replaced by KMS-encrypted snapshot.',
    },
  },
];

export const SEED_ACTIVITY: ActivityEvent[] = [
  {
    id: 'EVT-1001',
    findingId: 'FND-104',
    findingTitle: 'Overly permissive IAM role trust policy',
    type: 'assignment',
    message: 'Assigned to IAM & Identity · Marcus Chen',
    actor: 'Security Operations',
    timestamp: '2026-12-09T15:02:00Z',
  },
  {
    id: 'EVT-1002',
    findingId: 'FND-104',
    findingTitle: 'Overly permissive IAM role trust policy',
    type: 'ticket_created',
    message: 'Created simulated ticket SEC-1038',
    actor: 'Marcus Chen',
    timestamp: '2026-12-09T15:05:00Z',
  },
  {
    id: 'EVT-1003',
    findingId: 'FND-108',
    findingTitle: 'Unencrypted EBS volume snapshot in development',
    type: 'verification_passed',
    message: 'Simulated verification scan passed — marked Resolved',
    actor: 'Priya Nair',
    timestamp: '2026-12-08T09:12:00Z',
  },
];
