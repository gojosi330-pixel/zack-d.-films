package iq.dubainursing.clinic;
import com.google.firebase.messaging.*;
/** Google wakes the app here when the clinic answers, also with the app closed and the screen off. */
public class PushService extends FirebaseMessagingService {
  @Override public void onNewToken(String t) { Alerts.address(this, t); }
  @Override public void onMessageReceived(RemoteMessage m) {
    String u = m.getData().get("u"), t = m.getData().get("t"); if (u == null || t == null) return;
    try { Alerts.push(this, u, Long.parseLong(t)); } catch (NumberFormatException e) { /* not ours */ }
  }
}
