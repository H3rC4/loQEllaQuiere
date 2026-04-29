import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export const notificationService = {
  async registerForPushNotificationsAsync() {
    let token;
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#8E44AD',
      });
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    if (finalStatus !== 'granted') {
      return null;
    }
    token = (await Notifications.getExpoPushTokenAsync()).data;
    return token;
  },

  async scheduleNotification(title: string, body: string, trigger: Notifications.NotificationTriggerInput) {
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        sound: true,
      },
      trigger,
    });
    return id;
  },

  async scheduleSpecialDateNotifications(title: string, date: Date) {
    const notificationIds: string[] = [];
    const now = new Date();

    const checkPoints = [
      { label: 'en un mes', days: 30 },
      { label: 'en 15 días', days: 15 },
      { label: 'en una semana', days: 7 },
      { label: 'mañana', days: 1 },
    ];

    for (const point of checkPoints) {
      const triggerDate = new Date(date);
      triggerDate.setDate(triggerDate.getDate() - point.days);
      triggerDate.setHours(10, 0, 0, 0); // 10 AM

      if (triggerDate > now) {
        const id = await this.scheduleNotification(
          `¡Se acerca una fecha especial!`,
          `Recordatorio: ${title} es ${point.label}. ¡Preparate!`,
          { date: triggerDate }
        );
        notificationIds.push(id);
      }
    }

    // Actual day notification
    const actualDay = new Date(date);
    actualDay.setHours(8, 0, 0, 0); // 8 AM
    if (actualDay > now) {
      const id = await this.scheduleNotification(
        `¡Hoy es el día!`,
        `No olvides: ${title}. ¡Hacelo especial!`,
        { date: actualDay }
      );
      notificationIds.push(id);
    }

    return notificationIds;
  },

  async cancelNotification(id: string) {
    await Notifications.cancelScheduledNotificationAsync(id);
  },

  async cancelAllNotifications() {
    await Notifications.cancelAllScheduledNotificationsAsync();
  }
};
