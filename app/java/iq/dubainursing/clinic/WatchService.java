package iq.dubainursing.clinic;
import android.app.*;import android.content.*;import android.content.pm.ServiceInfo;import android.os.*;
/** Owner's phone only: keeps a live connection, so a customer's message rings at once even when the app is closed. */
public class WatchService extends Service {
  static volatile boolean on; private volatile boolean end; private volatile Inbox in; private Thread run;
  @Override public IBinder onBind(Intent i) { return null; }
  @Override public int onStartCommand(Intent i, int f, int id) {
    Alerts.channels(this); Notification n = Alerts.build(this, Alerts.RUN).setContentTitle("عيادة دبي التمريضية").setContentText("استقبال رسائل الزبائن شغال").setOngoing(true).setShowWhen(false).setPriority(Notification.PRIORITY_MIN).build();
    try { if (Build.VERSION.SDK_INT >= 29) startForeground(1, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC); else startForeground(1, n); } catch (RuntimeException e) { stopSelf(); return START_NOT_STICKY; }
    on = true; final String cfg = Alerts.config(this); if (cfg == null) { stopSelf(); return START_NOT_STICKY; }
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
  @Override public void onDestroy() { end = true; on = false; final Inbox x = in; if (run != null) run.interrupt(); if (x != null) new Thread() { public void run() { x.close(); } }.start(); super.onDestroy(); }
}
