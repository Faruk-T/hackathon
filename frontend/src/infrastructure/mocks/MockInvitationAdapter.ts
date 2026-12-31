import type { AcceptInvitationRequest, InvitationDetails } from '@domain/models/invitation';
import type { InvitationPort } from '@domain/ports/InvitationPort';

export const DEMO_INVITE_TOKENS = {
  validMentor: 'mentor-2027-valid',
  validJuryCoi: 'jury-2027-coi',
  expired: 'invite-2027-expired',
  accepted: 'invite-2027-accepted',
  invalid: 'invalid-signature-xyz',
} as const;

const SEED_INVITATIONS: readonly InvitationDetails[] = [
  {
    token: DEMO_INVITE_TOKENS.validMentor,
    status: 'valid',
    role: 'mentor',
    inviteeName: 'Mert Kaya',
    inviteeEmail: 'mert.kaya@hackathon.truncgil.com',
    inviterName: 'Elif Yılmaz (Organizatör)',
    tenantSlug: 'truncgil-teknoloji',
    tenantName: 'Trunçgil Teknoloji',
    hackathonTitleTr: 'Trunçgil Ulusal Yapay Zeka & Açık Kaynak Hackathonu 2027',
    hackathonTitleEn: 'Truncgil National AI & Open-Source Hackathon 2027',
    trackTitleTr: 'Açık Kaynak Geliştirici Araçları',
    trackTitleEn: 'Open-Source Developer Tools',
    expiresAtIso: '2028-04-15T20:59:00.000Z',
    requiresCoiDeclaration: false,
    mentorQuotaNoteTr:
      'Onayınızla birlikte 1:1 mentör kontenjanı +1 artar ve eşleştirilen tek takıma rehberlik edersiniz.',
    mentorQuotaNoteEn:
      'Upon approval, the 1:1 mentor capacity increases by +1 and you will mentor one assigned team.',
  },
  {
    token: DEMO_INVITE_TOKENS.validJuryCoi,
    status: 'valid',
    role: 'jury',
    inviteeName: 'Dr. Selin Demir',
    inviteeEmail: 'selin.demir@anadolu-akademi.org.tr',
    inviterName: 'Elif Yılmaz (Organizatör)',
    tenantSlug: 'anadolu-yazilim-akademisi',
    tenantName: 'Anadolu Yazılım Akademisi',
    hackathonTitleTr: 'Anadolu Hibrit Sağlık & Bulut Teknolojileri Maratonu 2027',
    hackathonTitleEn: 'Anadolu Hybrid HealthTech & Cloud Marathon 2027',
    trackTitleTr: 'Klinik Karar Destek & Güvenli Veri',
    trackTitleEn: 'Clinical Decision Support & Secure Data',
    expiresAtIso: '2028-05-20T18:00:00.000Z',
    requiresCoiDeclaration: true,
  },
  {
    token: DEMO_INVITE_TOKENS.expired,
    status: 'expired',
    role: 'mentor',
    inviteeName: 'Caner Öztürk',
    inviteeEmail: 'caner.ozturk@gaziantepteknopark.com.tr',
    inviterName: 'Elif Yılmaz (Organizatör)',
    tenantSlug: 'gaziantep-teknopark',
    tenantName: 'Gaziantep Teknopark',
    hackathonTitleTr: 'Gaziantep Endüstri 5.0 Hackathonu 2025',
    hackathonTitleEn: 'Gaziantep Industry 5.0 Hackathon 2025',
    trackTitleTr: 'Akıllı Üretim & Enerji',
    trackTitleEn: 'Smart Manufacturing & Energy',
    expiresAtIso: '2025-01-01T12:00:00.000Z',
    requiresCoiDeclaration: false,
  },
  {
    token: DEMO_INVITE_TOKENS.accepted,
    status: 'accepted',
    role: 'jury',
    inviteeName: 'Prof. Kerem Aydın',
    inviteeEmail: 'kerem.aydin@hackathon.truncgil.com',
    inviterName: 'Elif Yılmaz (Organizatör)',
    tenantSlug: 'truncgil-teknoloji',
    tenantName: 'Trunçgil Teknoloji',
    hackathonTitleTr: 'Trunçgil Ulusal Yapay Zeka & Açık Kaynak Hackathonu 2027',
    hackathonTitleEn: 'Truncgil National AI & Open-Source Hackathon 2027',
    trackTitleTr: 'Güvenilir Yapay Zeka Sistemleri',
    trackTitleEn: 'Trustworthy AI Systems',
    expiresAtIso: '2028-04-15T20:59:00.000Z',
    requiresCoiDeclaration: true,
  },
];

export class MockInvitationAdapter implements InvitationPort {
  private readonly store: Map<string, InvitationDetails>;

  constructor(seed: readonly InvitationDetails[] = SEED_INVITATIONS) {
    this.store = new Map(seed.map((item) => [item.token, { ...item }]));
  }

  async resolveInvitation(token: string): Promise<InvitationDetails | null> {
    const found = this.store.get(token.trim());
    return found ? { ...found } : null;
  }

  async acceptInvitation(request: AcceptInvitationRequest): Promise<InvitationDetails> {
    const existing = this.store.get(request.token.trim());
    if (!existing) {
      throw new Error('INVITATION_NOT_FOUND');
    }

    const updated: InvitationDetails = {
      ...existing,
      status: 'accepted',
    };
    this.store.set(updated.token, updated);
    return { ...updated };
  }

  async declineInvitation(token: string): Promise<InvitationDetails> {
    const existing = this.store.get(token.trim());
    if (!existing) {
      throw new Error('INVITATION_NOT_FOUND');
    }

    const updated: InvitationDetails = {
      ...existing,
      status: 'declined',
    };
    this.store.set(updated.token, updated);
    return { ...updated };
  }
}
