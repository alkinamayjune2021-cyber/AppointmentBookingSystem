
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { supabase } from '../lib/supabase';

export default function AppointmentFormScreen({ navigation, route }) {
  const appointmentId = route.params?.appointmentId;
  const isEditing = Boolean(appointmentId);

  const [services, setServices] = useState([]);
  const [serviceId, setServiceId] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadForm();
  }, []);

  const loadForm = async () => {
    const { data: serviceData, error } = await supabase
      .from('services')
      .select('*')
      .eq('is_active', true)
      .order('name');

    if (error) {
      Alert.alert('Error', error.message);
      setLoading(false);
      return;
    }

    setServices(serviceData || []);

    if (isEditing) {
      const { data, error: appointmentError } = await supabase
        .from('appointments')
        .select('*')
        .eq('id', appointmentId)
        .single();

      if (appointmentError) {
        Alert.alert('Error', appointmentError.message);
      } else {
        setServiceId(String(data.service_id));
        setDate(data.appointment_date);
        setTime(data.appointment_time.slice(0, 5));
        setNotes(data.notes || '');
      }
    }

    setLoading(false);
  };

  const saveAppointment = async () => {
    if (!serviceId || !date.trim() || !time.trim()) {
      Alert.alert('Missing Information', 'Please complete all required fields.');
      return;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date.trim())) {
      Alert.alert('Invalid Date', 'Use YYYY-MM-DD format.');
      return;
    }

    const parsedDate = new Date(`${date.trim()}T00:00:00`);
    if (
      Number.isNaN(parsedDate.getTime()) ||
      parsedDate.toISOString().slice(0, 10) !== date.trim()
    ) {
      Alert.alert('Invalid Date', 'Please enter a valid date.');
      return;
    }

    if (date.trim() < new Date().toLocaleDateString('en-CA')) {
      Alert.alert('Invalid Date', 'Please choose today or a future date.');
      return;
    }

    if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time.trim())) {
      Alert.alert('Invalid Time', 'Use 24-hour format, such as 09:30.');
      return;
    }

    setSaving(true);

    let result;

    if (isEditing) {
      result = await supabase
        .from('appointments')
        .update({
          service_id: Number(serviceId),
          appointment_date: date.trim(),
          appointment_time: time.trim(),
          notes: notes.trim(),
        })
        .eq('id', appointmentId)
        .eq('status', 'Pending');
    } else {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        setSaving(false);
        Alert.alert('Error', 'Please log in again.');
        return;
      }

      result = await supabase
        .from('appointments')
        .insert({
          user_id: user.id,
          service_id: Number(serviceId),
          appointment_date: date.trim(),
          appointment_time: time.trim(),
          notes: notes.trim(),
        });
    }

    setSaving(false);

    if (result.error) {
      if (result.error.code === '23505') {
        Alert.alert('Slot Unavailable', 'This appointment slot is already booked.');
      } else {
        Alert.alert('Error', result.error.message);
      }
      return;
    }

    Alert.alert(
      'Success',
      isEditing ? 'Appointment updated.' : 'Appointment booked successfully.',
      [{ text: 'OK', onPress: () => navigation.goBack() }]
    );
  };

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#1E3A5F" />
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>
        {isEditing ? 'Reschedule Appointment' : 'Book Appointment'}
      </Text>

      <Text style={styles.label}>Select Service</Text>

      {services.map((service) => (
        <TouchableOpacity
          key={service.id}
          style={[
            styles.serviceOption,
            serviceId === String(service.id) && styles.selectedService,
          ]}
          onPress={() => setServiceId(String(service.id))}
        >
          <Text style={styles.serviceName}>{service.name}</Text>
          <Text style={styles.serviceDetails}>
            {service.duration_minutes} minutes · ₱{Number(service.price).toFixed(2)}
          </Text>
        </TouchableOpacity>
      ))}

      <Text style={styles.label}>Appointment Date (YYYY-MM-DD)</Text>
      <TextInput
        style={styles.input}
        placeholder="2026-12-20"
        value={date}
        onChangeText={setDate}
      />

      <Text style={styles.label}>Appointment Time (24-hour format)</Text>
      <TextInput
        style={styles.input}
        placeholder="09:30"
        value={time}
        onChangeText={setTime}
      />

      <Text style={styles.label}>Notes (Optional)</Text>
      <TextInput
        style={[styles.input, styles.notes]}
        placeholder="Enter additional notes"
        value={notes}
        onChangeText={setNotes}
        multiline
      />

      <TouchableOpacity
        style={styles.button}
        onPress={saveAppointment}
        disabled={saving}
      >
        {saving ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>
            {isEditing ? 'Save Changes' : 'Confirm Booking'}
          </Text>
        )}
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
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1E3A5F',
    marginBottom: 25,
  },
  label: {
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
    marginTop: 15,
  },
  serviceOption: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
  },
  selectedService: {
    borderColor: '#1E3A5F',
    borderWidth: 2,
  },
  serviceName: {
    fontWeight: 'bold',
    color: '#1E3A5F',
  },
  serviceDetails: {
    color: '#666',
    marginTop: 5,
  },
  input: {
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  notes: {
    height: 100,
    textAlignVertical: 'top',
  },
  button: {
    backgroundColor: '#1E3A5F',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 25,
    marginBottom: 20,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});
