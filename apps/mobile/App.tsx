import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

const queryClient = new QueryClient();

export default function App() {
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
          <Text style={styles.label}>University email</Text>
          <TextInput
            autoCapitalize="none"
            keyboardType="email-address"
            placeholder="name@university.edu.pk"
            placeholderTextColor="#78909c"
            style={styles.input}
          />
          <TouchableOpacity style={styles.button}>
            <Text style={styles.buttonText}>Send OTP</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </QueryClientProvider>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#f7faf9",
    padding: 24
  },
  header: {
    marginTop: 64,
    marginBottom: 32
  },
  eyebrow: {
    color: "#0f766e",
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 10,
    textTransform: "uppercase"
  },
  title: {
    color: "#102a43",
    fontSize: 38,
    fontWeight: "800",
    marginBottom: 12
  },
  subtitle: {
    color: "#486581",
    fontSize: 17,
    lineHeight: 24
  },
  panel: {
    backgroundColor: "#ffffff",
    borderColor: "#d9e2ec",
    borderRadius: 8,
    borderWidth: 1,
    padding: 18
  },
  label: {
    color: "#243b53",
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 8
  },
  input: {
    borderColor: "#bcccdc",
    borderRadius: 6,
    borderWidth: 1,
    color: "#102a43",
    fontSize: 16,
    height: 48,
    marginBottom: 14,
    paddingHorizontal: 14
  },
  button: {
    alignItems: "center",
    backgroundColor: "#0f766e",
    borderRadius: 6,
    height: 48,
    justifyContent: "center"
  },
  buttonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "800"
  }
});
