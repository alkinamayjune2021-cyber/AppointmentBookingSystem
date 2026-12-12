
import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { supabase } from '../lib/supabase';

export default function AppointmentListScreen({ navigation }) {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadAppointments = async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from('appointments')
      .select('*, services(name, price, duration_minutes)')
      .order('appointment_date', { ascending: false });

    if (error) {
      Alert.alert('Error', error.message);
    } else {
      setAppointments(data || []);
    }

    setLoading(false);
  };

  useFocusEffect(
    useCallback(() => {
      loadAppointments();
    }, [])
  );

  const cancelAppointment = (id) => {
    Alert.alert(
      'Cancel Appointment',
      'Are you sure you want to cancel this appointment?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: async () => {
            const { error } = await supabase
              .from('appointments')
              .update({ status: 'Cancelled' })
              .eq('id', id);

            if (error) {
              Alert.alert('Error', error.message);
            } else {
              Alert.alert('Success', 'Appointment cancelled.');
              loadAppointments();
            }
          },
        },
      ]
    );
  };

  const renderAppointment = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.serviceName}>
        {item.services?.name || 'Service'}
      </Text>

      <Text style={styles.details}>
        Date: {item.appointment_date}
      </Text>

      <Text style={styles.details}>
        Time: {item.appointment_time}
      </Text>

      <Text style={styles.status}>
        Status: {item.status}
      </Text>

      <View style={styles.buttons}>
        <TouchableOpacity
          style={styles.viewButton}
          onPress={() =>
            navigation.navigate('AppointmentDetails', {
              appointmentId: item.id,
            })
          }
        >
          <Text style={styles.buttonText}>View Details</Text>
        </TouchableOpacity>

        {['Pending', 'Confirmed'].includes(item.status) && (
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => cancelAppointment(item.id)}
          >
            <Text style={styles.buttonText}>Cancel</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Appointments</Text>

      <TouchableOpacity
        style={styles.addButton}
        onPress={() => navigation.navigate('AppointmentForm')}
      >
        <Text style={styles.buttonText}>+ Book Appointment</Text>
      </TouchableOpacity>

      {loading ? (
        <ActivityIndicator size="large" color="#1E3A5F" />
      ) : (
        <FlatList
          data={appointments}
          keyExtractor={(item) => item.id}
          renderItem={renderAppointment}
          ListEmptyComponent={
            <Text style={styles.emptyText}>
              You have no appointments yet.
            </Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#F5F7FA',
  },
  title: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#1E3A5F',
    marginBottom: 20,
  },
  addButton: {
    backgroundColor: '#1E3A5F',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 20,
  },
  card: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 10,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  serviceName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E3A5F',
    marginBottom: 10,
  },
  details: {
    color: '#444',
    marginBottom: 5,
  },
  status: {
    fontWeight: 'bold',
    marginTop: 8,
    color: '#1E3A5F',
  },
  buttons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 15,
  },
  viewButton: {
    backgroundColor: '#1E3A5F',
    padding: 10,
    borderRadius: 8,
  },
  cancelButton: {
    backgroundColor: '#D9534F',
    padding: 10,
    borderRadius: 8,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  emptyText: {
    textAlign: 'center',
    color: '#666',
    marginTop: 30,
  },
});
