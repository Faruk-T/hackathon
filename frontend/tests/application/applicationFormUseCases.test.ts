import { describe, expect, it } from 'vitest';
import { GetApplicationFormUseCase } from '@application/useCases/GetApplicationFormUseCase';
import { SaveApplicationFormUseCase } from '@application/useCases/SaveApplicationFormUseCase';
import { MockApplicationFormAdapter } from '@infrastructure/mocks/MockApplicationFormAdapter';

describe('Application Form Builder Use Cases', () => {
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
});
