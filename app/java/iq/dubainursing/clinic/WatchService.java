package iq.dubainursing.clinic;
import android.app.*;import android.content.*;import android.content.pm.ServiceInfo;import android.os.*;
/** Keeps a live connection, so a message rings at once even when the app is closed: always for the owner and admins, for a customer during the 12 hours after opening the chat. */
public class WatchService extends Service {
  static volatile boolean on; private volatile boolean end; private volatile Inbox in; private Thread run;
  private final Handler clock = new Handler(Looper.getMainLooper()); private final Runnable over = new Runnable() { public void run() { stopSelf(); } };
  @Override public IBinder onBind(Intent i) { return null; }
  @Override public int onStartCommand(Intent i, int f, int id) {
    final String cfg = Alerts.config(this); boolean o = true; try { o = cfg != null && new Inbox(cfg).owner; } catch (org.json.JSONException e) { o = false; }
    Alerts.channels(this); Notification n = Alerts.build(this, Alerts.RUN).setContentTitle("عيادة دبي التمريضية").setContentText(o ? "استقبال رسائل الزبائن شغال" : "بانتظار رد العيادة على رسالتك").setOngoing(true).setShowWhen(false).setPriority(Notification.PRIORITY_MIN).build();
    try { if (Build.VERSION.SDK_INT >= 29) startForeground(1, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC); else startForeground(1, n); } catch (RuntimeException e) { stopSelf(); return START_NOT_STICKY; }
    on = true; if (cfg == null || !o && Alerts.left(this) <= 0) { stopSelf(); return START_NOT_STICKY; }
    clock.removeCallbacks(over); if (!o) clock.postDelayed(over, Alerts.left(this));
    if (run == null) { run = new Thread() { public void run() { loop(cfg); } }; run.start(); }
    return START_STICKY;
  }
  private void loop(String cfg) {
    long wait = 3000;
    while (!end) {
      long t = SystemClock.elapsedRealtime();
      try { if (in == null) in = new Inbox(cfg); in.listen(new Inbox.Changed() { public void run() throws Exception { Alerts.check(WatchService.this, in); } }); }
      catch (Inbox.Gone e) { if (!end) Alerts.stop(this); return; } catch (Exception e) { /* offline or the connection dropped */ }
      wait = SystemClock.elapsedRealtime() - t > 60000 ? 3000 : Math.min(wait * 2, 120000); if (end) return;
      try { Thread.sleep(wait); } catch (InterruptedException e) { return; }
    }
  }
  @Override public void onDestroy() { end = true; on = false; clock.removeCallbacks(over); final Inbox x = in; if (run != null) run.interrupt(); if (x != null) new Thread() { public void run() { x.close(); } }.start(); super.onDestroy(); }
}
