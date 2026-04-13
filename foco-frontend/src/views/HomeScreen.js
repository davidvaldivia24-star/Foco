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

const TaskCard = React.memo(({ item, theme, onPress, onToggle, s }) => (
  <TouchableOpacity style={s.taskCard} onPress={onPress}>
    <TouchableOpacity style={s.checkbox} onPress={onToggle}>
      <View style={[s.checkInner, item.completed && s.checkDone]}/>
    </TouchableOpacity>
    <View style={s.taskInfo}>
      <Text style={[s.taskTitle, item.completed && s.taskDone]}>{item.title}</Text>
      {item.project && (
        <View style={s.projectTag}>
          <View style={[s.projectDot, { backgroundColor: item.project.color }]}/>
          <Text style={s.projectName}>{item.project.name}</Text>
        </View>
      )}
    </View>
    <View style={[s.priority, { backgroundColor: theme[`priority${item.priority.charAt(0).toUpperCase() + item.priority.slice(1)}`] }]}/>
  </TouchableOpacity>
));

export default function HomeScreen({ navigation }) {
  const { tasks, loading, fetchTodayTasks, toggleTask } = useTasks();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  const s = useMemo(() => styles(theme), [theme]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', fetchTodayTasks);
    return unsubscribe;
  }, [navigation, fetchTodayTasks]);

  const pendingCount = useMemo(() => tasks.filter(t => !t.completed).length, [tasks]);

  const renderTask = useCallback(({ item }) => (
    <TaskCard
      item={item}
      theme={theme}
      s={s}
      onPress={() => navigation.navigate('TaskForm', { task: item })}
      onToggle={() => toggleTask(item.id)}
    />
  ), [theme, s, toggleTask, navigation]);

  const keyExtractor = useCallback((item) => item.id, []);

  const EmptyComponent = useMemo(() => (
    <Text style={s.empty}>No hay tareas para hoy</Text>
  ), [s]);

  return (
    <BackgroundView>
      <View style={s.container}>
        <View style={s.outer}>
          <View style={s.inner}>
            <View style={[s.header, { paddingTop: insets.top + 12 }]}>
              <View>
                <Text style={s.greeting}>Hoy</Text>
                <Text style={s.count}>{pendingCount} pendientes</Text>
              </View>
              <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
                <View style={s.avatar}><Text style={s.avatarText}>D</Text></View>
              </TouchableOpacity>
            </View>
            <View style={s.nav}>
              <TouchableOpacity style={s.navItem} onPress={() => navigation.navigate('Projects')}>
                <Text style={s.navText}>Proyectos</Text>
              </TouchableOpacity>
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
          onPress={() => navigation.navigate('TaskForm', { task: null })}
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
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, paddingBottom: 8 },
  greeting: { fontSize: 28, fontWeight: 'bold', color: theme.text },
  count: { fontSize: 14, color: theme.textSecondary, marginTop: 2 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: theme.primary, justifyContent: 'center', alignItems: 'center' },
  avatarText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  nav: { flexDirection: 'row', paddingHorizontal: 24, paddingVertical: 12, gap: 12 },
  navItem: { backgroundColor: theme.surface, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8, borderWidth: 1, borderColor: theme.cardBorder },
  navText: { fontSize: 14, color: theme.text, fontWeight: '500' },
  list: { paddingHorizontal: 24, paddingBottom: 100 },
  taskCard: { backgroundColor: theme.cardBackground, borderRadius: 14, padding: 16, marginBottom: 12, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: theme.cardBorder },
  checkbox: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: theme.checkboxBorder, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  checkInner: { width: 12, height: 12, borderRadius: 6 },
  checkDone: { backgroundColor: theme.checkboxDone },
  taskInfo: { flex: 1 },
  taskTitle: { fontSize: 15, color: theme.text, fontWeight: '500' },
  taskDone: { textDecorationLine: 'line-through', color: theme.textTertiary },
  projectTag: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  projectDot: { width: 8, height: 8, borderRadius: 4, marginRight: 6 },
  projectName: { fontSize: 12, color: theme.textSecondary },
  priority: { width: 4, height: 40, borderRadius: 2, marginLeft: 8 },
  empty: { textAlign: 'center', color: theme.textSecondary, marginTop: 60, fontSize: 15 },
  fab: { position: 'absolute', right: 24, width: 56, height: 56, borderRadius: 28, backgroundColor: theme.primary, justifyContent: 'center', alignItems: 'center' },
  fabText: { color: '#fff', fontSize: 28, lineHeight: 32 },
});