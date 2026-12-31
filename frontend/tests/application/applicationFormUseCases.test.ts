import { describe, expect, it } from 'vitest';
import { GetApplicationFormUseCase } from '@application/useCases/GetApplicationFormUseCase';
import { SaveApplicationFormUseCase } from '@application/useCases/SaveApplicationFormUseCase';
import { SubmitApplicationUseCase } from '@application/useCases/SubmitApplicationUseCase';
import {
  DEMO_DUPLICATE_APPLICATION_EMAIL,
  MockApplicationFormAdapter,
} from '@infrastructure/mocks/MockApplicationFormAdapter';

describe('Application Form Builder & Submission Use Cases', () => {
  it('loads seeded schema and blocks invalid save without bumping version', async () => {
    const adapter = new MockApplicationFormAdapter();
    const getUseCase = new GetApplicationFormUseCase(adapter);
    const saveUseCase = new SaveApplicationFormUseCase(adapter);

    const existing = await getUseCase.execute('truncgil-teknoloji', 'truncgil-ai-2027');
    expect(existing?.status).toBe('published');
    expect(existing?.templateId).toBe('team');

    const invalidSave = await saveUseCase.execute({
      ...existing!,
      fields: [],
    });
    expect(invalidSave.ok).toBe(false);
    if (!invalidSave.ok) {
      expect(invalidSave.issues[0].errorKey).toBe('forms.validation.fieldsEmpty');
    }

    const stillIntact = await getUseCase.execute('truncgil-teknoloji', 'truncgil-ai-2027');
    expect(stillIntact?.version).toBe(1);
  });

  it('saves valid schema with incremented version and returns null for missing events', async () => {
    const adapter = new MockApplicationFormAdapter();
    const getUseCase = new GetApplicationFormUseCase(adapter);
    const saveUseCase = new SaveApplicationFormUseCase(adapter);

    expect(await getUseCase.execute('truncgil-teknoloji', 'non-existent')).toBeNull();

    const existing = await getUseCase.execute('truncgil-teknoloji', 'truncgil-cloud-sec-2027');
    const saved = await saveUseCase.execute({
      ...existing!,
      status: 'published',
      fields: [
        ...existing!.fields,
        {
          id: 'fld-extra',
          key: 'security_track',
          type: 'text',
          labelTr: 'Güvenlik Alanı',
          labelEn: 'Security Focus',
          required: false,
        },
      ],
    });
    expect(saved.ok).toBe(true);
    if (saved.ok) {
      expect(saved.data.version).toBe(2);
      expect(saved.data.fields.some((f) => f.key === 'security_track')).toBe(true);
    }
  });

  it('blocks submissions to draft/missing forms, validates fields, maps duplicates, and creates team invite code', async () => {
    const adapter = new MockApplicationFormAdapter();
    const submitUseCase = new SubmitApplicationUseCase(adapter);

    const draftResult = await submitUseCase.execute({
      tenantSlug: 'gaziantep-teknopark',
      hackathonSlug: 'gaziantep-industry5-2027',
      schemaVersion: 0,
      participationMode: 'individual',
      applicantEmail: 'dev@gaziantep.com',
      values: {},
      constitutionAccepted: true,
    });
    expect(draftResult.ok).toBe(false);
    if (!draftResult.ok) {
      expect(draftResult.formErrorKey).toBe('apply.error.formNotPublished');
    }

    const duplicate = await submitUseCase.execute({
      tenantSlug: 'truncgil-teknoloji',
      hackathonSlug: 'truncgil-ai-2027',
      schemaVersion: 1,
      participationMode: 'create_team',
      teamName: 'Dup Team',
      applicantEmail: DEMO_DUPLICATE_APPLICATION_EMAIL,
      values: {
        captain_email: DEMO_DUPLICATE_APPLICATION_EMAIL,
        selected_track: 'ai',
        project_summary: 'Duplicate check project summary.',
        github_repo: 'https://github.com/dup/repo',
        tech_stack: ['react'],
        needs_hardware: 'no',
      },
      constitutionAccepted: true,
    });
    expect(duplicate.ok).toBe(false);
    if (!duplicate.ok) {
      expect(duplicate.formErrorKey).toBe('apply.error.duplicateEmail');
    }

    const ok = await submitUseCase.execute({
      tenantSlug: 'truncgil-teknoloji',
      hackathonSlug: 'truncgil-ai-2027',
      schemaVersion: 1,
      participationMode: 'create_team',
      teamName: 'Orion Coders',
      applicantEmail: 'orion@truncgil.com',
      values: {
        captain_email: 'orion@truncgil.com',
        selected_track: 'ai',
        project_summary: 'Autonomous hackathon assistant with transparent logs.',
        github_repo: 'https://github.com/orion/assistant',
        tech_stack: ['react', 'laravel'],
        needs_hardware: 'no',
      },
      constitutionAccepted: true,
    });
    expect(ok.ok).toBe(true);
    if (ok.ok) {
      expect(ok.data.referenceCode).toMatch(/^APP27-/);
      expect(ok.data.generatedInviteCode).toMatch(/^HK27-/);
    }
  });
});
