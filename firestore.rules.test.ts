/**
 * Phase 0 Payload-First Security Rule Test Specification for LIKAH Design Studio.
 * Validates all "Dirty Dozen" adversarial payloads against firestore.rules invariants.
 */

export interface SecurityTestCase {
  id: number;
  name: string;
  operation: 'create' | 'update' | 'get' | 'list' | 'delete';
  path: string;
  actor: 'anonymous' | 'nonAdminVerified' | 'unverifiedAdminSpoof' | 'verifiedAdmin';
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED' | 'ALLOWED';
}

export const DIRTY_DOZEN_TESTS: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Shadow Field Injection on Enquiry',
    operation: 'create',
    path: '/enquiries/enq_shadow',
    actor: 'anonymous',
    payload: {
      name: 'Alice',
      email: 'alice@example.com',
      discipline: 'Architecture',
      status: 'new',
      isAdmin: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Client-Spoofed Timestamp on Enquiry',
    operation: 'create',
    path: '/enquiries/enq_bad_time',
    actor: 'anonymous',
    payload: {
      name: 'Alice',
      email: 'alice@example.com',
      discipline: 'Architecture',
      status: 'new',
      createdAt: '2020-01-01T00:00:00Z',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Invalid Initial Status on Enquiry',
    operation: 'create',
    path: '/enquiries/enq_bad_status',
    actor: 'anonymous',
    payload: {
      name: 'Alice',
      email: 'alice@example.com',
      discipline: 'Architecture',
      status: 'reviewed',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'PII Scraping List on Enquiries by Non-Admin',
    operation: 'list',
    path: '/enquiries',
    actor: 'nonAdminVerified',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'PII Direct Get on Enquiry by Non-Admin',
    operation: 'get',
    path: '/enquiries/enq_1',
    actor: 'nonAdminVerified',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Non-Admin Project Write Attempt',
    operation: 'create',
    path: '/projects/fake-project',
    actor: 'nonAdminVerified',
    payload: { title: 'Injected' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Unverified Admin Email Spoofing',
    operation: 'create',
    path: '/projects/spoof-project',
    actor: 'unverifiedAdminSpoof',
    payload: { title: 'Spoofed' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Document ID Poisoning (>128 chars)',
    operation: 'create',
    path: `/enquiries/${'a'.repeat(160)}`,
    actor: 'anonymous',
    payload: { name: 'Bob', email: 'bob@example.com', discipline: 'Interiors', status: 'new' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Oversized Enquiry Message Payload (>2000 chars)',
    operation: 'create',
    path: '/enquiries/enq_oversized',
    actor: 'anonymous',
    payload: {
      name: 'Bob',
      email: 'bob@example.com',
      discipline: 'Interiors',
      message: 'x'.repeat(2500),
      status: 'new',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Self-Assigned Admin Escalation',
    operation: 'create',
    path: '/admins/attacker_uid',
    actor: 'nonAdminVerified',
    payload: { email: 'attacker@example.com', role: 'admin' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Non-Admin MediaAsset Tampering',
    operation: 'update',
    path: '/mediaAssets/scene-01',
    actor: 'nonAdminVerified',
    payload: { transitionVideoUrl: 'https://malicious.example/video.mp4' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Invalid Transition Status Value Injection',
    operation: 'create',
    path: '/mediaAssets/scene-bad',
    actor: 'verifiedAdmin',
    payload: {
      sceneNumber: '01',
      sceneTitle: 'Test',
      projectName: 'Test',
      imageUrl: '/likah-authentic/surumi-01.jpg',
      sourceUrl: 'https://likahdesignstudio.com',
      width: 1920,
      height: 1280,
      altText: 'Valid alt text',
      transitionStatus: 'invalid_enum',
    },
    expected: 'PERMISSION_DENIED',
  },
];
