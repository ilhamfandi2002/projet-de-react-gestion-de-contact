import React from "react";
import { StyleSheet, StatusBar, View } from "react-native";
import ContactsManager from "./components/ContactsManager"; // chemin selon ton projet

export default function App() {
  return (
    <View style={styles.container}>
      {/* Composant principal */}
      <ContactsManager />

      {/* StatusBar */}
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
});
