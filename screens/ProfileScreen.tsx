import React, { useState, useEffect } from "react";
import { View, StyleSheet, Pressable, Alert, Platform, ActivityIndicator } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useNavigation } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import { RootStackParamList } from "@/navigation/RootNavigator";
import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { Card } from "@/components/Card";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import ScreenKeyboardAwareScrollView from "@/components/ScreenKeyboardAwareScrollView";

type ProfileScreenNavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function ProfileScreen() {
  const navigation = useNavigation<ProfileScreenNavigationProp>();
  const { theme } = useTheme();
  const { user, logout, updateProfile, isLoading } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [company, setCompany] = useState(user?.company || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [address, setAddress] = useState(user?.address || "");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setCompany(user.company || "");
      setPhone(user.phone || "");
      setAddress(user.address || "");
    }
  }, [user]);

  const handleSave = async () => {
    setSaving(true);
    const success = await updateProfile({ name, company, phone, address });
    setSaving(false);
    
    if (success) {
      if (Platform.OS === 'web') {
        window.alert('Profile updated successfully');
      } else {
        Alert.alert("Success", "Profile updated successfully");
      }
    } else {
      if (Platform.OS === 'web') {
        window.alert('Failed to update profile');
      } else {
        Alert.alert("Error", "Failed to update profile");
      }
    }
  };

  const handleLogout = async () => {
    const doLogout = async () => {
      await logout();
    };

    if (Platform.OS === 'web') {
      if (window.confirm('Are you sure you want to logout?')) {
        await doLogout();
      }
    } else {
      Alert.alert("Logout", "Are you sure you want to logout?", [
        { text: "Cancel", style: "cancel" },
        {
          text: "Logout",
          style: "destructive",
          onPress: doLogout,
        },
      ]);
    }
  };

  return (
    <ScreenKeyboardAwareScrollView>
      <View style={styles.container}>
        <View style={styles.header}>
          <View
            style={[
              styles.avatarContainer,
              { backgroundColor: theme.backgroundSecondary },
            ]}
          >
            <Feather name="user" size={48} color={theme.text} />
          </View>
          <ThemedText style={styles.email}>{user?.email}</ThemedText>
          <View style={[styles.roleBadge, { backgroundColor: user?.role === 'admin' ? theme.primary : theme.secondary }]}>
            <ThemedText style={styles.roleText}>
              {user?.role === 'admin' ? 'Administrator' : 'Wholesaler'}
            </ThemedText>
          </View>
        </View>

        <Card style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Personal Information</ThemedText>
          <Input label="Full Name" value={name} onChangeText={setName} />
          {user?.role === 'wholesaler' ? (
            <>
              <Input label="Company Name" value={company} onChangeText={setCompany} />
              <Input
                label="Phone"
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
              />
              <Input
                label="Address"
                value={address}
                onChangeText={setAddress}
                multiline
                numberOfLines={3}
                style={styles.textArea}
              />
            </>
          ) : null}
          <Button 
            title={saving ? "Saving..." : "Save Changes"} 
            onPress={handleSave}
            disabled={saving || isLoading}
          />
          {saving ? (
            <ActivityIndicator size="small" color={theme.primary} style={styles.loader} />
          ) : null}
        </Card>

        <Card style={styles.section}>
          <ThemedText style={styles.sectionTitle}>App Preferences</ThemedText>
          <Pressable style={styles.preferenceRow}>
            <View style={styles.preferenceLeft}>
              <Feather name="bell" size={20} color={theme.text} />
              <ThemedText style={styles.preferenceText}>
                Push Notifications
              </ThemedText>
            </View>
            <Feather name="chevron-right" size={20} color={theme.text} />
          </Pressable>
          <Pressable style={styles.preferenceRow}>
            <View style={styles.preferenceLeft}>
              <Feather name="globe" size={20} color={theme.text} />
              <ThemedText style={styles.preferenceText}>Language</ThemedText>
            </View>
            <ThemedText style={styles.preferenceValue}>English</ThemedText>
          </Pressable>
        </Card>

        <Pressable
          onPress={handleLogout}
          style={[styles.logoutButton, { backgroundColor: theme.danger }]}
        >
          <Feather name="log-out" size={20} color="#FFFFFF" />
          <ThemedText style={styles.logoutText}>Logout</ThemedText>
        </Pressable>
      </View>
    </ScreenKeyboardAwareScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.lg,
    gap: Spacing.lg,
  },
  header: {
    alignItems: "center",
    paddingVertical: Spacing["2xl"],
  },
  avatarContainer: {
    width: 100,
    height: 100,
    borderRadius: BorderRadius.full,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  email: {
    fontSize: 16,
    fontWeight: "500",
    marginBottom: Spacing.sm,
  },
  roleBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  roleText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
  },
  section: {
    padding: Spacing.lg,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: Spacing.md,
  },
  textArea: {
    height: 80,
    textAlignVertical: "top",
    paddingTop: Spacing.md,
  },
  loader: {
    marginTop: Spacing.md,
  },
  preferenceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: Spacing.md,
  },
  preferenceLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  preferenceText: {
    fontSize: 14,
  },
  preferenceValue: {
    fontSize: 14,
  },
  logoutButton: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: Spacing.sm,
    height: 52,
    borderRadius: BorderRadius.sm,
  },
  logoutText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
});
