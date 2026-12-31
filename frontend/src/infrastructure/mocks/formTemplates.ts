import type {
  ApplicationFormSchema,
  FormFieldDefinition,
  FormTemplateId,
} from '@domain/models/applicationForm';
import {
  buildIndividualFields,
  buildMentorOrJuryFields,
} from '@infrastructure/mocks/formTemplatePresets';

const TEMPLATE_UPDATED_ISO = '2027-03-15T10:00:00.000Z';

function buildTeamFields(): readonly FormFieldDefinition[] {
  return [
    {
      id: 'fld-team-email',
      key: 'captain_email',
      type: 'email',
      labelTr: 'Takım Kaptanı E-postası',
      labelEn: 'Team Captain Email',
      placeholderTr: 'kaptan@hackathon.truncgil.com',
      placeholderEn: 'captain@hackathon.truncgil.com',
      required: true,
    },
    {
      id: 'fld-team-track',
      key: 'selected_track',
      type: 'select',
      labelTr: 'Ana Konu (Track)',
      labelEn: 'Primary Track',
      required: true,
      options: [
        { value: 'ai', labelTr: 'Yapay Zeka Ajanları', labelEn: 'AI Agents' },
        { value: 'oss', labelTr: 'Açık Kaynak Araçlar', labelEn: 'Open-Source Tools' },
        { value: 'cloud', labelTr: 'Bulut & Güvenlik', labelEn: 'Cloud & Security' },
      ],
    },
    {
      id: 'fld-team-idea',
      key: 'project_summary',
      type: 'textarea',
      labelTr: 'Proje Özeti',
      labelEn: 'Project Summary',
      placeholderTr: 'Çözdüğünüz problem ve hedef mimari...',
      placeholderEn: 'Problem statement and target architecture...',
      required: true,
    },
    {
      id: 'fld-team-repo',
      key: 'github_repo',
      type: 'github_repo',
      labelTr: 'Zorunlu GitHub Repo URL',
      labelEn: 'Required GitHub Repo URL',
      placeholderTr: 'https://github.com/takim/proje',
      placeholderEn: 'https://github.com/team/project',
      required: true,
    },
    {
      id: 'fld-team-stack',
      key: 'tech_stack',
      type: 'multiselect',
      labelTr: 'Teknoloji Yığını',
      labelEn: 'Technology Stack',
      required: true,
      options: [
        { value: 'react', labelTr: 'React / TypeScript', labelEn: 'React / TypeScript' },
        { value: 'laravel', labelTr: 'Laravel / PHP', labelEn: 'Laravel / PHP' },
        { value: 'python', labelTr: 'Python / AI', labelEn: 'Python / AI' },
      ],
    },
    {
      id: 'fld-team-hw-need',
      key: 'needs_hardware',
      type: 'select',
      labelTr: 'Fiziksel donanım desteği gerekiyor mu?',
      labelEn: 'Do you require physical hardware support?',
      required: true,
      options: [
        { value: 'no', labelTr: 'Hayır, gerekmiyor', labelEn: 'No, not required' },
        { value: 'yes', labelTr: 'Evet, cihaz desteği istiyorum', labelEn: 'Yes, hardware needed' },
      ],
    },
    {
      id: 'fld-team-hw-list',
      key: 'hardware_list',
      type: 'text',
      labelTr: 'Gerekli Donanım Listesi',
      labelEn: 'Required Hardware List',
      placeholderTr: 'Örn. Raspberry Pi 5, sensör kiti',
      placeholderEn: 'e.g. Raspberry Pi 5, sensor kit',
      required: true,
      visibilityRule: {
        dependsOnKey: 'needs_hardware',
        operator: 'equals',
        expectedValue: 'yes',
      },
    },
  ];
}

export function buildFormTemplate(
  templateId: FormTemplateId,
  tenantSlug: string,
  hackathonSlug: string,
): ApplicationFormSchema {
  const fields =
    templateId === 'team'
      ? buildTeamFields()
      : templateId === 'mentor'
        ? buildMentorOrJuryFields(false)
        : templateId === 'jury'
          ? buildMentorOrJuryFields(true)
          : buildIndividualFields();

  return {
    id: `frm-${tenantSlug}-${hackathonSlug}`,
    tenantSlug,
    hackathonSlug,
    templateId,
    version: 1,
    status: 'published',
    allowTeamApplications: templateId === 'team',
    requireGithubRepo: templateId === 'team' || templateId === 'individual',
    requireConstitutionConsent: true,
    updatedAtIso: TEMPLATE_UPDATED_ISO,
    fields,
  };
}
