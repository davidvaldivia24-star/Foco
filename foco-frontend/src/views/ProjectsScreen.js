import React, { useEffect, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, SafeAreaView, Modal, TextInput,
  ActivityIndicator, Alert, Platform
} from 'react-native';
import { useProjects } from '../viewmodels/useProjects';
import { useTheme } from '../config/ThemeContext';
import BackgroundView from '../components/BackgroundView';

const COLORS = ['#378ADD', '#1D9E75', '#D85A30', '#BA7517', '#993556', '#534AB7'];
const isWeb = Platform.OS === 'web';

export default function ProjectsScreen({ navigation }) {
  const { projects, loading, fetchProjects, createProject, deleteProject } = useProjects();
  const { theme } = useTheme();
  const [modalVisible, setModalVisible] = useState(false);
  const [name, setName] = useState('');
  const [selectedColor, setSelectedColor] = useState(COLORS[0]);
  const [nameFocused, setNameFocused] = useState(false);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', fetchProjects);
    return unsubscribe;
  }, [navigation]);

  const handleCreate = async () => {
    if (!name.trim()) return;
    const result = await createProject(name.trim(), selectedColor);
    if (result.success) { setName(''); setSelectedColor(COLORS[0]); setModalVisible(false); }
  };

  const handleDelete = (id, projectName) => {
    if (Platform.OS === 'web') {
      const confirmed = window.confirm(`¿Seguro que quieres eliminar "${projectName}" y todas sus tareas?`);
      if (confirmed) deleteProject(id);
    } else {
      Alert.alert('Eliminar proyecto', `¿Seguro que quieres eliminar "${projectName}" y todas sus tareas?`, [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Eliminar', style: 'destructive', onPress: () => deleteProject(id) },
      ]);
    }
  };

  const s = styles(theme);

  const renderProject = ({ item }) => (
    <TouchableOpacity style={s.projectCard} onPress={() => navigation.navigate('ProjectDetail', { project: item })} onLongPress={() => handleDelete(item.id, item.name)}>
      <View style={[s.colorBar, { backgroundColor: item.color }]}/>
      <View style={s.projectInfo}>
        <Text style={s.projectName}>{item.name}</Text>
        <Text style={s.projectHint}>Mantén pulsado para eliminar</Text>
      </View>
      <Text style={s.arrow}>›</Text>
    </TouchableOpacity>
  );

  return (
    <BackgroundView>
      <SafeAreaView style={s.container}>
        <View style={s.outer}>
          <View style={s.inner}>
            <View style={[s.header, { paddingTop: insets.top + 8 }]}>
              <TouchableOpacity onPress={() => navigation.goBack()}>
                <Text style={s.back}>‹ Hoy</Text>
              </TouchableOpacity>
              <Text style={s.title}>Proyectos</Text>
              <TouchableOpacity onPress={() => setModalVisible(true)}>
                <Text style={s.add}>+ Nuevo</Text>
              </TouchableOpacity>
            </View>
            {loading
              ? <ActivityIndicator style={{ marginTop: 40 }} color={theme.primary}/>
              : <FlatList data={projects} keyExtractor={item => item.id} renderItem={renderProject} contentContainerStyle={s.list} ListEmptyComponent={<Text style={s.empty}>No tienes proyectos aún</Text>}/>
            }
          </View>
        </View>
        <Modal visible={modalVisible} transparent animationType="slide">
          <View style={s.modalOverlay}>
            <View style={s.modalContent}>
              <Text style={s.modalTitle}>Nuevo proyecto</Text>
              <View style={[s.inputWrap, nameFocused && s.inputWrapFocused]}>
                <Text style={s.inputLabel}>Nombre</Text>
                <TextInput style={s.input} placeholder="Nombre del proyecto" placeholderTextColor={theme.textTertiary} value={name} onChangeText={setName} onFocus={() => setNameFocused(true)} onBlur={() => setNameFocused(false)}/>
              </View>
              <Text style={s.colorLabel}>Color</Text>
              <View style={s.colorRow}>
                {COLORS.map(color => (
                  <TouchableOpacity key={color} style={[s.colorDot, { backgroundColor: color }, selectedColor === color && s.colorSelected]} onPress={() => setSelectedColor(color)}/>
                ))}
              </View>
              <TouchableOpacity style={s.button} onPress={handleCreate}>
                <Text style={s.buttonText}>Crear proyecto</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Text style={s.cancel}>Cancelar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </BackgroundView>
  );
}

const styles = (theme) => StyleSheet.create({
  container: { flex: 1, backgroundColor: 'transparent' },
  outer: { flex: 1, alignItems: 'center' },
  inner: { width: '100%', maxWidth: isWeb ? 720 : '100%', flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, paddingVertical: 16 },
  back: { fontSize: 16, color: theme.primary },
  title: { fontSize: 18, fontWeight: 'bold', color: theme.text },
  add: { fontSize: 16, color: theme.primary, fontWeight: '600' },
  list: { paddingHorizontal: 24, paddingBottom: 40 },
  projectCard: { backgroundColor: theme.cardBackground, borderRadius: 14, marginBottom: 12, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: theme.cardBorder, overflow: 'hidden' },
  colorBar: { width: 6, alignSelf: 'stretch' },
  projectInfo: { flex: 1, padding: 16 },
  projectName: { fontSize: 16, fontWeight: '500', color: theme.text },
  projectHint: { fontSize: 11, color: theme.textTertiary, marginTop: 2 },
  arrow: { fontSize: 24, color: theme.textTertiary, paddingRight: 16 },
  empty: { textAlign: 'center', color: theme.textSecondary, marginTop: 60, fontSize: 15 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end', alignItems: 'center' },
  modalContent: { backgroundColor: theme.modalBackground, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 32, width: '100%', maxWidth: isWeb ? 600 : '100%' },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: theme.text, marginBottom: 24 },
  inputWrap: { backgroundColor: theme.inputBackground, borderRadius: 14, borderWidth: 1.5, borderColor: theme.inputBorder, marginBottom: 16, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 10 },
  inputWrapFocused: { borderColor: theme.inputBorderFocus },
  inputLabel: { fontSize: 11, fontWeight: '600', color: theme.textTertiary, letterSpacing: 0.5, marginBottom: 4 },
  input: { fontSize: 16, color: theme.text, padding: 0 },
  colorLabel: { fontSize: 13, color: theme.textSecondary, marginBottom: 12, fontWeight: '500' },
  colorRow: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  colorDot: { width: 32, height: 32, borderRadius: 16 },
  colorSelected: { borderWidth: 3, borderColor: theme.text },
  button: { backgroundColor: theme.primary, borderRadius: 14, padding: 16, alignItems: 'center', marginBottom: 12 },
  buttonText: { color: theme.primaryText, fontSize: 16, fontWeight: '700' },
  cancel: { textAlign: 'center', color: theme.textSecondary, fontSize: 15 },
});