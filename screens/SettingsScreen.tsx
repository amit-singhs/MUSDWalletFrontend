import React, { useState } from "react";
import { View, StyleSheet } from "react-native";
import { ScreenScrollView } from "@/components/ScreenScrollView";
import { ProfileHeader } from "@/components/ProfileHeader";
import { SettingsSection, SettingItem } from "@/components/SettingsSection";
import { Spacing } from "@/constants/theme";

export default function SettingsScreen() {
  const [viewMode, setViewMode] = useState<"beginner" | "advanced">("beginner");
  const [savingsMode, setSavingsMode] = useState(false);
  const [autoNFTReceipts, setAutoNFTReceipts] = useState(true);
  const [showBCH, setShowBCH] = useState(false);

  return (
    <ScreenScrollView>
      <View style={styles.container}>
        <ProfileHeader name="MUSD User" onPress={() => {}} />

        <SettingsSection title="Display Mode">
          <SettingItem
            label="Beginner Mode"
            type="toggle"
            toggleValue={viewMode === "beginner"}
            onToggle={(value) => setViewMode(value ? "beginner" : "advanced")}
            icon="eye"
          />
          <SettingItem
            label="Advanced Mode (Show BCH)"
            type="toggle"
            toggleValue={viewMode === "advanced"}
            onToggle={(value) => setViewMode(value ? "advanced" : "beginner")}
            icon="eye-off"
          />
        </SettingsSection>

        <SettingsSection title="Features">
          <SettingItem
            label="Savings Mode"
            type="toggle"
            toggleValue={savingsMode}
            onToggle={setSavingsMode}
            icon="trending-up"
          />
          <SettingItem
            label="Auto NFT Receipts"
            type="toggle"
            toggleValue={autoNFTReceipts}
            onToggle={setAutoNFTReceipts}
            icon="file-text"
          />
          {viewMode === "advanced" && (
            <SettingItem
              label="Show BCH Balance"
              type="toggle"
              toggleValue={showBCH}
              onToggle={setShowBCH}
              icon="database"
            />
          )}
        </SettingsSection>

        <SettingsSection title="Privacy">
          <SettingItem
            label="Reusable Addresses"
            type="info"
            value="Enabled"
            icon="shield"
          />
          <SettingItem
            label="Privacy Enhancement (SRPA)"
            type="info"
            value="Active"
            icon="lock"
          />
        </SettingsSection>

        <SettingsSection title="About">
          <SettingItem
            label="Version"
            type="info"
            value="1.0.0"
            icon="info"
          />
          <SettingItem
            label="Learn More"
            type="navigation"
            icon="help-circle"
            onPress={() => {}}
          />
          <SettingItem
            label="Privacy Policy"
            type="navigation"
            icon="file"
            onPress={() => {}}
          />
          <SettingItem
            label="Terms of Service"
            type="navigation"
            icon="file-text"
            onPress={() => {}}
          />
        </SettingsSection>
      </View>
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.lg,
  },
});
