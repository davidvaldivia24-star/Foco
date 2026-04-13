import React, { useEffect, useMemo, useCallback } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, ActivityIndicator, Platform
} from 'react-native';
import { useTasks } from '../viewmodels/useTasks';
import { useTheme } from '../config/ThemeContext';
import BackgroundView from '../components/BackgroundView';

const isWeb = Platform.OS === 'web';

const TaskCard = React.memo(({ item, theme, s, onPress, onToggle }) => (
  <TouchableOpacity style={s.taskCard} onPress={onPress}>
    <TouchableOpacity style={s.checkbox} onPress={onToggle}>
      <View style={[s.checkInner, item.completed && s.checkDone]}/>
    </TouchableOpacity>
    <View style={s.taskInfo}>
      <Text style={[s.taskTitle, item.completed && s.taskDone]}>{item.title}</Text>
      {item.description ? <Text style={s.taskDesc} numberOfLines={1}>{item.description}</Text> : null}
    </View>
    <View style={[s.priority, { backgroundColor: theme[`priority${item.priority.charAt(0).toUpperCase() + item.priority.slice(1)}`] }]}/>
  </TouchableOpacity>
));

export default function ProjectDetailScreen({ navigation, route }) {
  const { project } = route.params;
  const { tasks, loading, fetchProjectTasks, toggleTask } = useTasks();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  const s = useMemo(() => styles(theme), [theme]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => fetchProjectTasks(project.id));
    return unsubscribe;
  }, [navigation, fetchProjectTasks, project.id]);

  const completedCount = useMemo(() => tasks.filter(t => t.completed).length, [tasks]);

  const renderTask = useCallback(({ item }) => (
    <TaskCard
      item={item}
      theme={theme}
      s={s}
      onPress={() => navigation.navigate('TaskForm', { task: item, projectId: project.id })}
      onToggle={() => toggleTask(item.id)}
    />
  ), [theme, s, toggleTask, navigation, project.id]);

  const keyExtractor = useCallback((item) => item.id, []);

  const EmptyComponent = useMemo(() => (
    <Text style={s.empty}>No hay tareas en este proyecto</Text>
  ), [s]);

  return (
    <BackgroundView>
      <View style={s.container}>
        <View style={s.outer}>
          <View style={s.inner}>
            <View style={[s.header, { paddingTop: insets.top + 12 }]}>
              <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
                <Text style={s.back}>‹ Proyectos</Text>
              </TouchableOpacity>
            </View>
            <View style={s.projectHeader}>
              <View style={[s.colorDot, { backgroundColor: project.color }]}/>
              <Text style={s.title}>{project.name}</Text>
            </View>
            <View style={s.stats}>
              <Text style={s.statsText}>{completedCount}/{tasks.length} completadas</Text>
            </View>
            {loading
              ? <ActivityIndicator style={{ marginTop: 40 }} color={theme.primary}/>
              : <FlatList
                  data={tasks}
                  keyExtractor={keyExtractor}
                  renderItem={renderTask}
                  contentContainerStyle={s.list}
                  ListEmptyComponent={EmptyComponent}
                  removeClippedSubviews={true}
                  maxToRenderPerBatch={10}
                  windowSize={5}
                />
            }
          </View>
        </View>
        <TouchableOpacity
          style={[s.fab, { bottom: insets.bottom + 24 }]}
          onPress={() => navigation.navigate('TaskForm', { task: null, projectId: project.id })}
        >
          <Text style={s.fabText}>+</Text>
        </TouchableOpacity>
      </View>
    </BackgroundView>
  );
}

const styles = (theme) => StyleSheet.create({
  container: { flex: 1, backgroundColor: 'transparent' },
  outer: { flex: 1, alignItems: 'center' },
  inner: { width: '100%', maxWidth: isWeb ? 720 : '100%', flex: 1 },
  header: { paddingHorizontal: 12 },
  backBtn: { padding: 12 },
  back: { fontSize: 16, color: theme.primary },
  projectHeader: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 24, paddingTop: 8, paddingBottom: 8 },
  colorDot: { width: 14, height: 14, borderRadius: 7, marginRight: 10 },
  title: { fontSize: 26, fontWeight: 'bold', color: theme.text },
  stats: { paddingHorizontal: 24, marginBottom: 16 },
  statsText: { fontSize: 14, color: theme.textSecondary },
  list: { paddingHorizontal: 24, paddingBottom: 100 },
  taskCard: { backgroundColor: theme.cardBackground, borderRadius: 14, padding: 16, marginBottom: 12, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: theme.cardBorder },
  checkbox: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: theme.checkboxBorder, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  checkInner: { width: 12, height: 12, borderRadius: 6 },
  checkDone: { backgroundColor: theme.checkboxDone },
  taskInfo: { flex: 1 },
  taskTitle: { fontSize: 15, color: theme.text, fontWeight: '500' },
  taskDone: { textDecorationLine: 'line-through', color: theme.textTertiary },
  taskDesc: { fontSize: 13, color: theme.textSecondary, marginTop: 4 },
  priority: { width: 4, height: 40, borderRadius: 2, marginLeft: 8 },
  empty: { textAlign: 'center', color: theme.textSecondary, marginTop: 60, fontSize: 15 },
  fab: { position: 'absolute', right: 24, width: 56, height: 56, borderRadius: 28, backgroundColor: theme.primary, justifyContent: 'center', alignItems: 'center' },
  fabText: { color: '#fff', fontSize: 28, lineHeight: 32 },
});