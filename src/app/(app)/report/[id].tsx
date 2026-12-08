import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Alert, View } from "react-native";

import { AppText, Button, Chip, Screen, StackHeader, TextField } from "@/components/ui";
import { reportListing } from "@/lib/api/client";
import type { ReportReason } from "@/lib/api/types";
import { useSession } from "@/lib/auth";
import { colors } from "@/theme";

const REASONS: { value: ReportReason; label: string }[] = [
  { value: "scam", label: "Scam or fraud" },
  { value: "prohibited", label: "Prohibited item" },
  { value: "offensive", label: "Offensive" },
  { value: "wrong", label: "Wrong or misleading" },
  { value: "other", label: "Other" },
];

export default function ReportScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getToken } = useSession();
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [details, setDetails] = useState("");
  const [sending, setSending] = useState(false);

  const send = async () => {
    if (!reason) return;
    setSending(true);
    try {
      await reportListing(getToken, { listingId: id, reason, details: details.trim() || undefined });
      Alert.alert("Thanks for reporting", "Our team will review this listing.");
      router.back();
    } catch (e) {
      Alert.alert("Could not send", e instanceof Error ? e.message : "Please try again.");
      setSending(false);
    }
  };

  return (
    <Screen tabBar={false} header={<StackHeader title="Report listing" />}>
      <AppText style={{ color: colors.muted, marginBottom: 16 }}>
        What’s wrong with this listing? Listings with several reports are hidden until an admin checks them.
      </AppText>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 20 }}>
        {REASONS.map((r) => (
          <Chip key={r.value} label={r.label} active={reason === r.value} onPress={() => setReason(r.value)} />
        ))}
      </View>
      <TextField label="Details (optional)" value={details} onChangeText={setDetails} multiline maxLength={1000} />
      <Button title="Send report" onPress={send} disabled={!reason} loading={sending} />
    </Screen>
  );
}
