import messaging from '@react-native-firebase/messaging';
import { firebaseApp } from './setup';

// Register background handler
export function registerFirebaseBackgroundHandler() {
  messaging(firebaseApp).setBackgroundMessageHandler(async remoteMessage => {
    console.log('Message handled in the background!', remoteMessage);
  });
}