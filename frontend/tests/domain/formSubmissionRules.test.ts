import { describe, expect, it } from 'vitest';
import type { ApplicationFormSchema } from '@domain/models/applicationForm';
import {
  evaluateFieldVisibility,
  isValidGithubRepoUrl,
  isValidTeamInviteCode,
  validateFormSubmission,
} from '@domain/rules/formSubmissionRules';

const TEAM_SCHEMA: ApplicationFormSchema = {
  id: 'frm-test-team',
  tenantSlug: 'truncgil-teknoloji',
  hackathonSlug: 'truncgil-ai-2027',
  templateId: 'team',
  version: 1,
  status: 'published',
  allowTeamApplications: true,
  requireGithubRepo: true,
  requireConstitutionConsent: true,
  updatedAtIso: '2027-03-15T10:00:00.000Z',
  fields: [
    {
      id: 'f-email',
      key: 'captain_email',
      type: 'email',
      labelTr: 'E-posta',
      labelEn: 'Email',
      required: true,
    },
    {
      id: 'f-repo',
      key: 'github_repo',
      type: 'github_repo',
      labelTr: 'GitHub Repo',
      labelEn: 'GitHub Repo',
      required: true,
    },
    {
      id: 'f-url',
      key: 'demo_url',
      type: 'url',
      labelTr: 'Demo URL',
      labelEn: 'Demo URL',
      required: false,
    },
    {
      id: 'f-size',
      key: 'experience_years',
      type: 'number',
      labelTr: 'Yıl',
      labelEn: 'Years',
      required: false,
      minNumber: 0,
      maxNumber: 20,
    },
    {
      id: 'f-need-hw',
      key: 'needs_hardware',
      type: 'select',
      labelTr: 'Donanım',
      labelEn: 'Hardware',
      required: true,
      options: [
        { value: 'no', labelTr: 'Hayır', labelEn: 'No' },
        { value: 'yes', labelTr: 'Evet', labelEn: 'Yes' },
      ],
    },
    {
      id: 'f-hw-list',
      key: 'hardware_list',
      type: 'text',
      labelTr: 'Liste',
      labelEn: 'List',
      required: true,
      visibilityRule: {
        dependsOnKey: 'needs_hardware',
        operator: 'equals',
        expectedValue: 'yes',
      },
    },
    {
      id: 'f-tags',
      key: 'tags',
      type: 'multiselect',
      labelTr: 'Etiketler',
      labelEn: 'Tags',
      required: false,
      options: [
        { value: 'ai', labelTr: 'AI', labelEn: 'AI' },
        { value: 'web', labelTr: 'Web', labelEn: 'Web' },
      ],
    },
    {
      id: 'f-secret-note',
      key: 'ai_note',
      type: 'text',
      labelTr: 'AI Not',
      labelEn: 'AI Note',
      required: true,
      visibilityRule: {
        dependsOnKey: 'tags',
        operator: 'includes',
        expectedValue: 'ai',
      },
    },
  ],
};

describe('Domain Form Submission & Conditional Visibility Rules', () => {
  it('validates HTTPS-only GitHub repository URLs and team invite codes', () => {
    expect(isValidGithubRepoUrl('https://github.com/truncgil/hackathon')).toBe(true);
    expect(isValidGithubRepoUrl('http://github.com/truncgil/hackathon')).toBe(false);
    expect(isValidGithubRepoUrl('https://github.com/only-owner')).toBe(false);
    expect(isValidGithubRepoUrl('javascript:alert(1)')).toBe(false);

    expect(isValidTeamInviteCode('HK27-0301')).toBe(true);
    expect(isValidTeamInviteCode('bad-code')).toBe(false);
  });

  it('evaluates equals, not_equals, and includes visibility operators', () => {
    const hwField = TEAM_SCHEMA.fields.find((f) => f.key === 'hardware_list')!;
    const aiField = TEAM_SCHEMA.fields.find((f) => f.key === 'ai_note')!;

    expect(evaluateFieldVisibility(hwField, { needs_hardware: 'no' })).toBe(false);
    expect(evaluateFieldVisibility(hwField, { needs_hardware: 'yes' })).toBe(true);
    expect(evaluateFieldVisibility(aiField, { tags: ['web'] })).toBe(false);
    expect(evaluateFieldVisibility(aiField, { tags: ['web', 'ai'] })).toBe(true);
  });

  it('skips validation for hidden required fields and enforces visible format/team/consent rules', () => {
    const validWithHidden = validateFormSubmission(TEAM_SCHEMA, {
      tenantSlug: 'truncgil-teknoloji',
      hackathonSlug: 'truncgil-ai-2027',
      schemaVersion: 1,
      participationMode: 'create_team',
      teamName: 'Nova Team',
      applicantEmail: 'captain@truncgil.com',
      values: {
        captain_email: 'captain@truncgil.com',
        github_repo: 'https://github.com/nova/ai-app',
        needs_hardware: 'no',
      },
      constitutionAccepted: true,
    });
    expect(validWithHidden).toEqual({});

    const invalid = validateFormSubmission(TEAM_SCHEMA, {
      tenantSlug: 'truncgil-teknoloji',
      hackathonSlug: 'truncgil-ai-2027',
      schemaVersion: 1,
      participationMode: 'join_team',
      teamInviteCode: 'bad',
      applicantEmail: 'bad-email',
      values: {
        captain_email: 'bad-email',
        github_repo: 'http://github.com/a/b',
        demo_url: 'http://insecure.example.com',
        experience_years: '45',
        needs_hardware: 'yes',
      },
      constitutionAccepted: false,
    });
    expect(invalid.captain_email).toBe('apply.validation.emailInvalid');
    expect(invalid.github_repo).toBe('apply.validation.githubRepoInvalid');
    expect(invalid.demo_url).toBe('apply.validation.urlInvalid');
    expect(invalid.experience_years).toBe('apply.validation.numberOutOfRange');
    expect(invalid.hardware_list).toBe('apply.validation.required');
    expect(invalid.__teamInviteCode).toBe('apply.validation.inviteCodeInvalid');
    expect(invalid.__constitution).toBe('apply.validation.constitutionRequired');
  });

  it('requires fallback applicantEmail only when schema has no email field', () => {
    const noEmailSchema: ApplicationFormSchema = {
      ...TEAM_SCHEMA,
      allowTeamApplications: false,
      requireConstitutionConsent: false,
      fields: [
        { id: 'only-text', key: 'idea', type: 'text', labelTr: 'Fikir', labelEn: 'Idea', required: true },
      ],
    };

    const errs = validateFormSubmission(noEmailSchema, {
      tenantSlug: 'truncgil-teknoloji',
      hackathonSlug: 'truncgil-ai-2027',
      schemaVersion: 1,
      participationMode: 'individual',
      applicantEmail: '',
      values: { idea: 'Great app' },
      constitutionAccepted: false,
    });
    expect(errs.__applicantEmail).toBe('apply.validation.required');
  });
});
