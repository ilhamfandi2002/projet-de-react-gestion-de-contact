import { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import * as Contacts from 'expo-contacts';

interface IContact {
  id: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  phoneNumbers?: { number: string }[];
  emails?: { email: string }[];
}

const ContactsManager = () => {
  const [contacts, setContacts] = useState<IContact[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);

  useEffect(() => {
    checkPermission();
  }, []);

  const checkPermission = async () => {
    const { status } = await Contacts.getPermissionsAsync();
    setHasPermission(status === 'granted');
  };

  const requestPermission = async () => {
    const { status } = await Contacts.requestPermissionsAsync();
    if (status === 'granted') {
      setHasPermission(true);
      loadContacts();
    } else {
      Alert.alert(
        'Permission refusée',
        "Impossible d'accéder aux contacts sans autorisation."
      );
    }
  };

  const loadContacts = async () => {
    if (!hasPermission) return;

    setLoading(true);
    try {
      const response = await Contacts.getContactsAsync({
  fields: [
    Contacts.Fields.PhoneNumbers,
    Contacts.Fields.Emails,
  ],
});

      setContacts(response.data as IContact[]);
    } catch (error) {
      console.error(error);
      Alert.alert('Erreur', 'Impossible de charger les contacts');
    } finally {
      setLoading(false);
    }
  };

  const renderContact = ({ item }: { item: IContact }) => (
    <TouchableOpacity
      style={styles.contactItem}
      onPress={() => showContactDetails(item)}
    >
      <Text style={styles.contactName}>
        {item.name || 'Sans nom'}
      </Text>

      {item.phoneNumbers?.[0] && (
        <Text style={styles.contactPhone}>
          {item.phoneNumbers[0].number}
        </Text>
      )}

      {item.emails?.[0] && (
        <Text style={styles.contactEmail}>
          {item.emails[0].email}
        </Text>
      )}
    </TouchableOpacity>
  );

  const showContactDetails = (contact: IContact) => {
    const phones =
      contact.phoneNumbers?.map(p => p.number).join(', ') || 'Aucun';
    const emails =
      contact.emails?.map(e => e.email).join(', ') || 'Aucun';

    Alert.alert(
      contact.name || 'Détails du contact',
      `Téléphone : ${phones}\nEmail : ${emails}`
    );
  };

  if (hasPermission === false) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>
          Cette application a besoin d'accéder à vos contacts
        </Text>
        <TouchableOpacity style={styles.button} onPress={requestPermission}>
          <Text style={styles.buttonText}>Autoriser</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.button}
        onPress={loadContacts}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading ? 'Chargement...' : 'Charger les contacts'}
        </Text>
      </TouchableOpacity>

      <Text style={styles.contactCount}>
        {contacts.length} contacts
      </Text>

      <FlatList
        data={contacts}
        keyExtractor={(item) => item.id}
        renderItem={renderContact}
        ListEmptyComponent={
          !loading ? (
            <Text style={styles.emptyText}>Aucun contact trouvé</Text>
          ) : null
        }
      />
    </View>
  );
};

export default ContactsManager;
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f5f5f5',
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
  },
  buttonText: {
    color: '#fff',
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '600',
  },
  contactName: {
    fontSize: 18,
    fontWeight: '600',
  },
  contactPhone: {
    color: '#007AFF',
  },
  contactEmail: {
    color: '#666',
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 30,
    color: '#666',
  },
  contactCount: {
    marginBottom: 10,
    fontSize: 16,
  },
  contactItem: {
  backgroundColor: '#ffffff',
  padding: 16,
  borderRadius: 8,
  marginBottom: 10,
  elevation: 2, // Android shadow
 },
 message: {
  fontSize: 16,
  textAlign: 'center',
  marginBottom: 20,
  color: '#333',
},


});
