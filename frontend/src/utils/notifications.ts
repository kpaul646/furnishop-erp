export function requestNotificationPermission() {
  if ('Notification' in window) {
    Notification.requestPermission().then(permission => {
      if (permission === 'granted') console.log('Notifications enabled');
    });
  }
}

export function sendPushNotification(title: string, body: string, icon = '/icon-192.png') {
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification(title, { body, icon });
  }
}

// Auto-request on dashboard
export function useNotifications() {
  import('react').then(({ useEffect }) => {
    useEffect(() => { requestNotificationPermission(); }, []);
  });
}
