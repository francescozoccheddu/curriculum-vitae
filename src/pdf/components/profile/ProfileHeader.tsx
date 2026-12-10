import { Image, StyleSheet, Text, View } from "@react-pdf/renderer";
import { Contacts } from "@/pdf/components/profile/Contacts";
import type { PdfFlags } from "@/pdf/flags";
import { richText } from "@/pdf/richText";
import {
  LINE_COLOR,
  MUTED,
  PHOTO_SIZE,
  SEPARATOR,
  STRONG,
  SURFACE,
} from "@/pdf/theme";
import type { Profile } from "@/utils/descriptor";

const styles = StyleSheet.create({
  header: {
    marginBottom: 28,
  },
  profileMain: {
    flexDirection: "row",
    alignItems: "center",
  },
  photo: {
    width: PHOTO_SIZE,
    height: PHOTO_SIZE,
    borderRadius: PHOTO_SIZE / 2,
    objectFit: "cover",
    marginRight: 16,
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 18,
    lineHeight: 1.15,
    marginBottom: 2,
    fontWeight: "semibold",
    letterSpacing: -0.3,
    color: STRONG,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    marginBottom: 4,
    rowGap: 2,
  },
  metaText: {
    color: MUTED,
    marginRight: 6,
  },
  langChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: SURFACE,
    paddingVertical: 1.5,
    paddingHorizontal: 5,
    borderRadius: 6,
    marginRight: 4,
  },
  langCode: {
    fontSize: 6.5,
    fontWeight: "semibold",
    color: MUTED,
  },
  langSep: {
    fontSize: 6,
    color: LINE_COLOR,
    marginHorizontal: 3,
  },
  langLevel: {
    fontSize: 6.5,
    color: MUTED,
  },
});

const birthDateFormat = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeZone: "UTC",
});

function computeAge(birth: Date, now: Date): number {
  let age = now.getFullYear() - birth.getUTCFullYear();
  const hadBirthday =
    now.getMonth() > birth.getUTCMonth() ||
    (now.getMonth() === birth.getUTCMonth() &&
      now.getDate() >= birth.getUTCDate());
  if (!hadBirthday) age--;
  return age;
}

export function ProfileHeader(
  p: Readonly<{ profile: Profile; flags: PdfFlags; generatedAt: Date }>,
) {
  const { profile, flags, generatedAt } = p;
  const fullName = [profile.firstName, profile.lastName]
    .filter(Boolean)
    .join(" ");
  let birthInfo: string | undefined;
  if (profile.birthDate) {
    const birth = new Date(profile.birthDate);
    if (Number.isFinite(birth.getTime())) {
      birthInfo = flags["use-birthdate"]
        ? birthDateFormat.format(birth)
        : `${computeAge(birth, generatedAt)} years old`;
    }
  }
  const meta = [birthInfo, profile.contacts?.location].filter(Boolean);
  return (
    <View style={styles.header}>
      <View style={styles.profileMain}>
        {profile.picture ? (
          <Image src={profile.picture} style={styles.photo} />
        ) : null}
        <View style={styles.info}>
          <Text style={styles.name}>{fullName}</Text>
          <View style={styles.metaRow}>
            {meta.length > 0 ? (
              <Text style={styles.metaText}>{meta.join(SEPARATOR)}</Text>
            ) : null}
            {profile.languages?.map((lang) => (
              <View key={lang.language} style={styles.langChip}>
                <Text style={styles.langCode}>
                  {lang.language.toUpperCase()}
                </Text>
                <Text style={styles.langSep}>|</Text>
                <Text style={styles.langLevel}>
                  {lang.level === "native" ? "Native" : lang.level}
                </Text>
              </View>
            ))}
          </View>
          {profile.bio ? <Text>{richText(profile.bio)}</Text> : null}
        </View>
      </View>
      {profile.contacts ? (
        <Contacts
          contacts={profile.contacts}
          hidePrivateContacts={flags["no-private-contacts"] === true}
        />
      ) : null}
    </View>
  );
}
