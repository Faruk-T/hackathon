import type { FormFieldDefinition } from '@domain/models/applicationForm';

export function buildIndividualFields(): readonly FormFieldDefinition[] {
  return [
    {
      id: 'fld-ind-name',
      key: 'full_name',
      type: 'text',
      labelTr: 'Ad Soyad',
      labelEn: 'Full Name',
      placeholderTr: 'Örn. Deniz Yılmaz',
      placeholderEn: 'e.g. Deniz Yilmaz',
      required: true,
    },
    {
      id: 'fld-ind-email',
      key: 'applicant_email',
      type: 'email',
      labelTr: 'E-posta Adresi',
      labelEn: 'Email Address',
      placeholderTr: 'ad@ornek.com',
      placeholderEn: 'name@example.com',
      required: true,
    },
    {
      id: 'fld-ind-level',
      key: 'experience_level',
      type: 'select',
      labelTr: 'Deneyim Seviyesi',
      labelEn: 'Experience Level',
      required: true,
      options: [
        { value: 'student', labelTr: 'Öğrenci / Junior', labelEn: 'Student / Junior' },
        { value: 'mid', labelTr: 'Orta Seviye (Mid)', labelEn: 'Mid-Level' },
        { value: 'senior', labelTr: 'Kıdemli (Senior)', labelEn: 'Senior' },
      ],
    },
    {
      id: 'fld-ind-repo',
      key: 'github_repo',
      type: 'github_repo',
      labelTr: 'GitHub Proje Deposu',
      labelEn: 'GitHub Project Repository',
      placeholderTr: 'https://github.com/kullanici/proje',
      placeholderEn: 'https://github.com/user/project',
      required: true,
    },
    {
      id: 'fld-ind-portfolio',
      key: 'portfolio_url',
      type: 'url',
      labelTr: 'Portföy / Dosya Linki (HTTPS)',
      labelEn: 'Portfolio / File Link (HTTPS)',
      placeholderTr: 'https://portfolio.ornek.com',
      placeholderEn: 'https://portfolio.example.com',
      required: false,
    },
    {
      id: 'fld-ind-note',
      key: 'participation_note',
      type: 'textarea',
      labelTr: 'Uzaktan Katılım Notu',
      labelEn: 'Remote Participation Note',
      required: false,
    },
  ];
}

export function buildMentorOrJuryFields(isJury: boolean): readonly FormFieldDefinition[] {
  return [
    {
      id: isJury ? 'fld-jur-name' : 'fld-men-name',
      key: 'full_name',
      type: 'text',
      labelTr: 'Ad Soyad',
      labelEn: 'Full Name',
      required: true,
    },
    {
      id: isJury ? 'fld-jur-email' : 'fld-men-email',
      key: 'contact_email',
      type: 'email',
      labelTr: 'Kurumsal E-posta',
      labelEn: 'Work Email',
      required: true,
    },
    {
      id: isJury ? 'fld-jur-tracks' : 'fld-men-skills',
      key: 'expertise_areas',
      type: 'multiselect',
      labelTr: isJury ? 'Değerlendirme Track Alanları' : 'Mentörlük Uzmanlık Alanları',
      labelEn: isJury ? 'Evaluation Tracks' : 'Mentoring Expertise',
      required: true,
      options: [
        { value: 'ai', labelTr: 'Yapay Zeka', labelEn: 'AI' },
        { value: 'frontend', labelTr: 'Frontend / UXIGL', labelEn: 'Frontend / UXIGL' },
        { value: 'backend', labelTr: 'Backend / Mimari', labelEn: 'Backend / Architecture' },
      ],
    },
    {
      id: isJury ? 'fld-jur-coi' : 'fld-men-commit',
      key: isJury ? 'coi_accepted' : 'mentor_commitment',
      type: 'checkbox',
      labelTr: isJury
        ? 'Çıkar Çatışması (COI) kuralını onaylıyorum'
        : '1:1 mentörlük uygunluğumu onaylıyorum',
      labelEn: isJury
        ? 'I accept the Conflict of Interest (COI) guard'
        : 'I confirm 1:1 mentoring availability',
      required: true,
    },
  ];
}
