package iq.dubainursing.clinic;
import android.app.PendingIntent;import android.content.*;import android.content.pm.*;import android.os.Build;import java.io.*;import java.net.*;
/** Updates the app from inside the app: downloads the clinic's own APK and hands it to Android, which only accepts it when it is signed with the same key. */
class Installer {
  static String url = "https://dubai-nursing-clinic.github.io/app/Dubai-Nursing-Clinic.apk";
  static final String DONE = "installed"; private static final int MAX = 40 << 20;
  @SuppressWarnings("deprecation") static int code(Context c) { try { return c.getPackageManager().getPackageInfo(c.getPackageName(), 0).versionCode; } catch (PackageManager.NameNotFoundException e) { return 0; } }
  static boolean allowed(Context c) { return Build.VERSION.SDK_INT < 26 || c.getPackageManager().canRequestPackageInstalls(); }
  static byte[] download() throws IOException {
    HttpURLConnection h = (HttpURLConnection) new URL(url + "?t=" + System.currentTimeMillis() / 60000).openConnection(); h.setConnectTimeout(15000); h.setReadTimeout(30000); h.setUseCaches(false);
    try { if (h.getResponseCode() != 200) throw new IOException("http"); return Updater.read(h.getInputStream(), MAX); } finally { h.disconnect(); }
  }
  /** Not this app, or not newer than what is installed: refuse before asking the person anything. */
  @SuppressWarnings("deprecation") static void verify(Context c, byte[] apk) throws IOException {
    File f = new File(c.getCacheDir(), "update.apk"); OutputStream o = new FileOutputStream(f); try { o.write(apk); } finally { o.close(); }
    try { PackageInfo p = c.getPackageManager().getPackageArchiveInfo(f.getPath(), 0); if (p == null || !c.getPackageName().equals(p.packageName) || p.versionCode <= code(c)) throw new IOException("not newer"); } finally { f.delete(); }
  }
  static void install(Context c, byte[] apk) throws IOException {
    PackageInstaller.SessionParams p = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL); p.setAppPackageName(c.getPackageName()); p.setSize(apk.length);
    if (Build.VERSION.SDK_INT >= 31) p.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED);
    PackageInstaller i = c.getPackageManager().getPackageInstaller(); int id = i.createSession(p); PackageInstaller.Session s = i.openSession(id); boolean ok = false;
    try {
      OutputStream o = s.openWrite("app", 0, apk.length); try { o.write(apk); s.fsync(o); } finally { o.close(); }
      s.commit(PendingIntent.getActivity(c, 5, new Intent(c, MainActivity.class).setAction(DONE).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP), PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0)).getIntentSender()); ok = true;
    } finally { if (!ok) s.abandon(); s.close(); }
  }
}
