import notifee, {
  TriggerType,
  RepeatFrequency,
  AndroidImportance,
  AuthorizationStatus,
} from '@notifee/react-native';
import { Platform } from 'react-native';

class NotificationService {
  constructor() {
    this.channelId = 'goal-reminders';
  }

  /**
   * Request permissions for notifications
   * Required for iOS and Android 13+
   */
  async requestPermission() {
    try {
      const settings = await notifee.requestPermission();
      return settings.authorizationStatus >= 1; // Authorized or Provisional
    } catch (error) {
      console.error('Permission Request Error:', error);
      return false;
    }
  }

  /**
   * Check and request Android Exact Alarm permission
   * Required for Android 12+ for consistent timing
   */
  async checkAndRequestAlarmPermission() {
    if (Platform.OS === 'android') {
      const settings = await notifee.getNotificationSettings();
      if (settings.android.alarm === AuthorizationStatus.DENIED) {
        // Redirect user to settings to enable exact alarms
        await notifee.openAlarmPermissionSettings();
        return false;
      }
    }
    return true;
  }

  /**
   * Initialize Android channels
   */
  async initializeChannels() {
    if (Platform.OS === 'android') {
      await notifee.createChannel({
        id: this.channelId,
        name: 'Goal Reminders',
        importance: AndroidImportance.HIGH,
        description: 'Notifications for your daily goal reminders',
        vibration: true,
      });
    }
  }

  /**
   * Schedule notifications for a goal based on its frequency
   * @param {Object} goal - The goal object
   * @param {Date} reminderTime - The time to trigger the reminder
   */
  async scheduleGoalReminder(goal, reminderTime) {
    if (!goal || !goal.id || !reminderTime) return;

    // First cancel any existing notifications for this goal
    await this.cancelGoalReminder(goal.id);

    const title = 'Goal Reminder 🎯';
    const body = this.getNotificationMessage(goal);

    const triggerTime = new Date(reminderTime);
    
    // Ensure the date part is today to start scheduling correctly
    const now = new Date();
    triggerTime.setFullYear(now.getFullYear());
    triggerTime.setMonth(now.getMonth());
    triggerTime.setDate(now.getDate());

    // If the time has already passed today, start from tomorrow
    if (triggerTime < now) {
      triggerTime.setDate(triggerTime.getDate() + 1);
    }

    try {
      const frequency = goal.frequency || 'Every day';

      switch (frequency) {
        case 'Every day':
          await this.createTriggerNotification(
            `${goal.id}_daily`,
            title,
            body,
            triggerTime.getTime(),
            RepeatFrequency.DAILY,
          );
          break;

        case 'A few times a week':
          // Schedule for Mon (1), Wed (3), Fri (5)
          const days = [1, 3, 5];
          for (const day of days) {
            const dayTrigger = this.getNextDayOfWeek(triggerTime, day);
            await this.createTriggerNotification(
              `${goal.id}_weekly_${day}`,
              title,
              `Keep it up! ${body}`,
              dayTrigger.getTime(),
              RepeatFrequency.WEEKLY,
            );
          }
          break;

        case 'Once a week':
          await this.createTriggerNotification(
            `${goal.id}_weekly`,
            `Weekly Goal Check-in! 🚀`,
            body,
            triggerTime.getTime(),
            RepeatFrequency.WEEKLY,
          );
          break;

        case 'Once a month':
          // Notifee doesn't support monthly repeat frequency natively.
          // We schedule a one-time reminder for the first month.
          await this.createTriggerNotification(
            `${goal.id}_monthly`,
            `Monthly Progress Check! 📊`,
            body,
            triggerTime.getTime(),
            null, // No repeat frequency
          );
          break;

        case 'Just once':
          // Trigger once before deadline (assuming 1 day before at selected time)
          const deadline = new Date(goal.endDate);
          const reminderBeforeDeadline = new Date(deadline);
          reminderBeforeDeadline.setHours(triggerTime.getHours());
          reminderBeforeDeadline.setMinutes(triggerTime.getMinutes());
          reminderBeforeDeadline.setDate(reminderBeforeDeadline.getDate() - 1);

          // If deadline is already near, just schedule for now or don't schedule
          if (reminderBeforeDeadline > now) {
            await this.createTriggerNotification(
              `${goal.id}_once`,
              `Goal Deadline Approaching! ⏳`,
              `Don't forget to complete: ${goal.title}`,
              reminderBeforeDeadline.getTime(),
            );
          }
          break;

        default:
          break;
      }
    } catch (error) {
      console.error('Scheduling Error:', error);
    }
  }

  /**
   * Internal helper to create a trigger notification
   */
  async createTriggerNotification(id, title, body, timestamp, repeatFrequency = null) {
    const trigger = {
      type: TriggerType.TIMESTAMP,
      timestamp,
      repeatFrequency,
      alarmManager: {
        allowWhileIdle: true,
      },
    };

    await notifee.createTriggerNotification(
      {
        id: id.toString(),
        title,
        body,
        android: {
          channelId: this.channelId,
          pressAction: {
            id: 'default',
          },
        },
      },
      trigger,
    );
  }

  /**
   * Cancel all notifications for a specific goal
   */
  async cancelGoalReminder(goalId) {
    const ids = await notifee.getTriggerNotificationIds();
    const goalIds = ids.filter(id => id.startsWith(`${goalId}_`));
    
    for (const id of goalIds) {
      await notifee.cancelNotification(id);
    }
  }

  /**
   * Cancel all scheduled notifications
   */
  async cancelAllNotifications() {
    await notifee.cancelAllNotifications();
  }

  /**
   * Display an immediate notification (for testing)
   */
  async displayNotification(title, body) {
    await notifee.displayNotification({
      title,
      body,
      android: {
        channelId: this.channelId,
        importance: AndroidImportance.HIGH,
        pressAction: {
          id: 'default',
        },
      },
    });
  }

  /**
   * Generate a dynamic message based on goal
   */
  getNotificationMessage(goal) {
    const messages = [
      `Don’t forget to complete your goal: ${goal.title}!`,
      `Time to stay consistent with "${goal.title}" 🔥`,
      `Ready to crush your goal today? (${goal.title})`,
      `A small step for "${goal.title}" is a big step for your progress!`,
    ];
    return messages[Math.floor(Math.random() * messages.length)];
  }

  /**
   * Get the next occurrence of a specific day of the week
   */
  getNextDayOfWeek(startDate, dayOfWeek) {
    const resultDate = new Date(startDate);
    resultDate.setDate(
      startDate.getDate() + ((7 + dayOfWeek - startDate.getDay()) % 7),
    );
    return resultDate;
  }
}

export default new NotificationService();
