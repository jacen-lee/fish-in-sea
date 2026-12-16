import { useState } from 'react';
import { router } from 'expo-router';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { ActionSheet, Sheet } from '@/components/ActionSheet';
import { Glass } from '@/components/Glass';
import { Icon } from '@/components/Icon';
import { PressableScale } from '@/components/Motion';
import type { Person } from '@/data/profiles';
import { success } from '@/logic/haptics';
import { useSea } from '@/state/sea';
import { reportReasons, type ReportReason } from '@/state/useSocial';
import { colors, radius, space, type } from '@/theme';

type Step = 'closed' | 'menu' | 'unmatch' | 'block' | 'report' | 'reported';

export function SafetyMenu({ person, canUnmatch, leaveOnDone = false }: { person: Person; canUnmatch: boolean; leaveOnDone?: boolean }) {
  const { blockPerson, unmatch, social } = useSea();
  const [step, setStep] = useState<Step>('closed');
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [note, setNote] = useState('');
  const [alsoBlock, setAlsoBlock] = useState(true);
  const first = person.name.split(' ')[0];
  const close = () => setStep('closed');

  function leave() {
    if (leaveOnDone) {
      router.dismissTo('/(tabs)');
    } else if (router.canGoBack()) {
      router.back();
    }
  }

  return (
    <>
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel={`Safety options for ${person.name}`}
        onPress={() => setStep('menu')}
        style={styles.trigger}
      >
        <Glass interactive scheme="dark" tint={colors.sea} style={styles.triggerGlass}>
          <Icon name="more" size={22} strokeWidth={3} />
        </Glass>
      </PressableScale>

      <ActionSheet
        visible={step === 'menu'}
        title={person.name}
        onClose={close}
        actions={[
          ...(canUnmatch ? [{ label: `Unmatch ${first}`, onPress: () => setStep('unmatch') }] : []),
          { label: `Report ${first}`, onPress: () => setStep('report'), destructive: true },
          { label: `Block ${first}`, onPress: () => setStep('block'), destructive: true },
        ]}
      />

      <Sheet visible={step === 'unmatch'} title={`Unmatch ${first}?`} onClose={close}>
        <Text style={styles.copy}>
          You will no longer see each other in Date, and your messages will be deleted. You can match again later.
        </Text>
        <ConfirmRow
          label={`Unmatch ${first}`}
          onCancel={close}
          onConfirm={() => {
            unmatch(person.id);
            close();
            leave();
          }}
        />
      </Sheet>

      <Sheet visible={step === 'block'} title={`Block ${first}?`} onClose={close}>
        <Text style={styles.copy}>
          {first} will disappear from Spark, Crush, Date, and Messages. They are not told. You can unblock in Account.
        </Text>
        <ConfirmRow
          label={`Block ${first}`}
          onCancel={close}
          onConfirm={() => {
            blockPerson(person.id);
            close();
            leave();
          }}
        />
      </Sheet>

      <Sheet visible={step === 'report'} title={`Report ${first}`} onClose={close}>
        {reportReasons.map((item) => (
          <PressableScale
            key={item}
            accessibilityRole="radio"
            accessibilityState={{ selected: reason === item }}
            onPress={() => setReason(item)}
            style={styles.reason}
          >
            <Text style={styles.reasonLabel}>{item}</Text>
            <View style={[styles.radio, reason === item && styles.radioOn]} />
          </PressableScale>
        ))}
        <TextInput
          value={note}
          onChangeText={(value) => setNote(value.slice(0, 300))}
          placeholder="Anything else we should know? (optional)"
          placeholderTextColor={colors.placeholder}
          multiline
          style={styles.note}
        />
        <PressableScale
          accessibilityRole="checkbox"
          accessibilityState={{ checked: alsoBlock }}
          onPress={() => setAlsoBlock((on) => !on)}
          style={styles.reason}
        >
          <Text style={styles.reasonLabel}>Also block {first}</Text>
          <View style={[styles.box, alsoBlock && styles.radioOn]}>
            {alsoBlock ? <Icon name="check" size={14} color={colors.foam} strokeWidth={3} /> : null}
          </View>
        </PressableScale>
        <ConfirmRow
          label="Send report"
          disabled={reason === null}
          onCancel={close}
          onConfirm={() => {
            if (!reason) {
              return;
            }
            social.reportPerson(person.id, reason, note);
            success();
            if (alsoBlock) {
              blockPerson(person.id);
            }
            setNote('');
            setReason(null);
            setStep('reported');
          }}
        />
      </Sheet>

      <Sheet
        visible={step === 'reported'}
        title="Thanks for telling us"
        onClose={() => {
          close();
          if (alsoBlock) {
            leave();
          }
        }}
      >
        <Text style={styles.copy}>
          Your report is saved on this phone. A live app sends it to a moderation team, which needs a server.
          If you are in danger, call your local emergency number.
        </Text>
        <ConfirmRow
          label="Done"
          single
          onCancel={close}
          onConfirm={() => {
            close();
            if (alsoBlock) {
              leave();
            }
          }}
        />
      </Sheet>
    </>
  );
}

function ConfirmRow({
  label,
  onConfirm,
  onCancel,
  disabled = false,
  single = false,
}: {
  label: string;
  onConfirm: () => void;
  onCancel: () => void;
  disabled?: boolean;
  single?: boolean;
}) {
  return (
    <View style={styles.confirmRow}>
      {single ? null : (
        <PressableScale accessibilityRole="button" onPress={onCancel} style={[styles.confirm, styles.confirmGhost]}>
          <Text style={styles.confirmGhostLabel}>Cancel</Text>
        </PressableScale>
      )}
      <PressableScale
        accessibilityRole="button"
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={onConfirm}
        style={[styles.confirm, disabled && styles.confirmDisabled]}
      >
        <Text style={styles.confirmLabel}>{label}</Text>
      </PressableScale>
    </View>
  );
}

const styles = StyleSheet.create({
  trigger: {
    width: 44,
    height: 44,
  },
  triggerGlass: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    ...type.body,
    marginVertical: space.sm,
    color: colors.foam,
  },
  reason: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.hairline,
  },
  reasonLabel: {
    ...type.body,
    color: colors.foam,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.mist,
  },
  box: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.mist,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOn: {
    backgroundColor: colors.coral,
    borderColor: colors.coral,
  },
  note: {
    minHeight: 64,
    marginVertical: space.sm,
    padding: space.md,
    borderRadius: radius.md,
    backgroundColor: colors.card,
    color: colors.ink,
    fontSize: 16,
    textAlignVertical: 'top',
  },
  confirmRow: {
    flexDirection: 'row',
    gap: space.sm,
    marginTop: space.md,
  },
  confirm: {
    flex: 1,
    minHeight: 50,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.coral,
  },
  confirmDisabled: {
    opacity: 0.45,
  },
  confirmLabel: {
    ...type.label,
    color: colors.foam,
  },
  confirmGhost: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: colors.hairline,
  },
  confirmGhostLabel: {
    ...type.label,
    color: colors.foam,
  },
});
