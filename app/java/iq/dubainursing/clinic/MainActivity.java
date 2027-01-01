package iq.dubainursing.clinic;
import android.app.Activity;import android.annotation.SuppressLint;import android.app.KeyguardManager;import android.app.NotificationManager;import android.content.pm.PackageInstaller;import android.content.pm.PackageManager;import android.os.Build;import android.os.PowerManager;import android.provider.Settings;import java.io.*;import android.content.ActivityNotFoundException;import android.content.Intent;import android.net.Uri;import android.os.Bundle;import android.webkit.*;import android.widget.Toast;
/** Shows the app pages packed inside the APK. Calls, messages and maps open in the phone's own apps. */
public class MainActivity extends Activity {
  private static final String INSIDE = "file:///android_asset/www/index.html", REPO = "https://raw.githubusercontent.com/gojosi330-pixel/zack-d.-films/";
  private static final String[] SOURCES = {/* the clinic's site shows a new version within seconds, the repository only after up to 5 minutes */ "https://dubai-nursing-clinic.github.io/app/", REPO + "HEAD/app/", REPO + "claude/practical-goodall-wh5wih/app/"};
  /** Raise only when Java code changes in a way the pages depend on. */
  private static final int SHELL = 1;
  private Updater updater; private String home = INSIDE; private long checked;
  private WebView web;
  private ValueCallback<Uri[]> picked;
  private String saving; private byte[] savingPdf;
  /** Used only by the owner's pages: phone lock before client files, and saving a backup file. */
  private class Native {
    /** The pages are signed in to the chat: watch for new messages. ask = the person tapped "turn on". */
    @JavascriptInterface public void watch(final String cfg, final boolean ask) {
      runOnUiThread(new Runnable() { public void run() {
        try { owner = new Inbox(cfg).owner; } catch (Exception e) { return; }
        Alerts.save(getApplicationContext(), cfg); if (ask) permit();
      } });
    }
    /** The customer has opened the chat or sent a message: the answer should ring at once. */
    @JavascriptInterface public void expect() { runOnUiThread(new Runnable() { public void run() { Alerts.expect(getApplicationContext()); } }); }
    /** Turn notifications on: Android's question, or its settings page once it no longer asks. Works without an account. */
    @JavascriptInterface public void permit() { runOnUiThread(new Runnable() { public void run() { MainActivity.this.permit(); } }); }
    @JavascriptInterface public void room(String id) { Alerts.room = id == null ? "" : id; Alerts.read(MainActivity.this, Alerts.room); }
    /** This phone's address for push messages, empty where Google's services are missing. */
    @JavascriptInterface public String push() { return Alerts.address(MainActivity.this); }
    @JavascriptInterface public void unwatch() { runOnUiThread(new Runnable() { public void run() { Alerts.stop(getApplicationContext()); } }); }
    /** on, off (notifications not allowed) or battery (the phone may stop them when idle) */
    @JavascriptInterface public String alerts() { return !getSystemService(NotificationManager.class).areNotificationsEnabled() ? "off" : !getSystemService(PowerManager.class).isIgnoringBatteryOptimizations(getPackageName()) ? "battery" : "on"; }
    @JavascriptInterface public void ok() { new Thread() { public void run() { updater.ok(); } }.start(); }
    @JavascriptInterface public int code() { return Installer.code(MainActivity.this); }
    /** Look for new pages now. */
    @JavascriptInterface public void check() { runOnUiThread(new Runnable() { public void run() { checked = 0; update(); } }); }
    /** Download and install the newest app. The pages hear about it through installState(). */
    @JavascriptInterface public void install() { runOnUiThread(new Runnable() { public void run() { install1(); } }); }
    /** Google's answer, brought back by the browser; the pages check that they asked for it. Given once. */
    @JavascriptInterface public String gtake() { String s = google; google = null; return s == null ? "" : s; }
    @JavascriptInterface public void restart() { runOnUiThread(new Runnable() { public void run() { open(); } }); }
    @SuppressWarnings("deprecation") @JavascriptInterface public void unlock() {
      runOnUiThread(new Runnable() { public void run() {
        Intent i = ((KeyguardManager) getSystemService(KEYGUARD_SERVICE)).createConfirmDeviceCredentialIntent(null, null);
        if (i == null) { say("سوي قفل لموبايلك بالأول (رمز أو بصمة)، وبعدها ارجع هنا"); return; }
        startActivityForResult(i, 2);
      } });
    }
    /** A PDF the pages made: hand it to another app, or save it where the user wants. */
    @JavascriptInterface public void pdf(final String name, final String b64, final boolean share) {
      final byte[] b; final Uri u; try { b = android.util.Base64.decode(b64, android.util.Base64.DEFAULT); u = share ? Shared.put(MainActivity.this, name, b) : null; } catch (Exception e) { runOnUiThread(new Runnable() { public void run() { say("ما تجهز الملف، جرب مرة ثانية"); } }); return; }
      runOnUiThread(new Runnable() { public void run() {
        try {
          if (share) {
            Intent i = new Intent(Intent.ACTION_SEND).setType("application/pdf").putExtra(Intent.EXTRA_STREAM, u).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION); i.setClipData(android.content.ClipData.newRawUri("", u));
            startActivity(Intent.createChooser(i, "دز الملف").addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION));
          } else { savingPdf = b; startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/pdf").putExtra(Intent.EXTRA_TITLE, name), 5); }
        } catch (ActivityNotFoundException e) { say("ماكو تطبيق يستلم الملف بموبايلك"); }
      } });
    }
    @JavascriptInterface public void save(final String name, final String text) {
      runOnUiThread(new Runnable() { public void run() {
        saving = text;
        try { startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json").putExtra(Intent.EXTRA_TITLE, name), 3); }
        catch (ActivityNotFoundException e) { say("ماكو مدير ملفات بموبايلك"); }
      } });
    }
  }
  private boolean owner;
  /** New phones keep notifications off until the app asks, so the pages ask when it is opened. Android shows its question twice at most; after that only the settings page can turn them on. */
  private boolean ask() {
    if (Build.VERSION.SDK_INT < 33 || checkSelfPermission("android.permission.POST_NOTIFICATIONS") == PackageManager.PERMISSION_GRANTED) return false;
    android.content.SharedPreferences s = getSharedPreferences("app", MODE_PRIVATE); int n = s.getInt("asked", 0); if (n >= 2) return false;
    s.edit().putInt("asked", n + 1).apply(); requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 4); return true;
  }
  private void permit() {
    if (!getSystemService(NotificationManager.class).areNotificationsEnabled()) {
      if (ask()) return;
      try { startActivity(Build.VERSION.SDK_INT >= 26 ? new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName()) : new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName()))); } catch (ActivityNotFoundException e) { say("فعّل الإشعارات من إعدادات الموبايل"); }
      return;
    }
    battery();
  }
  @SuppressLint("BatteryLife") private void battery() {
    if (!owner) return; // customers only need the 15 minute check
    if (getSystemService(PowerManager.class).isIgnoringBatteryOptimizations(getPackageName())) return;
    try { startActivity(new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, Uri.parse("package:" + getPackageName()))); } catch (ActivityNotFoundException e) { /* no such screen on this phone */ }
  }
  @Override public void onRequestPermissionsResult(int q, String[] p, int[] r) { super.onRequestPermissionsResult(q, p, r); if (q == 4 && r.length > 0 && r[0] == PackageManager.PERMISSION_GRANTED) battery(); }
  private boolean installing;
  private void tell(final String s) { runOnUiThread(new Runnable() { public void run() { if (!isDestroyed()) web.evaluateJavascript("window.installState&&installState('" + s + "')", null); } }); }
  private void install1() {
    if (installing) return;
    if (!Installer.allowed(this)) {
      tell("allow");
      try { startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getPackageName()))); } catch (ActivityNotFoundException e) { tell("fail"); }
      return;
    }
    installing = true;
    new Thread() { public void run() {
      try { byte[] b = Installer.download(); Installer.verify(MainActivity.this, b); Installer.install(MainActivity.this, b); tell("ready"); } catch (Exception e) { tell("fail"); }
      installing = false;
    } }.start();
  }
  /** Android's answer to the install: it wants the person's yes, or it failed. After a success the app is closed and replaced. */
  @SuppressWarnings("deprecation") private void installed(Intent i) {
    if (i == null || !Installer.DONE.equals(i.getAction())) return;
    int s = i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE); i.setAction(Intent.ACTION_MAIN);
    if (s == PackageInstaller.STATUS_PENDING_USER_ACTION) { Intent x = i.getParcelableExtra(Intent.EXTRA_INTENT); try { if (x != null) startActivity(x); } catch (ActivityNotFoundException e) { tell("fail"); } }
    else if (s != PackageInstaller.STATUS_SUCCESS) tell(s == PackageInstaller.STATUS_FAILURE_ABORTED ? "no" : "fail");
  }
  private volatile String google;
  private void google(Intent i) { Uri u = i == null ? null : i.getData(); if (u == null || !"dubaiclinic".equals(u.getScheme())) return; google = u.getEncodedQuery(); i.setData(null); i.setAction(Intent.ACTION_MAIN); }
  private void chat(Intent i) { if (i == null || !"chat".equals(i.getAction())) return; i.setAction(Intent.ACTION_MAIN); web.evaluateJavascript("location.hash='chat'", null); }
  @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); google(i); if (google != null) web.evaluateJavascript("window.gtake&&gtake()", null); chat(i); installed(i); }
  @Override protected void onPause() { super.onPause(); Alerts.visible = false; }
  private void open() { google(getIntent()); int v = updater.begin(); home = v == 0 ? INSIDE : Uri.fromFile(new File(updater.dir(v), "index.html")).toString(); web.loadUrl("chat".equals(getIntent().getAction()) ? home + "#chat" : home); getIntent().setAction(Intent.ACTION_MAIN); web.clearHistory(); }
  private void assets(String from, File to) throws IOException {
    String[] l = getAssets().list(from);
    if (l != null && l.length > 0) { to.mkdirs(); for (String n : l) assets(from + "/" + n, new File(to, n)); return; }
    OutputStream o = new FileOutputStream(to); try { o.write(Updater.read(getAssets().open(from), 20 << 20)); } finally { o.close(); }
  }
  private void update() {
    if (System.currentTimeMillis() - checked < 60000) return;
    checked = System.currentTimeMillis();
    new Thread() { public void run() {
      final boolean fresh = updater.check(SOURCES, new Updater.Base() { public void copyTo(File d) throws IOException { assets("www", d); } });
      if (fresh) runOnUiThread(new Runnable() { public void run() { if (!isDestroyed()) web.evaluateJavascript("window.appUpdated&&appUpdated()", null); } });
    } }.start();
  }
  @Override protected void onResume() { super.onResume(); Alerts.visible = true; update(); web.evaluateJavascript("window.alertsUI&&alertsUI()", null); }
  private void address() {
    try { com.google.firebase.messaging.FirebaseMessaging.getInstance().getToken().addOnSuccessListener(this, new com.google.android.gms.tasks.OnSuccessListener<String>() { public void onSuccess(String t) {
      if (t == null) return; Alerts.address(getApplicationContext(), t); web.evaluateJavascript("window.pushReady&&pushReady()", null);
    } }); } catch (RuntimeException e) { /* no push on this phone: the live connection and the 15 minute check go on */ }
  }
  private void say(String s) { Toast.makeText(this, s, Toast.LENGTH_LONG).show(); }
  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    web = new WebView(this);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setTextZoom(100);
    s.setAllowFileAccess(true); s.setAllowFileAccessFromFileURLs(false); s.setAllowUniversalAccessFromFileURLs(false);
    web.addJavascriptInterface(new Native(), "Native"); Alerts.channels(this); address();
    web.setOverScrollMode(WebView.OVER_SCROLL_NEVER);
    web.setWebViewClient(new WebViewClient() {
      @SuppressWarnings("deprecation") @Override public boolean shouldOverrideUrlLoading(WebView v, String url) {
        if (url.startsWith(home)) return false;
        Uri u = Uri.parse(url);
        try { startActivity(new Intent("tel".equals(u.getScheme()) ? Intent.ACTION_DIAL : "sms".equals(u.getScheme()) ? Intent.ACTION_SENDTO : Intent.ACTION_VIEW, u)); }
        catch (ActivityNotFoundException e) { Toast.makeText(MainActivity.this, "ماكو تطبيق يفتح هذا بموبايلك", Toast.LENGTH_LONG).show(); }
        return true;
      }
    });
    web.setWebChromeClient(new WebChromeClient() {
      @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
        if (picked != null) picked.onReceiveValue(null);
        picked = cb;
        try { startActivityForResult(new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType(accepts(p, "json") ? "*/*" : accepts(p, "pdf") ? "application/pdf" : "image/*"), 1); }
        catch (ActivityNotFoundException e) { picked = null; return false; }
        return true;
      }
    });
    setContentView(web);
    int inside = 0; try { inside = Integer.parseInt(new String(Updater.read(getAssets().open("www/version.txt"), 64), "UTF-8").trim()); } catch (Exception e) { /* pages without a number */ }
    updater = new Updater(new File(getFilesDir(), "pages"), inside, SHELL);
    open();
  }
  private static boolean accepts(WebChromeClient.FileChooserParams p, String k) { for (String t : p.getAcceptTypes()) if (t.contains(k)) return true; return false; }
  @Override protected void onActivityResult(int q, int r, Intent d) {
    super.onActivityResult(q, r, d);
    if (q == 1 && picked != null) { picked.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(r, d)); picked = null; }
    if (q == 2 && r == RESULT_OK) web.evaluateJavascript("unlocked()", null);
    if (q == 5) {
      if (r == RESULT_OK && d != null && savingPdf != null) {
        try { OutputStream o = getContentResolver().openOutputStream(d.getData()); try { o.write(savingPdf); } finally { o.close(); } say("انحفظ الملف"); }
        catch (Exception e) { say("ما انحفظ الملف، جرب مكان ثاني"); }
      }
      savingPdf = null;
    }
    if (q == 3) {
      if (r == RESULT_OK && d != null && saving != null) {
        try { OutputStream o = getContentResolver().openOutputStream(d.getData()); try { o.write(saving.getBytes("UTF-8")); } finally { o.close(); } say("انحفظت النسخة"); }
        catch (Exception e) { say("ما انحفظت النسخة، جرب مكان ثاني"); }
      }
      saving = null;
    }
  }
  @Override public void onBackPressed() { if (web.canGoBack()) web.goBack(); else super.onBackPressed(); }
  @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }
}
