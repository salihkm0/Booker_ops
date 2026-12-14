import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import {
  API_HEALTH_PATH,
  type ApiEnvelope,
  type HealthPayload,
} from "@booker-ops/contracts";
import { resolveMobileApiUrl } from "./src/config";

const sections = [
  {
    title: "Financial Reports & Vault",
    detail: "Download filings, certificates and upload requested renewal documents.",
  },
  {
    title: "Work Status & Requests",
    detail: "Track active Work Numbers, respond to firm requests and message your team.",
  },
];

export default function App() {
  const apiUrl = resolveMobileApiUrl();
  const [healthText, setHealthText] = useState("Not checked yet");
  const [checking, setChecking] = useState(false);

  async function checkApi() {
    setChecking(true);
    try {
      const response = await fetch(`${apiUrl}${API_HEALTH_PATH}`);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const payload = (await response.json()) as ApiEnvelope<HealthPayload>;
      setHealthText(`Connected (${payload.data.service}: ${payload.data.status})`);
    } catch (error) {
      setHealthText(error instanceof Error ? error.message : "API unreachable");
    } finally {
      setChecking(false);
    }
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea}>
        <StatusBar style="dark" />
        <ScrollView contentContainerStyle={styles.container}>
          <View style={styles.header}>
            <View style={styles.mark}>
              <Text style={styles.markText}>BO</Text>
            </View>
            <View>
              <Text style={styles.brand}>Booker Ops Client</Text>
              <Text style={styles.subtitle}>Android & iOS Client Portal</Text>
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.eyebrow}>Mobile Foundation</Text>
            <Text style={styles.title}>Client Portal Workspace</Text>
            <Text style={styles.body}>
              Dedicated React Native and Expo application for Booker Ops clients.
              Authentication, Customer ID scoping, notifications and document workflows
              will connect to the shared NestJS API.
            </Text>

            {sections.map((section) => (
              <View key={section.title} style={styles.sectionBox}>
                <Text style={styles.sectionTitle}>{section.title}</Text>
                <Text style={styles.sectionDetail}>{section.detail}</Text>
              </View>
            ))}

            <View style={styles.apiBox}>
              <Text style={styles.apiLabel}>Configured API URL</Text>
              <Text style={styles.apiValue}>{apiUrl}</Text>
              <Pressable
                disabled={checking}
                onPress={() => void checkApi()}
                style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
              >
                <Text style={styles.buttonText}>
                  {checking ? "Checking API..." : "Check API health"}
                </Text>
              </Pressable>
              <Text style={styles.healthStatus}>{healthText}</Text>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#f4f7f6",
  },
  container: {
    padding: 20,
    gap: 20,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  mark: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "#0d6e58",
    alignItems: "center",
    justifyContent: "center",
  },
  markText: {
    color: "#ffffff",
    fontWeight: "800",
    fontSize: 14,
  },
  brand: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0f172a",
  },
  subtitle: {
    fontSize: 13,
    color: "#475569",
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#cfe0d9",
    padding: 20,
    gap: 12,
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1,
    textTransform: "uppercase",
    color: "#0d6e58",
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#0f172a",
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    color: "#475569",
  },
  sectionBox: {
    backgroundColor: "#ebf2ef",
    borderRadius: 10,
    padding: 14,
    gap: 4,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#0f172a",
  },
  sectionDetail: {
    fontSize: 13,
    lineHeight: 19,
    color: "#475569",
  },
  apiBox: {
    marginTop: 6,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: "#cfe0d9",
    gap: 8,
  },
  apiLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#475569",
  },
  apiValue: {
    fontSize: 13,
    fontWeight: "600",
    color: "#0f172a",
  },
  button: {
    alignSelf: "flex-start",
    backgroundColor: "#0d6e58",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 4,
  },
  buttonPressed: {
    opacity: 0.85,
  },
  buttonText: {
    color: "#ffffff",
    fontWeight: "600",
    fontSize: 13,
  },
  healthStatus: {
    fontSize: 13,
    color: "#475569",
  },
});
