
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { supabase } from '../lib/supabase';

export default function DashboardScreen({ navigation }) {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState('User');

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    const { data: { user } } = await supabase.auth.getUser();

    if (user) {
      setUserName(user.user_metadata?.full_name || 'User');
    }

    const { data, error } = await supabase
      .from('services')
      .select('*')
      .eq('is_active', true)
      .order('name');

    if (error) {
      Alert.alert('Error', error.message);
    } else {
      setServices(data || []);
    }

    setLoading(false);
  };

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      Alert.alert('Logout Failed', error.message);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Welcome,</Text>
          <Text style={styles.name}>{userName}!</Text>
        </View>

        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
        >
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.heading}>Appointment Booking</Text>
      <Text style={styles.description}>
        Manage your appointments easily.
      </Text>

      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => navigation.navigate('AppointmentList')}
        >
          <Text style={styles.actionText}>My Appointments</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => navigation.navigate('AppointmentForm')}
        >
          <Text style={styles.actionText}>Book Appointment</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => navigation.navigate('Profile')}
        >
          <Text style={styles.actionText}>My Profile</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>Available Services</Text>

      {loading ? (
        <ActivityIndicator size="large" color="#1E3A5F" />
      ) : services.length === 0 ? (
        <Text style={styles.emptyText}>No available services.</Text>
      ) : (
        services.map((service) => (
          <View key={service.id} style={styles.serviceCard}>
            <Text style={styles.serviceName}>{service.name}</Text>
            <Text style={styles.serviceDescription}>
              {service.description}
            </Text>
            <Text style={styles.serviceDetails}>
              {service.duration_minutes} minutes · ₱
              {Number(service.price).toFixed(2)}
            </Text>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 22,
    backgroundColor: '#F5F7FA',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 30,
  },
  greeting: {
    color: '#666',
    fontSize: 15,
  },
  name: {
    color: '#1E3A5F',
    fontSize: 22,
    fontWeight: 'bold',
  },
  logoutButton: {
    backgroundColor: '#D9534F',
    padding: 10,
    borderRadius: 8,
  },
  logoutText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  heading: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#1E3A5F',
  },
  description: {
    color: '#666',
    marginTop: 5,
    marginBottom: 25,
  },
  actions: {
    gap: 12,
    marginBottom: 30,
  },
  actionButton: {
    backgroundColor: '#1E3A5F',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
  },
  actionText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1E3A5F',
    marginBottom: 15,
  },
  serviceCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  serviceName: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#1E3A5F',
  },
  serviceDescription: {
    color: '#666',
    marginTop: 5,
  },
  serviceDetails: {
    color: '#333',
    marginTop: 8,
    fontWeight: 'bold',
  },
  emptyText: {
    color: '#666',
    textAlign: 'center',
    marginTop: 15,
  },
});
