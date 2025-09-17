import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Clock, Calendar, Bell, ToggleLeft, ToggleRight, CheckCircle } from 'lucide-react';

interface RegularTask {
  id: string;
  name: string;
  weekdayTime: { start: string; end: string; };
  weekendTime: { start: string; end: string; };
  weekendExtensionHours: number;
  category: 'study' | 'gym' | 'project' | 'reading' | 'other';
  isActive: boolean;
  customMessage: string;
  notificationTone: 'default' | 'urgent' | 'gentle' | 'motivational';
  lastCompleted?: string;
  completionStreak: number;
  createdAt: string;
}

interface TaskScheduleEntry {
  taskId: string;
  date: string;
  scheduledTime: string;
  duration: number;
  isWeekend: boolean;
  isCompleted: boolean;
  completedAt?: string;
}

const RegularTaskReminder: React.FC = () => {
  const addNotification = (type: 'success' | 'error' | 'warning', message: string) => {
    console.log(`${type.toUpperCase()}: ${message}`);
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(`StudyMate: ${message}`);
    }
  };
  
  const [tasks, setTasks] = useState<RegularTask[]>([]);
  const [schedule, setSchedule] = useState<TaskScheduleEntry[]>([]);
  const [showAddTask, setShowAddTask] = useState(false);
  const [showWeekView, setShowWeekView] = useState(true);
  const [editingTask, setEditingTask] = useState<RegularTask | null>(null);
  
  const [newTask, setNewTask] = useState<Partial<RegularTask>>({
    name: '',
    weekdayTime: { start: '20:00', end: '21:00' },
    weekendTime: { start: '19:00', end: '21:00' },
    weekendExtensionHours: 1,
    category: 'study',
    isActive: true,
    customMessage: '',
    notificationTone: 'default',
    completionStreak: 0
  });

  const getTodayTasks = () => {
    const today = new Date().toISOString().split('T')[0];
    return getTasksByDate(today);
  };

  const getTasksByDate = (date: string) => {
    return schedule
      .filter(s => s.date === date)
      .map(s => ({ ...s, task: tasks.find(t => t.id === s.taskId)! }))
      .filter(s => s.task);
  };

  const getWeekDates = () => {
    const dates = [];
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());
    
    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      dates.push(date);
    }
    return dates;
  };

  const getCategoryIcon = (category: string) => {
    const icons = { study: '📚', gym: '💪', project: '💻', reading: '📖', other: '⭐' };
    return icons[category as keyof typeof icons] || '⭐';
  };

  const getCategoryColor = (category: string) => {
    const colors = {
      study: 'bg-blue-100 text-blue-800',
      gym: 'bg-green-100 text-green-800', 
      project: 'bg-purple-100 text-purple-800',
      reading: 'bg-orange-100 text-orange-800',
      other: 'bg-gray-100 text-gray-800'
    };
    return colors[category as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const calculateWeekendTime = (weekdayStart: string, weekdayEnd: string, extensionHours: number) => {
    const startTime = new Date(`2000-01-01T${weekdayStart}`);
    const endTime = new Date(`2000-01-01T${weekdayEnd}`);
    const weekdayDuration = (endTime.getTime() - startTime.getTime()) / (1000 * 60 * 60);
    
    const newDuration = weekdayDuration + extensionHours;
    const newStartTime = new Date(startTime.getTime() - (extensionHours * 60 * 60 * 1000));
    const newEndTime = new Date(newStartTime.getTime() + (newDuration * 60 * 60 * 1000));
    
    return {
      start: newStartTime.toTimeString().slice(0, 5),
      end: newEndTime.toTimeString().slice(0, 5)
    };
  };

  const generateWeeklySchedule = () => {
    const newSchedule: TaskScheduleEntry[] = [];
    const today = new Date();
    
    for (let i = 0; i < 14; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      const dateStr = date.toISOString().split('T')[0];
      const isWeekend = date.getDay() === 0 || date.getDay() === 6;
      
      tasks.forEach(task => {
        if (task.isActive) {
          const timeSlot = isWeekend ? task.weekendTime : task.weekdayTime;
          const startTime = new Date(`${dateStr}T${timeSlot.start}`);
          const endTime = new Date(`${dateStr}T${timeSlot.end}`);
          const duration = (endTime.getTime() - startTime.getTime()) / (1000 * 60);
          
          newSchedule.push({
            taskId: task.id,
            date: dateStr,
            scheduledTime: timeSlot.start,
            duration,
            isWeekend,
            isCompleted: false
          });
        }
      });
    }
    setSchedule(newSchedule);
  };

  useEffect(() => {
    const savedTasks = localStorage.getItem('regularTasks');
    const savedSchedule = localStorage.getItem('taskSchedule');
    
    if (savedTasks) setTasks(JSON.parse(savedTasks));
    if (savedSchedule) setSchedule(JSON.parse(savedSchedule));
  }, []);

  useEffect(() => {
    if (tasks.length > 0) {
      localStorage.setItem('regularTasks', JSON.stringify(tasks));
      generateWeeklySchedule();
    }
  }, [tasks]);

  useEffect(() => {
    if (schedule.length > 0) {
      localStorage.setItem('taskSchedule', JSON.stringify(schedule));
    }
  }, [schedule]);

  const handleAddTask = () => {
    if (!newTask.name || !newTask.weekdayTime?.start) return;
    
    const weekendTime = calculateWeekendTime(
      newTask.weekdayTime.start,
      newTask.weekdayTime.end!,
      newTask.weekendExtensionHours || 1
    );
    
    const task: RegularTask = {
      id: Date.now().toString(),
      name: newTask.name,
      weekdayTime: newTask.weekdayTime,
      weekendTime,
      weekendExtensionHours: newTask.weekendExtensionHours || 1,
      category: newTask.category || 'study',
      isActive: newTask.isActive !== false,
      customMessage: newTask.customMessage || `Time for ${newTask.name}!`,
      notificationTone: newTask.notificationTone || 'default',
      completionStreak: 0,
      createdAt: new Date().toISOString()
    };
    
    setTasks([...tasks, task]);
    setShowAddTask(false);
    resetNewTask();
    addNotification('success', 'Regular task added successfully!');
  };

  const resetNewTask = () => {
    setNewTask({
      name: '',
      weekdayTime: { start: '20:00', end: '21:00' },
      weekendTime: { start: '19:00', end: '21:00' },
      weekendExtensionHours: 1,
      category: 'study',
      isActive: true,
      customMessage: '',
      notificationTone: 'default',
      completionStreak: 0
    });
  };

  const handleEditTask = (task: RegularTask) => {
    setEditingTask(task);
    setNewTask({ ...task });
    setShowAddTask(true);
  };

  const handleUpdateTask = () => {
    if (!editingTask || !newTask.name) return;
    
    const weekendTime = calculateWeekendTime(
      newTask.weekdayTime!.start,
      newTask.weekdayTime!.end,
      newTask.weekendExtensionHours || 1
    );
    
    const updatedTask: RegularTask = {
      ...editingTask,
      name: newTask.name,
      weekdayTime: newTask.weekdayTime!,
      weekendTime,
      weekendExtensionHours: newTask.weekendExtensionHours || 1,
      category: newTask.category || 'study',
      isActive: newTask.isActive !== false,
      customMessage: newTask.customMessage || `Time for ${newTask.name}!`,
      notificationTone: newTask.notificationTone || 'default'
    };
    
    setTasks(tasks.map(t => t.id === editingTask.id ? updatedTask : t));
    setShowAddTask(false);
    setEditingTask(null);
    resetNewTask();
    addNotification('success', 'Task updated successfully!');
  };

  const handleDeleteTask = (taskId: string) => {
    setTasks(tasks.filter(t => t.id !== taskId));
    setSchedule(schedule.filter(s => s.taskId !== taskId));
    addNotification('success', 'Task deleted successfully!');
  };

  const toggleTaskActive = (taskId: string) => {
    setTasks(tasks.map(t => 
      t.id === taskId ? { ...t, isActive: !t.isActive } : t
    ));
  };

  const markTaskCompleted = (taskId: string, date: string) => {
    setSchedule(schedule.map(s => 
      s.taskId === taskId && s.date === date 
        ? { ...s, isCompleted: true, completedAt: new Date().toISOString() }
        : s
    ));
    
    const task = tasks.find(t => t.id === taskId);
    if (task) {
      setTasks(tasks.map(t => 
        t.id === taskId 
          ? { ...t, completionStreak: t.completionStreak + 1, lastCompleted: date }
          : t
      ));
    }
    addNotification('success', 'Task marked as completed!');
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Regular Task Reminder</h1>
          <p className="text-gray-600 mt-1">Smart scheduling with weekend extensions</p>
        </div>
        
        <div className="flex gap-3">
          <button
            onClick={() => setShowWeekView(!showWeekView)}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
          >
            <Calendar className="w-4 h-4" />
            {showWeekView ? 'Week View' : 'Day View'}
          </button>
          
          <button
            onClick={() => setShowAddTask(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Task
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow-sm border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Clock className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Active Tasks</p>
              <p className="text-xl font-semibold">{tasks.filter(t => t.isActive).length}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-4 rounded-lg shadow-sm border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Today's Tasks</p>
              <p className="text-xl font-semibold">{getTodayTasks().length}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-4 rounded-lg shadow-sm border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
              <Bell className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Completed Today</p>
              <p className="text-xl font-semibold">
                {getTodayTasks().filter(t => t.isCompleted).length}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-4 rounded-lg shadow-sm border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <Calendar className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Weekend Mode</p>
              <p className="text-xl font-semibold">
                {new Date().getDay() === 0 || new Date().getDay() === 6 ? 'ON' : 'OFF'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* View components and modal would continue here - truncated for brevity */}
      
      {/* Week View */}
      {showWeekView && (
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h2 className="text-xl font-semibold mb-4">Weekly Schedule</h2>
          <div className="grid grid-cols-7 gap-4">
            {getWeekDates().map((date, index) => {
              const dateStr = date.toISOString().split('T')[0];
              const dayTasks = getTasksByDate(dateStr);
              const isToday = dateStr === new Date().toISOString().split('T')[0];
              const isWeekend = date.getDay() === 0 || date.getDay() === 6;
              
              return (
                <div key={index} className={`p-4 rounded-lg border ${
                  isToday ? 'bg-blue-50 border-blue-200' : 'bg-gray-50'
                }`}>
                  <div className="text-center mb-3">
                    <p className="text-sm font-medium">
                      {date.toLocaleDateString('en-US', { weekday: 'short' })}
                    </p>
                    <p className={`text-lg font-semibold ${
                      isToday ? 'text-blue-600' : 'text-gray-900'
                    }`}>
                      {date.getDate()}
                    </p>
                    {isWeekend && (
                      <span className="inline-block px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded mt-1">
                        Weekend
                      </span>
                    )}
                  </div>
                  
                  <div className="space-y-2">
                    {dayTasks.map((scheduleEntry, taskIndex) => (
                      <div key={taskIndex} className={`p-2 rounded text-xs ${
                        getCategoryColor(scheduleEntry.task.category)
                      } ${scheduleEntry.isCompleted ? 'opacity-50' : ''}`}>
                        <div className="flex items-center gap-1">
                          <span>{getCategoryIcon(scheduleEntry.task.category)}</span>
                          <span className="font-medium truncate">{scheduleEntry.task.name}</span>
                          {scheduleEntry.isCompleted && (
                            <CheckCircle className="w-3 h-3 text-green-600" />
                          )}
                        </div>
                        <p className="text-gray-600 mt-1">
                          {scheduleEntry.scheduledTime}
                          {scheduleEntry.isWeekend && (
                            <span className="ml-1">+{scheduleEntry.task.weekendExtensionHours}h</span>
                          )}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Task Management */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h2 className="text-xl font-semibold mb-4">Your Regular Tasks</h2>
        <div className="space-y-4">
          {tasks.map((task) => (
            <div key={task.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => toggleTaskActive(task.id)}
                  className="flex items-center"
                >
                  {task.isActive ? (
                    <ToggleRight className="w-6 h-6 text-green-600" />
                  ) : (
                    <ToggleLeft className="w-6 h-6 text-gray-400" />
                  )}
                </button>
                
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{getCategoryIcon(task.category)}</span>
                  <div>
                    <h3 className="font-medium">{task.name}</h3>
                    <div className="text-sm text-gray-600 space-y-1">
                      <p>Weekdays: {task.weekdayTime.start} - {task.weekdayTime.end}</p>
                      <p>
                        Weekends: {task.weekendTime.start} - {task.weekendTime.end}
                        <span className="ml-2 px-2 py-0.5 bg-purple-100 text-purple-800 text-xs rounded">
                          +{task.weekendExtensionHours}h
                        </span>
                      </p>
                      <p>Streak: {task.completionStreak} days</p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleEditTask(task)}
                  className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                
                <button
                  onClick={() => handleDeleteTask(task.id)}
                  className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
          
          {tasks.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <Clock className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>No regular tasks yet</p>
              <p className="text-sm">Add your first task to get started!</p>
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Task Modal */}
      {showAddTask && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h3 className="text-lg font-semibold mb-4">
                {editingTask ? 'Edit Task' : 'Add New Regular Task'}
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Task Name *
                  </label>
                  <input
                    type="text"
                    value={newTask.name || ''}
                    onChange={(e) => setNewTask({ ...newTask, name: e.target.value })}
                    placeholder="e.g., Study Mathematics"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Category
                  </label>
                  <select
                    value={newTask.category || 'study'}
                    onChange={(e) => setNewTask({ ...newTask, category: e.target.value as any })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="study">📚 Study</option>
                    <option value="gym">💪 Gym</option>
                    <option value="project">💻 Project</option>
                    <option value="reading">📖 Reading</option>
                    <option value="other">⭐ Other</option>
                  </select>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Weekday Start
                    </label>
                    <input
                      type="time"
                      value={newTask.weekdayTime?.start || '20:00'}
                      onChange={(e) => setNewTask({
                        ...newTask,
                        weekdayTime: { ...newTask.weekdayTime!, start: e.target.value }
                      })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Weekday End
                    </label>
                    <input
                      type="time"
                      value={newTask.weekdayTime?.end || '21:00'}
                      onChange={(e) => setNewTask({
                        ...newTask,
                        weekdayTime: { ...newTask.weekdayTime!, end: e.target.value }
                      })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Weekend Extension Hours
                  </label>
                  <select
                    value={newTask.weekendExtensionHours || 1}
                    onChange={(e) => setNewTask({ ...newTask, weekendExtensionHours: parseFloat(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value={0.5}>+30 minutes</option>
                    <option value={1}>+1 hour</option>
                    <option value={1.5}>+1.5 hours</option>
                    <option value={2}>+2 hours</option>
                    <option value={2.5}>+2.5 hours</option>
                    <option value={3}>+3 hours</option>
                  </select>
                  <p className="text-xs text-gray-500 mt-1">
                    Extra time added to weekend sessions
                  </p>
                </div>
              </div>
              
              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => {
                    setShowAddTask(false);
                    setEditingTask(null);
                    resetNewTask();
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                
                <button
                  onClick={editingTask ? handleUpdateTask : handleAddTask}
                  disabled={!newTask.name}
                  className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
                >
                  {editingTask ? 'Update Task' : 'Add Task'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RegularTaskReminder;