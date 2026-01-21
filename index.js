/**
 * @format
 */


import { AppRegistry } from 'react-native';

import App from './AppCode';
import { name as appName } from './app.json';

import './firebaseBackground';

AppRegistry.registerComponent(appName, () => App);