import { io } from 'socket.io-client';
import { API_URL } from './api';

// A single shared socket instance for the whole app. autoConnect is off so
// we only open the connection once the user has "logged in" with a username.
export const socket = io(API_URL, {
  autoConnect: false,
  reconnectionAttempts: 10,
  reconnectionDelay: 1000,
});
