
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  ScrollView,
} from 'react-native';
import { supabase } from '../lib/supabase';

export default function AppointmentDetailsScreen({ navigation, route }) {
  const { appointmentId } = route.params;
  const [appointment, setAppointment] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAppointment();
  }, []);

  const loadAppointment = async () => {
    const { data, error } = await supabase
      .from('appointments')
      .select('*, services(name, description, price, duration_minutes)')
      .eq('id', appointmentId)
      .single();

    if (error) {
      Alert.alert('Error', error.message);
    } else {
      setAppointment(data);
    }

    setLoading(false);
  };

  const deleteAppointment = () => {
    Alert.alert(
      'Delete Appointment',
      'Are you sure you want to delete this appointment?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const { error } = await supabase
              .from('appointments')
              .delete()
              .eq('id', appointmentId);

            if (error) {
              Alert.alert('Error', error.message);
            } else {
              Alert.alert('Success', 'Appointment deleted.');
              navigation.popToTop();
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#1E3A5F" />
      </View>
    );
  }

  if (!appointment) {
    return (
      <View style={styles.loading}>
        <Text>Appointment not found.</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Appointment Details</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Service</Text>
        <Text style={styles.value}>{appointment.services?.name}</Text>

        <Text style={styles.label}>Description</Text>
        <Text style={styles.value}>
          {appointment.services?.description || 'No description'}
        </Text>

        <Text style={styles.label}>Date</Text>
        <Text style={styles.value}>{appointment.appointment_date}</Text>

        <Text style={styles.label}>Time</Text>
        <Text style={styles.value}>{appointment.appointment_time}</Text>

        <Text style={styles.label}>Duration</Text>
        <Text style={styles.value}>
          {appointment.services?.duration_minutes} minutes
        </Text>

        <Text style={styles.label}>Price</Text>
        <Text style={styles.value}>
          ₱{Number(appointment.services?.price || 0).toFixed(2)}
        </Text>

        <Text style={styles.label}>Status</Text>
        <Text style={styles.status}>{appointment.status}</Text>

        <Text style={styles.label}>Notes</Text>
        <Text style={styles.value}>
          {appointment.notes || 'No additional notes'}
        </Text>
      </View>

      {appointment.status === 'Pending' && (
        <TouchableOpacity
          style={styles.editButton}
          onPress={() =>
            navigation.navigate('AppointmentForm', {
              appointmentId: appointment.id,
            })
          }
        >
          <Text style={styles.buttonText}>Edit / Reschedule</Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity
        style={styles.deleteButton}
        onPress={deleteAppointment}
      >
        <Text style={styles.buttonText}>Delete Appointment</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    backgroundColor: '#F5F7FA',
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1E3A5F',
    marginBottom: 20,
  },
  card: {
    backgroundColor: '#fff',
    padding: 18,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  label: {
    color: '#777',
    fontSize: 14,
    marginTop: 15,
  },
  value: {
    color: '#222',
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 4,
  },
  status: {
    color: '#1E3A5F',
    fontWeight: 'bold',
    fontSize: 16,
    marginTop: 4,
  },
  editButton: {
    backgroundColor: '#1E3A5F',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
  },
  deleteButton: {
    backgroundColor: '#D9534F',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 12,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});
