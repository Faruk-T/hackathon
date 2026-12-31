import { useMemo } from 'react';
import { KeyRound, User, UserPlus, Users } from 'lucide-react';
import { Input, SegmentedControl, type SegmentedOption } from 'truncgil-uxigl';
import type {
  FormSubmissionErrors,
  TeamParticipationMode,
} from '@domain/models/applicationForm';
import { useLocale } from '@presentation/providers/LocaleProvider';

export interface TeamParticipationSectionProps {
  readonly mode: TeamParticipationMode;
  readonly teamName: string;
  readonly teamInviteCode: string;
  readonly fieldErrors: FormSubmissionErrors;
  readonly onModeChange: (next: TeamParticipationMode) => void;
  readonly onTeamNameChange: (next: string) => void;
  readonly onTeamInviteCodeChange: (next: string) => void;
}

export function TeamParticipationSection({
  mode,
  teamName,
  teamInviteCode,
  fieldErrors,
  onModeChange,
  onTeamNameChange,
  onTeamInviteCodeChange,
}: TeamParticipationSectionProps) {
  const { t } = useLocale();

  const options = useMemo<SegmentedOption<TeamParticipationMode>[]>(
    () => [
      { value: 'individual', label: t('apply.team.individual'), icon: <User size={14} /> },
      { value: 'create_team', label: t('apply.team.create'), icon: <UserPlus size={14} /> },
      { value: 'join_team', label: t('apply.team.join'), icon: <Users size={14} /> },
    ],
    [t],
  );

  return (
    <div className="hk-apply-team-box" data-testid="team-participation-section">
      <SegmentedControl<TeamParticipationMode>
        id="apply-team-mode"
        label={t('apply.team.sectionLabel')}
        aria-label={t('apply.team.sectionLabel')}
        value={mode}
        onChange={onModeChange}
        options={options}
        fullWidth
      />

      {mode === 'create_team' && (
        <Input
          id="apply-team-name"
          name="teamName"
          surface="glass"
          label={t('apply.team.nameLabel')}
          placeholder={t('apply.team.namePlaceholder')}
          helperText={t('apply.team.helperCreate')}
          leadingIcon={<Users size={15} />}
          value={teamName}
          onChange={onTeamNameChange}
          validationState={fieldErrors.__teamName ? 'error' : 'default'}
          errorText={fieldErrors.__teamName ? t(fieldErrors.__teamName) : undefined}
          required
        />
      )}

      {mode === 'join_team' && (
        <Input
          id="apply-team-invite-code"
          name="teamInviteCode"
          surface="glass"
          label={t('apply.team.inviteCodeLabel')}
          placeholder={t('apply.team.inviteCodePlaceholder')}
          helperText={t('apply.team.helperJoin')}
          leadingIcon={<KeyRound size={15} />}
          value={teamInviteCode}
          onChange={onTeamInviteCodeChange}
          validationState={fieldErrors.__teamInviteCode ? 'error' : 'default'}
          errorText={fieldErrors.__teamInviteCode ? t(fieldErrors.__teamInviteCode) : undefined}
          required
        />
      )}
    </div>
  );
}
