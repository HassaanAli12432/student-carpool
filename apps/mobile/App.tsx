import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import * as SecureStore from "expo-secure-store";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { SafeAreaView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { getCurrentUser, sendOtp, updateProfile, verifyOtp } from "./src/api";

const queryClient = new QueryClient();
type Gender = "MALE" | "FEMALE" | "OTHER" | "PREFER_NOT_TO_SAY";

export default function App() {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [universityId, setUniversityId] = useState("");
  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [gender, setGender] = useState<Gender | null>(null);
  const [step, setStep] = useState<"email" | "otp" | "profile" | "authenticated">("email");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleSendOtp() {
    setError("");
    setBusy(true);
    try {
      await sendOtp(email.trim().toLowerCase());
      setStep("otp");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to send OTP");
    } finally {
      setBusy(false);
    }
  }

  async function handleVerifyOtp() {
    setError("");
    setBusy(true);
    try {
      const result = await verifyOtp(email.trim().toLowerCase(), code.trim());
      await SecureStore.setItemAsync("accessToken", result.accessToken);
      await SecureStore.setItemAsync("refreshToken", result.refreshToken);
      const user = await getCurrentUser(result.accessToken);
      setAccessToken(result.accessToken);
      setUniversityId(user.universityId ?? result.user.universityId ?? "");
      setFullName(user.fullName ?? "");
      setPhoneNumber(user.phoneNumber ?? "");
      setGender(user.gender);
      setStep("profile");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to verify OTP");
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveProfile() {
    if (!gender || !universityId) {
      setError("Please select your gender before continuing.");
      return;
    }

    setError("");
    setBusy(true);
    try {
      await updateProfile(accessToken, {
        fullName: fullName.trim(),
        ...(phoneNumber.trim() ? { phoneNumber: phoneNumber.trim() } : {}),
        gender,
        universityId
      });
      setStep("authenticated");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to save profile");
    } finally {
      setBusy(false);
    }
  }

  return (
    <QueryClientProvider client={queryClient}>
      <SafeAreaView style={styles.screen}>
        <StatusBar style="dark" />
        <View style={styles.header}>
          <Text style={styles.eyebrow}>COMSATS Lahore MVP</Text>
          <Text style={styles.title}>Carpool Campus</Text>
          <Text style={styles.subtitle}>Find verified students and faculty sharing your daily route.</Text>
        </View>

        <View style={styles.panel}>
          {step === "authenticated" ? (
            <>
              <Text style={styles.successTitle}>Profile saved</Text>
              <Text style={styles.body}>Your profile is ready. Student or faculty verification is the next step.</Text>
            </>
          ) : step === "profile" ? (
            <>
              <Text style={styles.sectionTitle}>Complete your profile</Text>
              <Text style={styles.body}>Use the name and contact details you want other verified members to see.</Text>
              <Text style={styles.label}>Full name</Text>
              <TextInput autoCapitalize="words" onChangeText={setFullName} placeholder="Your full name" placeholderTextColor="#78909c" style={styles.input} value={fullName} />
              <Text style={styles.label}>Phone number (optional)</Text>
              <TextInput keyboardType="phone-pad" onChangeText={setPhoneNumber} placeholder="03XX XXXXXXX" placeholderTextColor="#78909c" style={styles.input} value={phoneNumber} />
              <Text style={styles.label}>Gender</Text>
              <View style={styles.genderRow}>
                {(["MALE", "FEMALE", "OTHER"] as const).map((option) => (
                  <TouchableOpacity key={option} onPress={() => setGender(option)} style={[styles.genderButton, gender === option && styles.selectedGender]}>
                    <Text style={[styles.genderText, gender === option && styles.selectedGenderText]}>{option === "MALE" ? "Male" : option === "FEMALE" ? "Female" : "Other"}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <TouchableOpacity disabled={busy} onPress={handleSaveProfile} style={[styles.button, busy && styles.disabledButton]}>
                <Text style={styles.buttonText}>{busy ? "Saving..." : "Save profile"}</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <Text style={styles.label}>{step === "email" ? "University email" : "Enter OTP"}</Text>
              {step === "email" ? (
                <TextInput autoCapitalize="none" autoCorrect={false} keyboardType="email-address" onChangeText={setEmail} placeholder="name@university.edu.pk" placeholderTextColor="#78909c" style={styles.input} value={email} />
              ) : (
                <TextInput autoFocus keyboardType="number-pad" maxLength={6} onChangeText={setCode} placeholder="123456" placeholderTextColor="#78909c" style={styles.input} value={code} />
              )}
              {error ? <Text style={styles.error}>{error}</Text> : null}
              <TouchableOpacity disabled={busy} onPress={step === "email" ? handleSendOtp : handleVerifyOtp} style={[styles.button, busy && styles.disabledButton]}>
                <Text style={styles.buttonText}>{busy ? "Please wait..." : step === "email" ? "Send OTP" : "Verify OTP"}</Text>
              </TouchableOpacity>
              {step === "otp" ? <TouchableOpacity onPress={() => { setStep("email"); setCode(""); setError(""); }}><Text style={styles.link}>Use a different email</Text></TouchableOpacity> : null}
            </>
          )}
          {step === "profile" && error ? <Text style={styles.error}>{error}</Text> : null}
        </View>
      </SafeAreaView>
    </QueryClientProvider>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f7faf9", padding: 24 },
  header: { marginTop: 64, marginBottom: 32 },
  eyebrow: { color: "#0f766e", fontSize: 13, fontWeight: "700", marginBottom: 10, textTransform: "uppercase" },
  title: { color: "#102a43", fontSize: 38, fontWeight: "800", marginBottom: 12 },
  subtitle: { color: "#486581", fontSize: 17, lineHeight: 24 },
  panel: { backgroundColor: "#ffffff", borderColor: "#d9e2ec", borderRadius: 8, borderWidth: 1, padding: 18 },
  sectionTitle: { color: "#102a43", fontSize: 22, fontWeight: "800", marginBottom: 8 },
  label: { color: "#243b53", fontSize: 14, fontWeight: "700", marginBottom: 8, marginTop: 12 },
  input: { borderColor: "#bcccdc", borderRadius: 6, borderWidth: 1, color: "#102a43", fontSize: 16, height: 48, marginBottom: 4, paddingHorizontal: 14 },
  genderRow: { flexDirection: "row", gap: 8, marginBottom: 18 },
  genderButton: { alignItems: "center", borderColor: "#bcccdc", borderRadius: 6, borderWidth: 1, flex: 1, height: 44, justifyContent: "center" },
  selectedGender: { backgroundColor: "#0f766e", borderColor: "#0f766e" },
  genderText: { color: "#243b53", fontSize: 13, fontWeight: "700" },
  selectedGenderText: { color: "#ffffff" },
  button: { alignItems: "center", backgroundColor: "#0f766e", borderRadius: 6, height: 48, justifyContent: "center" },
  disabledButton: { opacity: 0.6 },
  buttonText: { color: "#ffffff", fontSize: 16, fontWeight: "800" },
  error: { color: "#b42318", fontSize: 14, marginBottom: 12, marginTop: 12 },
  link: { color: "#0f766e", fontSize: 14, fontWeight: "700", marginTop: 18, textAlign: "center" },
  successTitle: { color: "#102a43", fontSize: 22, fontWeight: "800", marginBottom: 8 },
  body: { color: "#486581", fontSize: 16, lineHeight: 23 }
});
