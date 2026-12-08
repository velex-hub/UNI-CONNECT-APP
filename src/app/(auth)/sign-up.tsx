import { useSignUp } from "@clerk/expo";
import { router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppText, Button, StackHeader, TextField } from "@/components/ui";
import { colors, gutter } from "@/theme";

const message = (e: unknown, fallback: string) => (e instanceof Error ? e.message : fallback);

/** Plain names for fields Clerk may require (see signUp.missingFields). */
const FIELD_NAMES: Record<string, string> = {
  username: "a username",
  phone_number: "a phone number",
  first_name: "a first name",
  last_name: "a last name",
  password: "a password",
  legal_accepted: "accepting the terms",
};

export default function SignUpScreen() {
  const { signUp, fetchStatus } = useSignUp();
  const [step, setStep] = useState<"details" | "verify">("details");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const busy = fetchStatus === "fetching";

  const handleCreate = async () => {
    setError("");
    if (!firstName.trim() || !email.trim() || password.length < 8) {
      setError("Please add your name, email and a password of at least 8 characters.");
      return;
    }
    try {
      // Always start a clean attempt: an old, abandoned one can linger on the
      // phone and Clerk rejects it ("No sign up attempt was found").
      await signUp.reset();
      const details = { firstName: firstName.trim(), lastName: lastName.trim(), emailAddress: email.trim(), password };
      let { error: e } = await signUp.password(details);
      if (e && /no sign up attempt was found/i.test(e.message)) {
        await signUp.reset();
        ({ error: e } = await signUp.password(details));
      }
      if (e) return setError(e.message);
      const { error: e2 } = await signUp.verifications.sendEmailCode();
      if (e2) return setError(e2.message);
      setStep("verify");
    } catch (e) {
      setError(message(e, "Unable to create your account. Please try again."));
    }
  };

  // On success Clerk activates the session and the app moves on by itself.
  const handleVerify = async () => {
    setError("");
    try {
      const { error: e } = await signUp.verifications.verifyEmailCode({ code: code.trim() });
      // A second tap after a successful check is fine: carry on to finish the account.
      if (e && !/already been verified/i.test(e.message)) return setError(e.message);
      if (__DEV__) {
        console.log("[sign-up]", JSON.stringify({ status: signUp.status, missing: signUp.missingFields, unverified: signUp.unverifiedFields }));
      }
      if (signUp.status !== "complete") {
        const missing = signUp.missingFields.map((f) => FIELD_NAMES[f] ?? f.replace(/_/g, " "));
        setError(
          missing.length
            ? `Your email is verified, but Clerk also requires ${missing.join(" and ")}. Turn this off in the Clerk dashboard (User & authentication), then try again.`
            : "Your email is verified, but the account isn't complete yet. Please try again.",
        );
        return;
      }
      const { error: e2 } = await signUp.finalize();
      if (e2) setError(e2.message);
    } catch (e) {
      setError(message(e, "Unable to verify your email. Please try again."));
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <StackHeader title="" />
        <ScrollView contentContainerStyle={{ paddingHorizontal: gutter, paddingBottom: 32 }} keyboardShouldPersistTaps="handled">
          <AppText weight="bold" style={{ fontSize: 28, marginTop: 8 }}>
            {step === "details" ? "Create your account" : "Check your email"}
          </AppText>
          <AppText style={{ color: colors.muted, marginBottom: 24 }}>
            {step === "details" ? "Join students across Kenya on Campus Connect." : `We sent a code to ${email.trim()}.`}
          </AppText>
          {error ? <AppText style={{ color: colors.error, marginBottom: 12 }}>{error}</AppText> : null}

          {step === "details" ? (
            <>
              <TextField label="First name" value={firstName} onChangeText={setFirstName} autoComplete="given-name" editable={!busy} />
              <TextField label="Last name" value={lastName} onChangeText={setLastName} autoComplete="family-name" editable={!busy} />
              <TextField
                label="Email address"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                editable={!busy}
              />
              <TextField
                label="Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoCapitalize="none"
                autoComplete="new-password"
                hint="At least 8 characters."
                editable={!busy}
              />
              <Button title="Create account" onPress={handleCreate} loading={busy} />
              <Pressable onPress={() => router.replace("/sign-in")} style={{ marginTop: 20, alignItems: "center" }}>
                <AppText style={{ color: colors.muted }}>
                  Already have an account? <AppText weight="semibold" style={{ color: colors.orange }}>Sign in</AppText>
                </AppText>
              </Pressable>
            </>
          ) : (
            <>
              <TextField label="Code" value={code} onChangeText={setCode} keyboardType="number-pad" placeholder="6-digit code" />
              <Button title="Verify and continue" onPress={handleVerify} loading={busy} />
              <Pressable onPress={() => { void signUp.reset(); setError(""); setStep("details"); }} style={{ marginTop: 20, alignItems: "center" }}>
                <AppText weight="medium" style={{ color: colors.orange }}>Change email</AppText>
              </Pressable>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
