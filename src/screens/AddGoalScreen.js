import React, { useMemo, useState, useEffect, useContext } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  LayoutAnimation,
  Platform,
  UIManager,
  Alert,
  Modal,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';

if (
  Platform.OS === 'android' &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}
import Card from '../components/Card';
import InputField from '../components/InputField';
import PrimaryButton from '../components/PrimaryButton';
import SecondaryButton from '../components/SecondaryButton';
import { useThemeColors } from '../hooks/useThemeColors';
import { useTheme } from '../context/ThemeContext';
import { Radius, Spacing } from '../styles/globalStyles';
import MainHeader from '../components/MainHeader';
import Feather from 'react-native-vector-icons/Feather';
import DropDownPicker from 'react-native-dropdown-picker';
import DatePicker from 'react-native-date-picker';
import axios from 'axios';
import BASE_URL from '../components/BASE_URL';
import { pick, types, isCancel } from '@react-native-documents/picker';
import notificationService from '../services/notificationService';
import { UserContext } from '../context/UserContext';
import aiService from '../services/aiService';

const GOAL_CATEGORIES = {
  'Health & Fitness': [
    'Weight Loss',
    'Workout',
    'Running / Walking',
    'Diet / Nutrition',
    'Water Intake',
    'Sleep',
    'Meditation',
  ],
  'Learning & Education': [
    'Study',
    'Reading',
    'Skill Learning',
    'Language Learning',
  ],
  'Career & Productivity': [
    'Deep Work',
    'Project Management',
    'Networking',
    'Skill Development',
  ],
  'Finance & Savings': ['Budgeting', 'Saving', 'Investing', 'Expense Tracking'],
  'Spiritual & Personal Growth': [
    'Prayer',
    'Journaling',
    'Gratitude',
    'Self Reflection',
  ],
  'Mental Wellness': [
    'Therapy',
    'Stress Management',
    'Digital Detox',
    'Mindfulness',
  ],
  'Lifestyle & Habits': ['Early Waking', 'Cleaning', 'Reading', 'Hobbies'],
  'Social & Relationships': [
    'Family Time',
    'Dating',
    'Friends Gathering',
    'Networking',
  ],
  Other: [],
};

const FREQUENCY_SUGGESTIONS = {
  Workout: 'A few times a week',
  'Water Intake': 'Every day',
  Sleep: 'Every day',
  'Diet / Nutrition': 'Every day',
  'Running / Walking': 'Every day',
  'Weight Loss': 'Once a week',
  Meditation: 'Every day',
  Study: 'Every day',
  Reading: 'Every day',
  'Skill Learning': 'A few times a week',
  'Language Learning': 'Every day',
  'Deep Work': 'Every day',
  'Project Management': 'A few times a week',
  Networking: 'Once a month',
  'Skill Development': 'A few times a week',
  Budgeting: 'Once a month',
  Saving: 'Once a month',
  Investing: 'Once a month',
  'Expense Tracking': 'Every day',
  Prayer: 'Every day',
  Journaling: 'Every day',
  Gratitude: 'Every day',
  'Self Reflection': 'Once a week',
  Therapy: 'Once a week',
  'Stress Management': 'Every day',
  'Digital Detox': 'Once a week',
  Mindfulness: 'Every day',
  'Early Waking': 'Every day',
  Cleaning: 'Once a week',
  Hobbies: 'A few times a week',
  'Family Time': 'Once a week',
  Dating: 'Once a week',
  'Friends Gathering': 'Once a month',
};

const AddGoalScreen = ({ navigation }) => {
  const Colors = useThemeColors();
  const { isDark } = useTheme();
  const styles = makeStyles(Colors, isDark);
  const { isNotificationsEnabled, userId } = useContext(UserContext);

  const [title, setTitle] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedSubCategory, setSelectedSubCategory] = useState(null);
  const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false);
  const [isSubCategoryDropdownOpen, setIsSubCategoryDropdownOpen] =
    useState(false);
  const [categoryItems, setCategoryItems] = useState(
    Object.keys(GOAL_CATEGORIES).map(cat => ({ label: cat, value: cat })),
  );
  const [subCategoryItems, setSubCategoryItems] = useState([]);
  const [customCategory, setCustomCategory] = useState('');
  const [customSubCategory, setCustomSubCategory] = useState('');
  const [frequency, setFrequency] = useState('');
  const [suggestedFrequency, setSuggestedFrequency] = useState('');
  const [isFrequencyDropdownOpen, setIsFrequencyDropdownOpen] = useState(false);
  const [frequencyItems, setFrequencyItems] = useState([
    { label: 'Every day', value: 'Every day' },
    { label: 'A few times a week', value: 'A few times a week' },
    { label: 'Once a week', value: 'Once a week' },
    { label: 'Once a month', value: 'Once a month' },
    { label: 'Just once', value: 'Just once' },
  ]);
  const [note, setNote] = useState('');
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [openStartPicker, setOpenStartPicker] = useState(false);
  const [openEndPicker, setOpenEndPicker] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isPicking, setIsPicking] = useState(false);
  const [isReminderEnabled, setIsReminderEnabled] = useState(true);
  const [reminderTime, setReminderTime] = useState(() => {
    const d = new Date();
    d.setHours(20, 0, 0, 0); // Default 8:00 PM
    return d;
  });
  const [openTimePicker, setOpenTimePicker] = useState(false);

  // AI Suggestion states
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState(null);
  const [aiError, setAiError] = useState(null);
  const [isAiModalVisible, setIsAiModalVisible] = useState(false);

  useEffect(() => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
  }, [
    isCategoryDropdownOpen,
    isSubCategoryDropdownOpen,
    isFrequencyDropdownOpen,
  ]);

  useEffect(() => {
    if (selectedCategory && selectedCategory !== 'Other') {
      const subCats = GOAL_CATEGORIES[selectedCategory] || [];
      const items = subCats.map(subCat => ({ label: subCat, value: subCat }));
      // Always append "Other" to the sub-category list
      items.push({ label: 'Other', value: 'Other' });
      setSubCategoryItems(items);
    } else {
      setSubCategoryItems([]);
    }
  }, [selectedCategory]);

  useEffect(() => {
    if (selectedSubCategory && FREQUENCY_SUGGESTIONS[selectedSubCategory]) {
      const suggestion = FREQUENCY_SUGGESTIONS[selectedSubCategory];
      setSuggestedFrequency(suggestion);
      setFrequency(suggestion); // auto-select the suggestion
    } else {
      setSuggestedFrequency('');
    }
  }, [selectedSubCategory]);

  const totalDays = useMemo(() => {
    const diffTime = endDate.getTime() - startDate.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays >= 0 ? diffDays : 0;
  }, [startDate, endDate]);

  const canCreate = useMemo(() => {
    if (title.trim().length === 0) return false;
    if (!selectedCategory) return false;

    // If main category is 'Other'
    if (selectedCategory === 'Other') {
      if (
        customCategory.trim().length === 0 ||
        customSubCategory.trim().length === 0
      )
        return false;
    } else {
      // If a standard category is selected
      if (!selectedSubCategory) return false;
      // If 'Other' sub-category is selected
      if (
        selectedSubCategory === 'Other' &&
        customSubCategory.trim().length === 0
      )
        return false;
    }

    return true;
  }, [
    title,
    selectedCategory,
    selectedSubCategory,
    customCategory,
    customSubCategory,
    frequency,
  ]);

  const handleFilePicker = async () => {
    try {
      setIsPicking(true);
      const [res] = await pick({
        type: [types.allFiles],
      });
      setSelectedFile(res);
    } catch (err) {
      if (isCancel(err)) {
        // User cancelled the picker
      } else {
        console.error('DocumentPicker Error: ', err);
        Alert.alert('Error', 'Failed to pick document');
      }
    } finally {
      setIsPicking(false);
    }
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
  };

  // Handle Create Goal
  const handleCreate = async () => {
    if (!canCreate) {
      Alert.alert(
        'Incomplete Form',
        'Please fill in all required fields marked with an asterisk (*).',
      );
      return;
    }

    try {
      const formData = new FormData();
      formData.append(
        'category',
        selectedCategory === 'Other' ? customCategory.trim() : selectedCategory,
      );
      formData.append(
        'sub_category',
        selectedCategory === 'Other' || selectedSubCategory === 'Other'
          ? customSubCategory.trim()
          : selectedSubCategory,
      );
      formData.append('title', title.trim());
      formData.append('frequency', frequency);
      formData.append('start_date', startDate.toISOString().split('T')[0]);
      formData.append('end_date', endDate.toISOString().split('T')[0]);
      formData.append('note', note.trim());
      formData.append('status', 'Pending');
      formData.append('user_id', userId);

      if (selectedFile) {
        formData.append('file', {
          uri:
            Platform.OS === 'ios'
              ? selectedFile.uri.replace('file://', '')
              : selectedFile.uri,
          type: selectedFile.type || 'application/octet-stream',
          name: selectedFile.name || 'upload.bin',
        });
      } else {
        formData.append('file', 'file');
      }

      const res = await axios.post(`${BASE_URL}/create_goal`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (res.status === 200 && res.data.status === 200) {
        // Schedule Notification if enabled both globally and for this goal
        if (isNotificationsEnabled && isReminderEnabled) {
          const newGoalId = res.data.data.id;
          await notificationService.scheduleGoalReminder(
            { ...res.data.data, frequency, endDate },
            reminderTime,
          );
        }

        Alert.alert(
          'Goal Created Successully!',
          'Your new goal has been saved. 🚀',
          [
            {
              text: 'OK',
              onPress: () => navigation && navigation.goBack(),
            },
          ],
        );
      }
    } catch (error) {
      console.log(error);
    }
  };

  // AI Suggestion Handler
  const handleGetAiSuggestion = async () => {
    if (!title.trim()) {
      Alert.alert(
        'AI Suggestion',
        'Please enter a goal idea or title first to get suggestions.',
      );
      return;
    }

    setAiLoading(true);
    setAiError(null);
    try {
      const result = await aiService.getGoalSuggestion(title);
      setAiSuggestion(result);
      setIsAiModalVisible(true);
    } catch (err) {
      setAiError('Unable to get suggestion. Try again.');
      Alert.alert('Error', 'Unable to get suggestion. Try again.');
    } finally {
      setAiLoading(false);
    }
  };

  const applyAiSuggestion = () => {
    if (!aiSuggestion) return;

    setTitle(aiSuggestion.title || title);

    // Attempt to match frequency
    if (aiSuggestion.frequency) {
      const matchedFreq = frequencyItems.find(
        f => f.value.toLowerCase() === aiSuggestion.frequency.toLowerCase(),
      );
      if (matchedFreq) {
        setFrequency(matchedFreq.value);
      } else {
        // If not matched, we can still set it if valid
        setFrequency(aiSuggestion.frequency);
      }
    }

    // Append steps to note
    if (aiSuggestion.steps && aiSuggestion.steps.length > 0) {
      const stepsText = aiSuggestion.steps.map(s => `• ${s}`).join('\n');
      setNote(prev =>
        prev
          ? `${prev}\n\nAI Suggested Steps:\n${stepsText}`
          : `AI Suggested Steps:\n${stepsText}`,
      );
    }

    setIsAiModalVisible(false);
    Alert.alert(
      'Suggestion Applied',
      'The goal details have been updated based on AI suggestions! ✨',
    );
  };

  return (
    <View style={styles.safe}>
      {/* Header */}
      <MainHeader navigation={navigation} showBack={true} hideUser={true} />

      <View
        style={{ paddingHorizontal: Spacing.md, paddingBottom: Spacing.sm }}
      >
        <Text
          style={{ fontSize: 24, fontWeight: '800', color: Colors.textPrimary }}
        >
          Create Goal
        </Text>
      </View>

      <View style={styles.container}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Card style={styles.card}>
            <View style={[styles.dropdownWrapper]}>
              <Text style={styles.inputLabel}>
                Goal Category
                <Text style={{ color: Colors.error || 'red' }}> *</Text>
              </Text>
              <DropDownPicker
                open={isCategoryDropdownOpen}
                value={selectedCategory}
                items={categoryItems}
                setOpen={setIsCategoryDropdownOpen}
                setValue={setSelectedCategory}
                setItems={setCategoryItems}
                searchable={true}
                searchPlaceholder="Search category..."
                placeholder="Select a category"
                theme={isDark ? 'DARK' : 'LIGHT'}
                onOpen={() => {
                  setIsSubCategoryDropdownOpen(false);
                  setIsFrequencyDropdownOpen(false);
                }}
                onChangeValue={val => {
                  setSelectedSubCategory(null);
                  if (val !== 'Other') {
                    setCustomCategory('');
                    setCustomSubCategory('');
                  }
                }}
                style={styles.dropdownPicker}
                textStyle={styles.dropdownPickerText}
                dropDownContainerStyle={[
                  styles.dropdownPickerContainer,
                  { zIndex: 1000 },
                ]}
                ArrowDownIconComponent={() => (
                  <Feather
                    name="chevron-down"
                    size={20}
                    color={Colors.textSecondary}
                  />
                )}
                ArrowUpIconComponent={() => (
                  <Feather
                    name="chevron-up"
                    size={20}
                    color={Colors.textSecondary}
                  />
                )}
                TickIconComponent={() => (
                  <Feather name="check" size={16} color={Colors.primary} />
                )}
                listMode="SCROLLVIEW"
              />
            </View>

            {selectedCategory && selectedCategory !== 'Other' && (
              <View style={[styles.dropdownWrapper]}>
                <Text style={styles.inputLabel}>
                  Goal Sub-category
                  <Text style={{ color: Colors.error || 'red' }}> *</Text>
                </Text>
                <DropDownPicker
                  open={isSubCategoryDropdownOpen}
                  value={selectedSubCategory}
                  items={subCategoryItems}
                  setOpen={setIsSubCategoryDropdownOpen}
                  setValue={setSelectedSubCategory}
                  setItems={setSubCategoryItems}
                  searchable={true}
                  searchPlaceholder="Search sub-category..."
                  placeholder="Select a sub-category"
                  theme={isDark ? 'DARK' : 'LIGHT'}
                  onOpen={() => {
                    setIsCategoryDropdownOpen(false);
                    setIsFrequencyDropdownOpen(false);
                  }}
                  style={[styles.dropdownPicker, { zIndex: 999 }]}
                  textStyle={styles.dropdownPickerText}
                  dropDownContainerStyle={styles.dropdownPickerContainer}
                  ArrowDownIconComponent={() => (
                    <Feather
                      name="chevron-down"
                      size={20}
                      color={Colors.textSecondary}
                    />
                  )}
                  ArrowUpIconComponent={() => (
                    <Feather
                      name="chevron-up"
                      size={20}
                      color={Colors.textSecondary}
                    />
                  )}
                  TickIconComponent={() => (
                    <Feather name="check" size={16} color={Colors.primary} />
                  )}
                  listMode="SCROLLVIEW"
                />
              </View>
            )}

            {selectedCategory === 'Other' && (
              <View>
                <InputField
                  label="Other Category"
                  placeholder="Enter custom category"
                  value={customCategory}
                  onChangeText={setCustomCategory}
                  required={true}
                  maxLength={30}
                />
              </View>
            )}

            {(selectedCategory === 'Other' ||
              selectedSubCategory === 'Other') && (
              <InputField
                label="Other Sub-category"
                placeholder="Enter custom sub-category"
                value={customSubCategory}
                onChangeText={setCustomSubCategory}
                required={true}
                maxLength={30}
              />
            )}

            <InputField
              label="Goal Title"
              placeholder="e.g. Lose 10kg"
              value={title}
              onChangeText={setTitle}
              required={true}
              maxLength={50}
            />

            <TouchableOpacity
              style={styles.aiSuggestButton}
              onPress={handleGetAiSuggestion}
              disabled={aiLoading}
            >
              {aiLoading ? (
                <ActivityIndicator size="small" color={Colors.white} />
              ) : (
                <>
                  <Text style={styles.aiSuggestButtonText}>
                    ✨ Suggest with AI
                  </Text>
                </>
              )}
            </TouchableOpacity>

            <View style={[styles.dropdownWrapper, { zIndex: 998 }]}>
              <Text style={styles.inputLabel}>
                How often will you do this?
                <Text style={{ color: Colors.error || 'red' }}> *</Text>
              </Text>
              <DropDownPicker
                open={isFrequencyDropdownOpen}
                value={frequency}
                items={frequencyItems}
                setOpen={setIsFrequencyDropdownOpen}
                setValue={setFrequency}
                setItems={setFrequencyItems}
                placeholder="Select frequency"
                theme={isDark ? 'DARK' : 'LIGHT'}
                onOpen={() => {
                  setIsCategoryDropdownOpen(false);
                  setIsSubCategoryDropdownOpen(false);
                }}
                style={styles.dropdownPicker}
                textStyle={styles.dropdownPickerText}
                dropDownContainerStyle={[
                  styles.dropdownPickerContainer,
                  { zIndex: 998 },
                ]}
                ArrowDownIconComponent={() => (
                  <Feather
                    name="chevron-down"
                    size={20}
                    color={Colors.textSecondary}
                  />
                )}
                ArrowUpIconComponent={() => (
                  <Feather
                    name="chevron-up"
                    size={20}
                    color={Colors.textSecondary}
                  />
                )}
                TickIconComponent={() => (
                  <Feather name="check" size={16} color={Colors.primary} />
                )}
                listMode="SCROLLVIEW"
              />
            </View>

            <View style={[styles.block]}>
              <View style={styles.rangeHeader}>
                <Text style={styles.sectionLabel}>
                  Date Range
                  <Text style={{ color: Colors.error || 'red' }}> *</Text>
                </Text>
                <Text style={styles.rangeHint}>Approx. {totalDays} days</Text>
              </View>
              <View style={styles.rangeRow}>
                <Pressable
                  style={styles.dateChip}
                  onPress={() => setOpenStartPicker(true)}
                >
                  <Text style={styles.dateLabel}>Start Date</Text>
                  <View style={styles.dateValueRow}>
                    <Feather name="calendar" size={14} color={Colors.primary} />
                    <Text style={styles.dateValue}>
                      {startDate.toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </Text>
                  </View>
                </Pressable>
                <Pressable
                  style={styles.dateChip}
                  onPress={() => setOpenEndPicker(true)}
                >
                  <Text style={styles.dateLabel}>End Date</Text>
                  <View style={styles.dateValueRow}>
                    <Feather name="calendar" size={14} color={Colors.primary} />
                    <Text style={styles.dateValue}>
                      {endDate.toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </Text>
                  </View>
                </Pressable>
              </View>

              <DatePicker
                modal
                mode="date"
                open={openStartPicker}
                date={startDate}
                theme={isDark ? 'dark' : 'light'}
                onConfirm={date => {
                  setOpenStartPicker(false);
                  setStartDate(date);
                }}
                onCancel={() => {
                  setOpenStartPicker(false);
                }}
              />
              <DatePicker
                modal
                mode="date"
                open={openEndPicker}
                date={endDate}
                theme={isDark ? 'dark' : 'light'}
                onConfirm={date => {
                  setOpenEndPicker(false);
                  setEndDate(date);
                }}
                onCancel={() => {
                  setOpenEndPicker(false);
                }}
              />
            </View>

            {isNotificationsEnabled ? (
              <View style={styles.block}>
                <View style={styles.reminderHeader}>
                  <View style={styles.reminderTitleRow}>
                    <Feather name="bell" size={18} color={Colors.primary} />
                    <Text
                      style={[
                        styles.sectionLabel,
                        { marginBottom: 0, marginLeft: 8 },
                      ]}
                    >
                      Reminders
                    </Text>
                  </View>
                  <Pressable
                    onPress={() => setIsReminderEnabled(!isReminderEnabled)}
                    style={[
                      styles.toggleButton,
                      isReminderEnabled && styles.toggleButtonActive,
                    ]}
                  >
                    <View
                      style={[
                        styles.toggleCircle,
                        isReminderEnabled && styles.toggleCircleActive,
                      ]}
                    />
                  </Pressable>
                </View>

                {isReminderEnabled && (
                  <View style={styles.reminderOptions}>
                    <Text style={styles.reminderHint}>
                      Receive a notification based on your goal frequency.
                    </Text>
                    <Pressable
                      style={styles.timePickerButton}
                      onPress={() => setOpenTimePicker(true)}
                    >
                      <View style={styles.timeValueRow}>
                        <Feather
                          name="clock"
                          size={16}
                          color={Colors.primary}
                        />
                        <Text style={styles.timeValue}>
                          {reminderTime.toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </Text>
                      </View>
                      <Text style={styles.changeTimeText}>Change Time</Text>
                    </Pressable>

                    <DatePicker
                      modal
                      mode="time"
                      open={openTimePicker}
                      date={reminderTime}
                      theme={isDark ? 'dark' : 'light'}
                      onConfirm={date => {
                        setOpenTimePicker(false);
                        setReminderTime(date);
                      }}
                      onCancel={() => {
                        setOpenTimePicker(false);
                      }}
                    />
                  </View>
                )}
              </View>
            ) : (
              <View style={styles.block}>
                <View style={styles.reminderHeader}>
                  <View style={styles.reminderTitleRow}>
                    <Feather name="bell-off" size={18} color={Colors.muted} />
                    <Text
                      style={[
                        styles.sectionLabel,
                        { marginBottom: 0, marginLeft: 8, color: Colors.muted },
                      ]}
                    >
                      Notifications Disabled
                    </Text>
                  </View>
                </View>
                <Text style={styles.reminderHint}>
                  Enable goal reminders in your Profile settings to schedule
                  notifications.
                </Text>
              </View>
            )}

            <View style={styles.divider} />

            <InputField
              label="Notes (Optional)"
              placeholder="e.g. Include rest days on weekends"
              value={note}
              onChangeText={setNote}
              multiline={true}
              numberOfLines={3}
              maxLength={1000}
            />

            <View style={styles.block}>
              <Text style={styles.inputLabel}>Attachment (Optional)</Text>
              {!selectedFile ? (
                <Pressable
                  style={styles.attachmentButton}
                  onPress={handleFilePicker}
                  disabled={isPicking}
                >
                  <Feather
                    name="paperclip"
                    size={20}
                    color={Colors.textSecondary}
                  />
                  <Text style={styles.attachmentText}>
                    {isPicking
                      ? 'Opening picker...'
                      : 'Tap to upload an attachment'}
                  </Text>
                </Pressable>
              ) : (
                <View style={styles.selectedFileContainer}>
                  <View style={styles.fileInfo}>
                    <Feather name="file" size={20} color={Colors.primary} />
                    <View style={styles.fileTextContainer}>
                      <Text style={styles.fileName} numberOfLines={1}>
                        {selectedFile.name}
                      </Text>
                      <Text style={styles.fileSize}>
                        {(selectedFile.size / 1024).toFixed(1)} KB
                      </Text>
                    </View>
                  </View>
                  <Pressable
                    onPress={handleRemoveFile}
                    style={styles.removeButton}
                  >
                    <Feather name="x" size={20} color={Colors.error || 'red'} />
                  </Pressable>
                </View>
              )}
            </View>
          </Card>
        </ScrollView>

        <PrimaryButton
          title="Create Goal"
          onPress={handleCreate}
          disabled={!canCreate}
        />
      </View>

      <Modal
        visible={isAiModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setIsAiModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>✨ AI Suggestion</Text>
              <TouchableOpacity onPress={() => setIsAiModalVisible(false)}>
                <Feather name="x" size={24} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              style={styles.modalScroll}
            >
              {aiSuggestion && (
                <View style={styles.suggestionCard}>
                  <Text style={styles.suggestionLabel}>Suggested Title</Text>
                  <Text style={styles.suggestionTitle}>
                    {aiSuggestion.title}
                  </Text>

                  <Text style={styles.suggestionLabel}>
                    Suggested Frequency
                  </Text>
                  <View style={styles.suggestionFreqTag}>
                    <Feather name="repeat" size={14} color={Colors.primary} />
                    <Text style={styles.suggestionFreq}>
                      {aiSuggestion.frequency}
                    </Text>
                  </View>

                  <Text style={styles.suggestionLabel}>Recommended Steps</Text>
                  {aiSuggestion.steps &&
                    aiSuggestion.steps.map((step, index) => (
                      <View key={index} style={styles.stepItem}>
                        <View style={styles.stepDot} />
                        <Text style={styles.stepText}>{step}</Text>
                      </View>
                    ))}
                </View>
              )}
            </ScrollView>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.applyButton}
                onPress={applyAiSuggestion}
              >
                <Text style={styles.applyButtonText}>Use This Suggestion</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setIsAiModalVisible(false)}
              >
                <Text style={styles.closeButtonText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const makeStyles = (Colors, isDark) => StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  headerIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  container: {
    flex: 1,
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.lg,
  },
  scroll: { flex: 1 },
  scrollContent: {
    paddingBottom: 140,
    paddingTop: Spacing.sm,
  },
  card: { marginBottom: Spacing.md },
  inputLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: Colors.textSecondary,
    marginBottom: 8,
    marginLeft: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  sectionLabel: {
    marginTop: Spacing.xs,
    marginBottom: Spacing.xs,
    color: Colors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  dropdownWrapper: {
    marginBottom: Spacing.sm,
  },
  dropdownPicker: {
    borderWidth: 1.5,
    borderColor: Colors.inputBorder,
    backgroundColor: Colors.inputBackground,
    borderRadius: 14,
    minHeight: 54,
    paddingHorizontal: 14,
  },
  dropdownPickerText: {
    fontSize: 15,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  dropdownPickerContainer: {
    borderWidth: 1.5,
    borderColor: Colors.inputBorder,
    backgroundColor: Colors.inputBackground,
    borderRadius: 14,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 2,
  },
  infoText: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontStyle: 'italic',
    marginTop: Spacing.xs,
  },
  block: {},
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginBottom: Spacing.md,
    marginTop: Spacing.xs,
  },
  rangeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rangeHint: {
    color: Colors.primary,
    fontSize: 12,
    fontWeight: '600',
    backgroundColor: isDark ? Colors.iconBox : '#eff6ff',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    overflow: 'hidden',
  },
  rangeRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  dateChip: {
    flex: 1,
    backgroundColor: Colors.inputBackground,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.inputBorder,
  },
  dateLabel: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  dateValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: Spacing.xs,
  },
  dateValue: {
    color: Colors.textPrimary,
    fontSize: 14,
    fontWeight: '600',
  },
  aiTitle: {
    color: Colors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
  },
  aiSubtitle: {
    marginTop: Spacing.xs,
    color: Colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  aiButton: {
    marginTop: Spacing.sm,
  },
  reminderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  reminderTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  toggleButton: {
    width: 48,
    height: 26,
    borderRadius: 13,
    backgroundColor: Colors.border,
    padding: 2,
    justifyContent: 'center',
  },
  toggleButtonActive: {
    backgroundColor: Colors.primary,
  },
  toggleCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: Colors.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  toggleCircleActive: {
    alignSelf: 'flex-end',
  },
  reminderOptions: {
    backgroundColor: Colors.inputBackground,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.inputBorder,
  },
  reminderHint: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
    lineHeight: 18,
  },
  timePickerButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.card,
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  timeValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  timeValue: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  changeTimeText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primary,
  },
  attachmentButton: {
    borderWidth: 1.5,
    borderColor: Colors.inputBorder,
    backgroundColor: Colors.inputBackground,
    borderRadius: 14,
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderStyle: 'dashed',
    marginBottom: Spacing.sm,
  },
  attachmentText: {
    marginLeft: 8,
    color: Colors.textSecondary,
    fontSize: 15,
    fontWeight: '600',
  },
  selectedFileContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.inputBackground,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1.5,
    borderColor: Colors.primary + '20',
  },
  fileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  fileTextContainer: {
    marginLeft: 12,
    flex: 1,
  },
  fileName: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  fileSize: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  removeButton: {
    padding: 8,
  },
  aiSuggestButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    paddingVertical: 10,
    borderRadius: 12,
    marginTop: -8,
    marginBottom: 16,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  aiSuggestButtonText: {
    color: Colors.white,
    fontWeight: '700',
    fontSize: 14,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '100%',
    backgroundColor: Colors.card,
    borderRadius: 24,
    padding: 24,
    maxHeight: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  modalScroll: {
    marginBottom: 20,
  },
  suggestionCard: {
    backgroundColor: isDark ? Colors.iconBox : '#F0FDFA',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: isDark ? Colors.border : '#CCFBF1',
  },
  suggestionLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
    marginTop: 12,
  },
  suggestionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  suggestionFreqTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: isDark ? Colors.border : '#DCFCE7',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginTop: 4,
  },
  suggestionFreq: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.primary,
    marginLeft: 6,
  },
  stepItem: {
    flexDirection: 'row',
    marginTop: 8,
    paddingRight: 10,
  },
  stepDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.primary,
    marginTop: 8,
    marginRight: 10,
  },
  stepText: {
    fontSize: 14,
    color: Colors.textPrimary,
    lineHeight: 20,
    flex: 1,
  },
  modalButtons: {
    gap: 12,
  },
  applyButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  applyButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  closeButton: {
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  closeButtonText: {
    color: Colors.textSecondary,
    fontSize: 15,
    fontWeight: '600',
  },
});

export default AddGoalScreen;
