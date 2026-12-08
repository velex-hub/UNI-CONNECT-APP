import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Alert, Pressable, Switch, View } from "react-native";

import { DateField } from "@/components/date-field";
import { AppText, Button, Chip, Picture, Screen, StackHeader, TextField, type IconName } from "@/components/ui";
import { createPost, uploadImage } from "@/lib/api/client";
import type { NewPost, PostType } from "@/lib/api/types";
import { useSession } from "@/lib/auth";
import { useCampus } from "@/lib/campus";
import { invalidate } from "@/lib/use-resource";
import { colors, radius } from "@/theme";

const TYPES: { type: PostType; label: string; icon: IconName; hint: string }[] = [
  { type: "listings", label: "Sell something", icon: "storefront-outline", hint: "Goes live straight away" },
  { type: "events", label: "An event", icon: "calendar-outline", hint: "Checked by your campus admin" },
  { type: "news", label: "Campus news", icon: "megaphone-outline", hint: "Checked by your campus admin" },
  { type: "articles", label: "An article", icon: "newspaper-outline", hint: "Checked by your campus admin" },
  { type: "opportunities", label: "An opportunity", icon: "briefcase-outline", hint: "Checked by your campus admin" },
  { type: "media-items", label: "A video or podcast", icon: "play-circle-outline", hint: "Checked by your campus admin" },
];

type Option = { value: string; label: string };
const opts = (...pairs: [string, string][]): Option[] => pairs.map(([value, label]) => ({ value, label }));

const CATEGORY: Partial<Record<PostType, Option[]>> = {
  news: opts(["campus", "Campus"], ["education", "Education"], ["sports", "Sports"], ["tech", "Tech"], ["politics", "Politics"], ["entertainment", "Entertainment"]),
  events: opts(["technology", "Technology"], ["sports", "Sports"], ["culture", "Culture"], ["academic", "Academic"], ["career", "Career"], ["social", "Social"]),
  articles: opts(["news", "News"], ["opinion", "Opinion"], ["arts", "Arts"], ["sports", "Sports"], ["science", "Science"], ["lifestyle", "Lifestyle"]),
};

const KIND: Partial<Record<PostType, Option[]>> = {
  listings: opts(["product", "Product"], ["service", "Service"], ["business", "Business"]),
  opportunities: opts(["scholarship", "Scholarship"], ["internship", "Internship"], ["job", "Job"]),
  "media-items": opts(["video", "Video"], ["podcast", "Podcast"], ["story", "Campus story"]),
};

/** "Post something": pick a section, fill in the form, send for approval. */
export default function SubmitScreen() {
  const params = useLocalSearchParams<{ type?: PostType }>();
  const { getToken } = useSession();
  const { home } = useCampus();
  const [type, setType] = useState<PostType | null>(params.type ?? null);

  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [body, setBody] = useState("");
  const [category, setCategory] = useState("");
  const [kind, setKind] = useState("");
  const [image, setImage] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [startsAt, setStartsAt] = useState<Date | null>(null);
  const [deadline, setDeadline] = useState<Date | null>(null);
  const [venue, setVenue] = useState("");
  const [link, setLink] = useState("");
  const [organisation, setOrganisation] = useState("");
  const [amount, setAmount] = useState("");
  const [price, setPrice] = useState("");
  const [priceFrom, setPriceFrom] = useState(false);
  const [location, setLocation] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState(true);
  const [authorYear, setAuthorYear] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Photos access needed", "Allow access to your photos in Settings to add a picture.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 0.7, allowsEditing: true });
    if (!result.canceled) setImage(result.assets[0]);
  };

  const validate = (): string | null => {
    if (!title.trim()) return "Please add a title.";
    if (KIND[type!] && !kind) return "Please choose a type.";
    if (type === "events" && !startsAt) return "Please choose when the event starts.";
    if (type === "listings" && !phone.trim()) return "Please add a phone number buyers can reach you on.";
    if (type === "media-items" && !/^https?:\/\//.test(link.trim())) return "Please paste the full link (starting with https://).";
    return null;
  };

  const submit = async () => {
    if (!type) return;
    const problem = validate();
    if (problem) return setError(problem);
    setError("");
    setSending(true);
    try {
      const uploaded = image ? await uploadImage(getToken, image) : null;
      const post: NewPost = { type, title: title.trim() };
      const add = (key: string, value: string | number | boolean | undefined | null) => {
        if (value !== undefined && value !== null && value !== "") post[key] = value;
      };
      add("imageId", uploaded?.id);
      add("summary", summary.trim());
      add("body", body.trim());
      add("category", category);
      add("kind", kind);
      if (type === "events") {
        add("startsAt", startsAt?.toISOString());
        add("venue", venue.trim());
        add("registerUrl", link.trim());
      }
      if (type === "opportunities") {
        add("organisation", organisation.trim());
        add("deadline", deadline?.toISOString());
        add("amount", amount.trim());
        add("location", location.trim());
        add("applyUrl", link.trim());
      }
      if (type === "listings") {
        add("price", price ? Number(price.replace(/[^\d]/g, "")) : undefined);
        add("priceFrom", priceFrom);
        add("location", location.trim());
        add("contactPhone", phone.trim());
        add("whatsapp", whatsapp);
      }
      if (type === "articles") add("authorYear", authorYear.trim());
      if (type === "media-items") {
        const url = link.trim();
        add("url", url);
        add("platform", /youtu/.test(url) ? "youtube" : /tiktok/.test(url) ? "tiktok" : /spotify/.test(url) ? "spotify" : "other");
      }

      await createPost(getToken, post, image?.uri);
      invalidate(type === "media-items" ? "media" : type === "opportunities" ? "opps" : type);
      invalidate("my-posts");
      Alert.alert(
        type === "listings" ? "Your listing is live! 🎉" : "Sent for review",
        type === "listings"
          ? "Students can now see it in the Marketplace."
          : `A ${home?.shortName ?? "campus"} admin will check it soon. We'll let you know when it's live.`,
      );
      router.back();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not send your post. Please try again.");
      setSending(false);
    }
  };

  if (!type) {
    return (
      <Screen tabBar={false} header={<StackHeader title="Post something" />}>
        <AppText style={{ color: colors.muted, marginBottom: 16 }}>What would you like to share with {home?.shortName ?? "your campus"}?</AppText>
        {TYPES.map((t) => (
          <Pressable
            key={t.type}
            onPress={() => setType(t.type)}
            style={{ flexDirection: "row", alignItems: "center", padding: 14, marginBottom: 10, borderRadius: radius.card, borderWidth: 1, borderColor: colors.border }}
          >
            <View style={{ width: 42, height: 42, borderRadius: 12, backgroundColor: colors.orangeSoft, alignItems: "center", justifyContent: "center" }}>
              <Ionicons name={t.icon} size={22} color={colors.orange} />
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <AppText weight="semibold">{t.label}</AppText>
              <AppText style={{ color: colors.muted, fontSize: 12 }}>{t.hint}</AppText>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.placeholder} />
          </Pressable>
        ))}
      </Screen>
    );
  }

  const meta = TYPES.find((t) => t.type === type)!;

  return (
    <Screen tabBar={false} header={<StackHeader title={meta.label} onBack={params.type ? undefined : () => setType(null)} />}>
      <AppText style={{ color: colors.muted, marginBottom: 16 }}>{meta.hint}.</AppText>

      <Pressable onPress={pickImage} accessibilityRole="button" accessibilityLabel="Add a photo">
        {image ? (
          <Picture uri={image.uri} style={{ height: 180, marginBottom: 16 }} rounded={radius.card} />
        ) : (
          <View style={{ height: 120, marginBottom: 16, borderRadius: radius.card, borderWidth: 1.5, borderStyle: "dashed", borderColor: colors.orange, backgroundColor: colors.orangeSoft, alignItems: "center", justifyContent: "center" }}>
            <Ionicons name="camera-outline" size={28} color={colors.orange} />
            <AppText weight="medium" style={{ color: colors.orange, marginTop: 4 }}>Add a photo</AppText>
          </View>
        )}
      </Pressable>

      {KIND[type] ? <ChipPicker label="Type" options={KIND[type]!} value={kind} onChange={setKind} /> : null}
      <TextField label={type === "listings" ? "What are you selling?" : "Title"} value={title} onChangeText={setTitle} maxLength={120} />
      {CATEGORY[type] ? <ChipPicker label="Category" options={CATEGORY[type]!} value={category} onChange={setCategory} /> : null}

      {type === "listings" ? (
        <>
          <TextField label="Price (KSh)" value={price} onChangeText={setPrice} keyboardType="number-pad" placeholder="e.g. 800" />
          <Toggle label='Show as "From KSh …" (prices vary)' value={priceFrom} onChange={setPriceFrom} />
          <TextField label="Location" value={location} onChangeText={setLocation} placeholder="e.g. Main gate, Juja" />
          <TextField label="Phone number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="07XX XXX XXX" />
          <Toggle label="Buyers can WhatsApp this number" value={whatsapp} onChange={setWhatsapp} />
        </>
      ) : null}

      {type === "events" ? (
        <>
          <DateField label="Starts" value={startsAt} onChange={setStartsAt} withTime />
          <TextField label="Venue" value={venue} onChangeText={setVenue} placeholder="e.g. Taifa Hall" />
          <TextField label="Registration link (optional)" value={link} onChangeText={setLink} autoCapitalize="none" keyboardType="url" />
        </>
      ) : null}

      {type === "opportunities" ? (
        <>
          <TextField label="Organisation" value={organisation} onChangeText={setOrganisation} />
          <DateField label="Deadline" value={deadline} onChange={setDeadline} />
          <TextField label="Value (optional)" value={amount} onChangeText={setAmount} placeholder='e.g. "KSh 20,000 / month" or "Fully funded"' />
          <TextField label="Location" value={location} onChangeText={setLocation} />
          <TextField label="Application link" value={link} onChangeText={setLink} autoCapitalize="none" keyboardType="url" />
        </>
      ) : null}

      {type === "media-items" ? (
        <TextField label="Link (YouTube, TikTok, Spotify…)" value={link} onChangeText={setLink} autoCapitalize="none" keyboardType="url" placeholder="https://" />
      ) : null}

      {type === "articles" ? (
        <TextField label="Your year and course" value={authorYear} onChangeText={setAuthorYear} placeholder="e.g. 2nd year, Journalism" />
      ) : null}

      <TextField label="Short summary" value={summary} onChangeText={setSummary} maxLength={200} hint="One or two lines shown on the card." />
      {type !== "media-items" ? (
        <TextField
          label={type === "articles" ? "Your article" : "Details"}
          value={body}
          onChangeText={setBody}
          multiline
          style={type === "articles" ? { minHeight: 220 } : undefined}
        />
      ) : null}

      {error ? <AppText style={{ color: colors.error, marginBottom: 12 }}>{error}</AppText> : null}
      <Button title={type === "listings" ? "Publish listing" : "Send for review"} onPress={submit} loading={sending} />
    </Screen>
  );
}

function ChipPicker({ label, options, value, onChange }: { label: string; options: Option[]; value: string; onChange: (v: string) => void }) {
  return (
    <View style={{ marginBottom: 16 }}>
      <AppText weight="medium" style={{ marginBottom: 8 }}>{label}</AppText>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {options.map((o) => (
          <Chip key={o.value} label={o.label} active={value === o.value} onPress={() => onChange(value === o.value ? "" : o.value)} />
        ))}
      </View>
    </View>
  );
}

function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 16, marginTop: -4 }}>
      <AppText style={{ flex: 1 }}>{label}</AppText>
      <Switch value={value} onValueChange={onChange} trackColor={{ true: colors.orange }} />
    </View>
  );
}
