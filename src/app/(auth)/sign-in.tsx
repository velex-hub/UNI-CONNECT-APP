import { useSignIn } from "@clerk/expo";
import { router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppText, Button, StackHeader, TextField } from "@/components/ui";
import { colors, gutter } from "@/theme";

type Step = "credentials" | "forgotEmail" | "forgotCode" | "resetPassword";

const message = (e: unknown, fallback: string) => (e instanceof Error ? e.message : fallback);

export default function SignInScreen() {
  const { signIn, fetchStatus } = useSignIn();
  const [step, setStep] = useState<Step>("credentials");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState("");
  const busy = fetchStatus === "fetching";

  // On success Clerk activates the session and the app moves on by itself.
  const finish = async () => {
    if (signIn.status === "complete") {
      const { error: e } = await signIn.finalize();
      if (e) setError(e.message);
    } else if (signIn.status === "needs_second_factor") {
      setError("This account needs an extra verification step. Please use another sign-in method.");
    }
  };

  const run = (fn: () => Promise<void>, fallback: string) => async () => {
    setError("");
    try {
      await fn();
    } catch (e) {
      setError(message(e, fallback));
    }
  };

  const handleSignIn = run(async () => {
    const { error: e } = await signIn.password({ emailAddress: email.trim(), password });
    if (e) return setError(e.message);
    await finish();
  }, "Unable to sign in. Please try again.");

  const handleSendCode = run(async () => {
    const { error: e } = await signIn.create({ identifier: email.trim() });
    if (e) return setError(e.message);
    const { error: e2 } = await signIn.resetPasswordEmailCode.sendCode();
    if (e2) return setError(e2.message);
    setStep("forgotCode");
  }, "Unable to send a code. Please try again.");

  const handleVerifyCode = run(async () => {
    const { error: e } = await signIn.resetPasswordEmailCode.verifyCode({ code: code.trim() });
    if (e) return setError(e.message);
    setStep("resetPassword");
  }, "Unable to verify the code. Please try again.");

  const handleReset = run(async () => {
    const { error: e } = await signIn.resetPasswordEmailCode.submitPassword({ password: newPassword });
    if (e) return setError(e.message);
    await finish();
  }, "Unable to reset the password. Please try again.");

  const back = () => {
    setError("");
    if (step === "resetPassword") setStep("forgotCode");
    else if (step === "forgotCode") setStep("forgotEmail");
    else if (step === "forgotEmail") setStep("credentials");
    else if (router.canGoBack()) router.back();
    else router.replace("/welcome");
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <StackHeader onBack={back} />
        <ScrollView contentContainerStyle={{ paddingHorizontal: gutter, paddingBottom: 32 }} keyboardShouldPersistTaps="handled">
          <AppText weight="bold" style={{ fontSize: 28, marginTop: 8 }}>
            {step === "credentials" ? "Welcome back" : "Reset password"}
          </AppText>
          <AppText style={{ color: colors.muted, marginBottom: 24 }}>
            {
              {
                credentials: "Sign in to Campus Connect.",
                forgotEmail: "We'll email you a code.",
                forgotCode: `Enter the code sent to ${email.trim()}.`,
                resetPassword: "Choose a new password.",
              }[step]
            }
          </AppText>
          {error ? <AppText style={{ color: colors.error, marginBottom: 12 }}>{error}</AppText> : null}

          {step === "credentials" || step === "forgotEmail" ? (
            <TextField
              label="Email address"
              value={email}
              onChangeText={setEmail}
              placeholder="you@students.uonbi.ac.ke"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              editable={!busy}
            />
          ) : null}

          {step === "credentials" ? (
            <>
              <TextField
                label="Password"
                value={password}
                onChangeText={setPassword}
                placeholder="Your password"
                secureTextEntry
                autoCapitalize="none"
                autoComplete="current-password"
                editable={!busy}
                onSubmitEditing={handleSignIn}
              />
              <Pressable onPress={() => setStep("forgotEmail")} style={{ alignSelf: "flex-end", marginBottom: 24 }}>
                <AppText weight="medium" style={{ color: colors.orange }}>Forgot password?</AppText>
              </Pressable>
              <Button title="Sign in" onPress={handleSignIn} loading={busy} />
              <Pressable onPress={() => router.replace("/sign-up")} style={{ marginTop: 20, alignItems: "center" }}>
                <AppText style={{ color: colors.muted }}>
                  New here? <AppText weight="semibold" style={{ color: colors.orange }}>Create an account</AppText>
                </AppText>
              </Pressable>
            </>
          ) : null}

          {step === "forgotEmail" ? <Button title="Send code" onPress={handleSendCode} loading={busy} /> : null}

          {step === "forgotCode" ? (
            <>
              <TextField label="Code" value={code} onChangeText={setCode} keyboardType="number-pad" placeholder="6-digit code" />
              <Button title="Continue" onPress={handleVerifyCode} loading={busy} />
            </>
          ) : null}

          {step === "resetPassword" ? (
            <>
              <TextField label="New password" value={newPassword} onChangeText={setNewPassword} secureTextEntry autoCapitalize="none" />
              <Button title="Save and sign in" onPress={handleReset} loading={busy} />
            </>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
