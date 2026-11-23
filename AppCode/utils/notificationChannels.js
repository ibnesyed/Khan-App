// utils/notificationChannels.js
import notifee, { AndroidImportance } from '@notifee/react-native';

export async function createNotificationChannels() {
  const channels = [
    { id: '1', sound: 'accon' },
    { id: '2', sound: 'accoff' },
    { id: '19', sound: 'poweroff' },
    { id: '21', sound: 'overspeed' },
    { id: '28', sound: 'geofencein' },
    { id: '29', sound: 'geofenceout' },
    { id: 'default_channel', sound: 'default' },
  ];

  for (const ch of channels) {
    await notifee.createChannel({
      id: ch.id,
      name: `Channel ${ch.id}`,
      sound: ch.sound,   // no extension
      importance: AndroidImportance.HIGH,
    });
  }
}
