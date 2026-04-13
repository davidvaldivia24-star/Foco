import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView,
  ActivityIndicator, Alert, Platform
} from 'react-native';
import { useTasks } from '../viewmodels/useTasks';
import { useProjects } from '../viewmodels/useProjects';
import { useTheme } from '../config/ThemeContext';
import BackgroundView from '../components/BackgroundView';

const PRIORITIES = ['baja', 'media', 'alta'];
const isWeb = Platform.OS === 'web';

export default function TaskFormScreen({ navigation, route }) {
  const { task, projectId } = route.params || {};
  const { createTask, updateTask, deleteTask, loading } = useTasks();
  const { projects, fetchProjects } = useProjects();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  const [title, setTitle] = useState(task?.title || '');
  const [description, setDescription] = useState(task?.description || '');
  const [priority, setPriority] = useState(task?.priority || 'media');
  const [selectedProject, setSelectedProject] = useState(task?.project?.id || projectId || null);
  const [dueDate, setDueDate] = useState(task?.dueDate ? new Date(task.dueDate) : null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [titleFocused, setTitleFocused] = useState(false);
  const [descFocused, setDescFocused] = useState(false);

  const s = useMemo(() => styles(theme), [theme]);

  useEffect(() => { fetchProjects(); }, []);

  const handleSave = useCallback(async () => {
    if (!title.trim()) {
      isWeb ? window.alert('El título es obligatorio') : Alert.alert('Error', 'El título es obligatorio');
      return;
    }
    const data = { title: title.trim(), description: description.trim(), priority, project: selectedProject || null, dueDate: dueDate ? dueDate.toISOString() : null };
    const result = task ? await updateTask(task.id, data) : await createTask(data);
    if (result.success) navigation.goBack();
  }, [title, description, priority, selectedProject, dueDate, task, updateTask, createTask, navigation]);

  const handleDelete = useCallback(() => {
    if (isWeb) {
      const confirmed = window.confirm('¿Seguro que quieres eliminar esta tarea?');
      if (confirmed) deleteTask(task.id).then(() => navigation.goBack());
    } else {
      Alert.alert('Eliminar tarea', '¿Seguro que quieres eliminar esta tarea?', [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Eliminar', style: 'destructive', onPress: async () => { await deleteTask(task.id); navigation.goBack(); } },
      ]);
    }
  }, [task, deleteTask, navigation]);

  const formatDate = useCallback((date) => {
    if (!date) return 'Sin fecha';
    return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
  }, []);

  // --- FUNCIÓN ADAPTADA PARA iOS / ANDROID / WEB ---
  const renderDatePicker = () => {
    if (isWeb) {
      return (
        <View style={s.dateBtn}>
          <input type="date" value={dueDate ? dueDate.toISOString().split('T')[0] : ''} min={new Date().toISOString().split('T')[0]}
            onChange={(e) => { if (e.target.value) setDueDate(new Date(e.target.value + 'T12:00:00')); else setDueDate(null); }}
            style={{ border: 'none', background: 'transparent', fontSize: 15, color: dueDate ? theme.text : theme.textTertiary, outline: 'none', width: '100%', cursor: 'pointer' }}
          />
        </View>
      );
    }
    return (
      <View style={{ width: '100%' }}>
        <TouchableOpacity style={s.dateBtn} onPress={() => setShowDatePicker(true)}>
          <Text style={[s.dateBtnText, !dueDate && s.datePlaceholder]}>{formatDate(dueDate)}</Text>
          {dueDate && (
            <TouchableOpacity onPress={() => { setDueDate(null); setShowDatePicker(false); }}>
              <Text style={s.clearDate}>✕</Text>
            </TouchableOpacity>
          )}
        </TouchableOpacity>

        {showDatePicker && (
          <View style={{ backgroundColor: theme.inputBackground, borderRadius: 14, overflow: 'hidden', marginBottom: 24, borderWidth: 1.5, borderColor: theme.inputBorder }}>
            {(() => {
              const DateTimePicker = require('@react-native-community/datetimepicker').default;
              return (
                <DateTimePicker 
                  value={dueDate || new Date()} 
                  mode="date" 
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'} 
                  minimumDate={new Date()}
                  onChange={(event, selectedDate) => { 
                    // Manejo de cancelación en Android (tocar fuera)
                    if (event.type === 'dismissed') {
                      setShowDatePicker(false);
                      return;
                    }
                    
                    // Actualizar fecha al mover la rueda o aceptar
                    if (selectedDate) setDueDate(selectedDate); 
                    
                    // Solo en Android cerramos automáticamente
                    if (Platform.OS === 'android') {
                      setShowDatePicker(false);
                    }
                  }} 
                />
              );
            })()}
            
            {/* Botón de confirmación exclusivo para iOS */}
            {Platform.OS === 'ios' && (
              <TouchableOpacity 
                style={{ padding: 14, borderTopWidth: 1, borderColor: theme.inputBorder, alignItems: 'center', backgroundColor: theme.primary }} 
                onPress={() => setShowDatePicker(false)}
              >
                <Text style={{ color: '#fff', fontSize: 16, fontWeight: '600' }}>Confirmar fecha</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>
    );
  };
  // ------------------------------------------------

  return (
    <BackgroundView>
      <View style={s.container}>
        <View style={[s.header, { paddingTop: insets.top + 8 }]}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={s.cancel}>Cancelar</Text>
          </TouchableOpacity>
          <Text style={s.headerTitle}>{task ? 'Editar tarea' : 'Nueva tarea'}</Text>
          <TouchableOpacity onPress={handleSave} disabled={loading}>
            {loading ? <ActivityIndicator color={theme.primary}/> : <Text style={s.save}>Guardar</Text>}
          </TouchableOpacity>
        </View>
        <View style={s.outer}>
          <ScrollView contentContainerStyle={s.form} style={{ width: '100%' }}>
            <View style={s.inner}>
              <View style={[s.inputWrap, titleFocused && s.inputWrapFocused]}>
                <Text style={s.inputLabel}>Título</Text>
                <TextInput style={s.inputTitle} placeholder="Título de la tarea" placeholderTextColor={theme.textTertiary} value={title} onChangeText={setTitle} autoFocus onFocus={() => setTitleFocused(true)} onBlur={() => setTitleFocused(false)}/>
              </View>
              <View style={[s.inputWrap, descFocused && s.inputWrapFocused]}>
                <Text style={s.inputLabel}>Descripción</Text>
                <TextInput style={s.inputDesc} placeholder="Descripción (opcional)" placeholderTextColor={theme.textTertiary} value={description} onChangeText={setDescription} multiline numberOfLines={3} onFocus={() => setDescFocused(true)} onBlur={() => setDescFocused(false)}/>
              </View>
              <Text style={s.label}>Fecha límite</Text>
              {renderDatePicker()}
              <Text style={s.label}>Prioridad</Text>
              <View style={s.priorityRow}>
                {PRIORITIES.map(p => (
                  <TouchableOpacity key={p} style={[s.priorityBtn, priority === p && s.prioritySelected]} onPress={() => setPriority(p)}>
                    <Text style={[s.priorityText, priority === p && s.priorityTextSelected]}>{p.charAt(0).toUpperCase() + p.slice(1)}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <Text style={s.label}>Proyecto</Text>
              <TouchableOpacity style={[s.projectBtn, !selectedProject && s.projectSelected]} onPress={() => setSelectedProject(null)}>
                <Text style={s.projectBtnText}>Sin proyecto</Text>
              </TouchableOpacity>
              {projects.map(p => (
                <TouchableOpacity key={p.id} style={[s.projectBtn, selectedProject === p.id && s.projectSelected]} onPress={() => setSelectedProject(p.id)}>
                  <View style={[s.projectDot, { backgroundColor: p.color }]}/>
                  <Text style={s.projectBtnText}>{p.name}</Text>
                </TouchableOpacity>
              ))}
              {task && (
                <TouchableOpacity style={s.deleteBtn} onPress={handleDelete}>
                  <Text style={s.deleteText}>Eliminar tarea</Text>
                </TouchableOpacity>
              )}
            </View>
          </ScrollView>
        </View>
      </View>
    </BackgroundView>
  );
}

const styles = (theme) => StyleSheet.create({
  container: { flex: 1, backgroundColor: 'transparent' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: theme.cardBorder, backgroundColor: theme.surface },
  cancel: { fontSize: 16, color: theme.textSecondary },
  headerTitle: { fontSize: 16, fontWeight: '600', color: theme.text },
  save: { fontSize: 16, fontWeight: '600', color: theme.primary },
  outer: { flex: 1, alignItems: 'center' },
  inner: { width: '100%', maxWidth: isWeb ? 720 : '100%' },
  form: { padding: 24, alignItems: 'center' },
  inputWrap: { backgroundColor: theme.inputBackground, borderRadius: 14, borderWidth: 1.5, borderColor: theme.inputBorder, marginBottom: 16, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 10 },
  inputWrapFocused: { borderColor: theme.inputBorderFocus },
  inputLabel: { fontSize: 11, fontWeight: '600', color: theme.textTertiary, letterSpacing: 0.5, marginBottom: 4 },
  inputTitle: { fontSize: 18, color: theme.text, fontWeight: '500', padding: 0 },
  inputDesc: { fontSize: 15, color: theme.text, padding: 0, textAlignVertical: 'top', minHeight: 60 },
  label: { fontSize: 13, color: theme.textSecondary, fontWeight: '500', marginBottom: 10, letterSpacing: 0.5 },
  dateBtn: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: theme.inputBackground, borderRadius: 14, padding: 16, borderWidth: 1.5, borderColor: theme.inputBorder, marginBottom: 24 },
  dateBtnText: { fontSize: 15, color: theme.text },
  datePlaceholder: { color: theme.textTertiary },
  clearDate: { fontSize: 16, color: theme.textTertiary, paddingHorizontal: 8 },
  priorityRow: { flexDirection: 'row', gap: 10, marginBottom: 24 },
  priorityBtn: { flex: 1, padding: 12, borderRadius: 10, borderWidth: 1.5, borderColor: theme.inputBorder, alignItems: 'center', backgroundColor: theme.inputBackground },
  prioritySelected: { backgroundColor: theme.primary, borderColor: theme.primary },
  priorityText: { fontSize: 14, color: theme.textSecondary, fontWeight: '500' },
  priorityTextSelected: { color: '#fff' },
  projectBtn: { flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 12, borderWidth: 1.5, borderColor: theme.inputBorder, backgroundColor: theme.inputBackground, marginBottom: 10 },
  projectSelected: { borderColor: theme.primary, borderWidth: 2 },
  projectDot: { width: 10, height: 10, borderRadius: 5, marginRight: 10 },
  projectBtnText: { fontSize: 15, color: theme.text },
  deleteBtn: { marginTop: 32, padding: 16, borderRadius: 14, borderWidth: 1.5, borderColor: theme.danger, alignItems: 'center' },
  deleteText: { color: theme.danger, fontSize: 15, fontWeight: '500' },
});