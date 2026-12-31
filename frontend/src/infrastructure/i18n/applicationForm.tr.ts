export const APPLICATION_FORM_MESSAGES_TR = {
  'apply.eyebrow': 'Sprint 1 · S1-04 Dinamik Katılımcı Başvuru',
  'apply.title': 'Hackathon Başvuru Formu',
  'apply.subtitle':
    '{tenant} için yayınlanan JSON form şemasından otomatik oluşturulan başvuru akışını tamamlayın.',
  'apply.eventSelectLabel': 'Başvuru Yapılacak Hackathon',
  'apply.fallbackEmailLabel': 'Başvuran E-posta Adresi',
  'apply.fallbackEmailPlaceholder': 'ad.soyad@kurum.com',
  'apply.previewBanner': 'Önizleme Modu: Koşullu alanlar canlı çalışır, gerçek başvuru kaydedilmez.',
  'apply.noFormTitle': 'Başvuru Formu Henüz Yayında Değil',
  'apply.noFormDesc':
    'Seçili hackathon için yayınlanmış bir başvuru formu bulunmuyor. Form Oluşturucu ekranından şemayı yayınlayabilirsiniz.',
  'apply.openBuilderAction': 'Form Oluşturucuyu Aç',
  'apply.team.sectionLabel': 'Katılım Şekli',
  'apply.team.individual': 'Bireysel',
  'apply.team.create': 'Takım Kur',
  'apply.team.join': 'Takıma Katıl',
  'apply.team.nameLabel': 'Takım Adı',
  'apply.team.namePlaceholder': 'Örn. Yıldız Geliştiriciler',
  'apply.team.inviteCodeLabel': 'Takım Davet Kodu',
  'apply.team.inviteCodePlaceholder': 'HK27-0301',
  'apply.team.helperCreate': 'Başvurunuz onaylandığında takımınız için paylaşılabilir davet kodu üretilir.',
  'apply.team.helperJoin': 'Takım kaptanından aldığınız XXXX-YYYY formatındaki kodu girin.',
  'apply.constitution.label': 'Hackathon Anayasasını ve ends_at Hard Cutoff Kuralını onaylıyorum',
  'apply.constitution.desc':
    '1:1 mentör kotası, kamera/ekran kaydı olmadan Reverb aktiflik takibi ve şeffaf jüri rubriğini kabul ediyorum.',
  'apply.submit': 'Başvuruyu Gönder',
  'apply.submitting': 'Gönderiliyor...',
  'apply.selectPlaceholder': 'Seçim yapınız...',
  'apply.multiselectPlaceholder': 'Seçenek ekleyip Enter tuşuna basın',
  'apply.success.badge': 'Başvuru Alındı',
  'apply.success.title': 'Başvurunuz Başarıyla Kaydedildi',
  'apply.success.desc':
    'Referans kodunuz: {reference} · Kayıt zamanı: {submittedAt}. Ön eleme sonucu e-posta ile bildirilecektir.',
  'apply.success.inviteLabel': 'Üretilen Takım Davet Kodu',
  'apply.success.copyCode': 'Kodu Kopyala',
  'apply.success.copied': 'Kopyalandı',
  'apply.success.newApplication': 'Yeni Başvuru Oluştur',
  'apply.toast.successTitle': 'Başvuru gönderildi',
  'apply.toast.successDesc': '{reference} referans koduyla başvurunuz kaydedildi.',
  'apply.toast.errorTitle': 'Başvuru tamamlanamadı',
  'apply.validation.required': 'Bu alan zorunludur.',
  'apply.validation.emailInvalid': 'Geçerli bir e-posta adresi giriniz.',
  'apply.validation.urlInvalid': 'Geçerli bir https:// bağlantısı giriniz.',
  'apply.validation.githubRepoInvalid':
    'Geçerli bir GitHub depo URL’si giriniz (örn. https://github.com/org/repo).',
  'apply.validation.numberInvalid': 'Geçerli bir sayı giriniz.',
  'apply.validation.numberOutOfRange': 'Girilen sayı izin verilen aralığın dışında.',
  'apply.validation.teamNameRequired': 'Takım kurmak için en az 2 karakterlik takım adı zorunludur.',
  'apply.validation.inviteCodeInvalid': 'Davet kodu XXXX-YYYY formatında olmalıdır.',
  'apply.validation.constitutionRequired': 'Başvuruyu göndermek için anayasa onayı zorunludur.',
  'apply.error.formNotPublished': 'Bu hackathonun başvuru formu henüz yayınlanmamış.',
  'apply.error.duplicateEmail': 'Bu e-posta adresiyle bu etkinliğe zaten başvuru yapılmış.',
} as const;

export type ApplicationFormTranslationKey = keyof typeof APPLICATION_FORM_MESSAGES_TR;
export type ApplicationFormTranslationDictionary = Readonly<
  Record<ApplicationFormTranslationKey, string>
>;
