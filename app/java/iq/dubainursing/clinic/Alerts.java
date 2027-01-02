package iq.dubainursing.clinic;
import android.app.*;import android.app.job.*;import android.content.*;import android.os.Build;import android.service.notification.StatusBarNotification;import java.util.*;
/** Chat notifications: settings, showing and clearing them, and the 15 minute check. No message text is shown, only who wrote. */
class Alerts {
  static volatile boolean visible; /** The conversation on screen: its messages do not ring. */ static volatile String room = "";
  static final String MSG = "messages", RUN = "running";
  private static SharedPreferences store(Context c) { return c.getSharedPreferences("alerts", Context.MODE_PRIVATE); }
  static String config(Context c) { return store(c).getString("cfg", null); }
  static void channels(Context c) {
    if (Build.VERSION.SDK_INT < 26) return; NotificationManager n = c.getSystemService(NotificationManager.class);
    NotificationChannel m = new NotificationChannel(MSG, "رسائل المحادثة", NotificationManager.IMPORTANCE_HIGH); m.enableVibration(true); n.createNotificationChannel(m);
    NotificationChannel r = new NotificationChannel(RUN, "استقبال الرسائل", NotificationManager.IMPORTANCE_MIN); r.setShowBadge(false); n.createNotificationChannel(r);
  }
  static Notification.Builder build(Context c, String ch) {
    PendingIntent p = PendingIntent.getActivity(c, 1, new Intent(c, MainActivity.class).setAction("chat").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    return (Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, ch) : new Notification.Builder(c)).setSmallIcon(R.drawable.chat).setColor(0xff1868db).setContentIntent(p);
  }
  static void save(Context c, String cfg) {
    SharedPreferences s = store(c); String old = s.getString("cfg", null); if (!cfg.equals(old)) { s.edit().putString("cfg", cfg).apply(); c.stopService(new Intent(c, WatchService.class)); }
    channels(c); start(c);
  }
  /** A customer who has just written gets the answer at once: a live connection for 12 hours, after that the 15 minute check. */
  static final long LIVE = 12 * 3600000L;
  static void expect(Context c) { if (config(c) == null) return; store(c).edit().putLong("live", System.currentTimeMillis() + LIVE).apply(); start(c); }
  static long left(Context c) { return Math.min(store(c).getLong("live", 0) - System.currentTimeMillis(), LIVE); }
  static void start(Context c) {
    String cfg = config(c); if (cfg == null) return;
    c.getSystemService(JobScheduler.class).schedule(new JobInfo.Builder(1, new ComponentName(c, CheckJob.class)).setPeriodic(15 * 60000L).setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY).setPersisted(true).build());
    try { if (new Inbox(cfg).owner || left(c) > 0) { Intent i = new Intent(c, WatchService.class); if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(i); else c.startService(i); } } catch (Exception e) { /* not allowed right now: the 15 minute check goes on */ }
  }
  static void stop(Context c) { store(c).edit().clear().apply(); c.getSystemService(JobScheduler.class).cancel(1); c.stopService(new Intent(c, WatchService.class)); c.getSystemService(NotificationManager.class).cancelAll(); }
  private static void show(Context c, String id, String name, long t, boolean owner) {
    c.getSystemService(NotificationManager.class).notify(id, 2, build(c, MSG).setContentTitle(owner ? name.isEmpty() ? "زبون" : name : "عيادة دبي التمريضية").setContentText(owner ? "دزلك رسالة جديدة" : "العيادة ردت على رسالتك").setAutoCancel(true).setShowWhen(true).setWhen(t).setPriority(Notification.PRIORITY_HIGH).setDefaults(Notification.DEFAULT_ALL).setCategory(Notification.CATEGORY_MESSAGE).build());
  }
  /** A message from Google's push service: the clinic has answered this account. It arrives even when the app is closed. */
  static synchronized void push(Context c, String uid, long t) {
    try { if (config(c) == null || !uid.equals(new Inbox(config(c)).uid)) return; } catch (org.json.JSONException e) { return; }
    SharedPreferences s = store(c); if (t <= s.getLong("mark", 0)) return; s.edit().putLong("mark", t).apply();
    if (visible && uid.equals(room)) return; channels(c); show(c, uid, "", t, false);
  }
  static void read(Context c, String id) { if (!id.isEmpty()) c.getSystemService(NotificationManager.class).cancel(id, 2); }
  /** This phone's address at the push service; kept apart from the account, so signing out does not lose it. */
  static void address(Context c, String a) { c.getSharedPreferences("push", Context.MODE_PRIVATE).edit().putString("address", a).apply(); }
  static String address(Context c) { return c.getSharedPreferences("push", Context.MODE_PRIVATE).getString("address", ""); }
  /** One notification per conversation; the same message never rings twice. */
  static synchronized void check(Context c, Inbox in) throws Exception {
    List<Inbox.Alert> l = in.unseen(); if (config(c) == null) return; channels(c);
    NotificationManager n = c.getSystemService(NotificationManager.class); SharedPreferences s = store(c); long mark = s.getLong("mark", 0), top = mark; Set<String> open = new HashSet<String>();
    for (Inbox.Alert a : l) { open.add(a.id); top = Math.max(top, a.t); if (a.t <= mark || visible && a.id.equals(room)) continue;
      show(c, a.id, a.name, a.t, in.owner); }
    if (top > mark) s.edit().putLong("mark", top).apply();
    for (StatusBarNotification x : n.getActiveNotifications()) if (x.getId() == 2 && !open.contains(x.getTag())) n.cancel(x.getTag(), 2);
  }
}
