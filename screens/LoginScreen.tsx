import React, { useState, useEffect } from "react";
import { View, StyleSheet, Image, Alert, ActivityIndicator } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useNavigation } from "@react-navigation/native";
import { RootStackParamList } from "@/navigation/RootNavigator";
import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/hooks/useTheme";
import { Spacing } from "@/constants/theme";
import ScreenKeyboardAwareScrollView from "@/components/ScreenKeyboardAwareScrollView";

type LoginScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, "Login">;

const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
};

export default function LoginScreen() {
  const navigation = useNavigation<LoginScreenNavigationProp>();
  const { login, isLoading, error, clearError } = useAuth();
  const { theme } = useTheme();
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState("");
  const [localLoading, setLocalLoading] = useState(false);

  useEffect(() => {
    if (error) {
      Alert.alert("Error", error);
      clearError();
    }
  }, [error]);

  const validateEmail = (value: string) => {
    setEmail(value);
    if (value.length > 0 && !isValidEmail(value)) {
      setEmailError("Please enter a valid email address");
    } else {
      setEmailError("");
    }
  };

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Please enter email and password");
      return;
    }
    if (!isValidEmail(email)) {
      Alert.alert("Invalid Email", "Please enter a valid email address");
      return;
    }
    
    setLocalLoading(true);
    const success = await login(email, password);
    setLocalLoading(false);
    
    if (!success) {
      Alert.alert("Login Failed", "Invalid email or password. Please check your credentials and try again.");
    }
  };

  const showLoading = isLoading || localLoading;

  return (
    <ScreenKeyboardAwareScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Image
          source={require("@/assets/images/icon.png")}
          style={styles.logo}
        />
        <ThemedText style={styles.title}>B2B Orders</ThemedText>
        <ThemedText style={styles.subtitle}>
          Plastic Products Order Management
        </ThemedText>
      </View>

      <View style={styles.form}>
        <ThemedText style={styles.formTitle}>Sign In</ThemedText>
        <ThemedText style={[styles.formSubtitle, { color: theme.text }]}>
          Enter your credentials to access your account
        </ThemedText>

        <Input
          label="Email"
          value={email}
          onChangeText={validateEmail}
          placeholder="your@email.com"
          keyboardType="email-address"
          autoCapitalize="none"
          error={emailError}
        />

        <Input
          label="Password"
          value={password}
          onChangeText={setPassword}
          placeholder="Enter password"
          secureTextEntry
        />

        <Button 
          title={showLoading ? "Signing in..." : "Sign In"}
          onPress={handleLogin}
          disabled={showLoading}
        />

        {showLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color={theme.primary} />
          </View>
        ) : null}
      </View>

      <View style={styles.footer}>
        <ThemedText style={[styles.footerText, { color: theme.text }]}>
          Contact your administrator if you need an account
        </ThemedText>
      </View>
    </ScreenKeyboardAwareScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingHorizontal: Spacing["2xl"],
    justifyContent: "center",
    paddingVertical: Spacing["2xl"],
  },
  header: {
    alignItems: "center",
    marginBottom: Spacing["3xl"],
  },
  logo: {
    width: 80,
    height: 80,
    marginBottom: Spacing.md,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: Spacing.xs,
  },
  subtitle: {
    fontSize: 14,
    textAlign: "center",
  },
  form: {
    marginBottom: Spacing["2xl"],
  },
  formTitle: {
    fontSize: 20,
    fontWeight: "600",
    marginBottom: Spacing.xs,
    textAlign: "center",
  },
  formSubtitle: {
    fontSize: 14,
    textAlign: "center",
    marginBottom: Spacing.xl,
  },
  loadingContainer: {
    marginTop: Spacing.md,
    alignItems: "center",
  },
  footer: {
    alignItems: "center",
  },
  footerText: {
    fontSize: 13,
    textAlign: "center",
  },
});
