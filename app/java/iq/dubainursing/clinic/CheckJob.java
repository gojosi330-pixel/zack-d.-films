package iq.dubainursing.clinic;
import android.app.job.*;
/** Every 15 minutes: looks for new messages, and brings the owner's live connection back if the phone closed it. */
public class CheckJob extends JobService {
  @Override public boolean onStartJob(final JobParameters p) {
    final String cfg = Alerts.config(this); if (cfg == null) return false;
    new Thread() { public void run() {
      try { Inbox in = new Inbox(cfg); if ((in.owner || Alerts.left(CheckJob.this) > 0) && !WatchService.on) Alerts.start(CheckJob.this); Alerts.check(CheckJob.this, in); } catch (Inbox.Gone e) { Alerts.stop(CheckJob.this); } catch (Exception e) { /* offline: next time */ }
      jobFinished(p, false);
    } }.start(); return true;
  }
  @Override public boolean onStopJob(JobParameters p) { return false; }
}
