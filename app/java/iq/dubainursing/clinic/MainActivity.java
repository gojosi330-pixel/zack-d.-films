package iq.dubainursing.clinic;
import android.app.Activity;import android.app.KeyguardManager;import java.io.OutputStream;import android.content.ActivityNotFoundException;import android.content.Intent;import android.net.Uri;import android.os.Bundle;import android.webkit.*;import android.widget.Toast;
/** Shows the app pages packed inside the APK. Calls, messages and maps open in the phone's own apps. */
public class MainActivity extends Activity {
  private static final String HOME = "file:///android_asset/www/index.html";
  private WebView web;
  private ValueCallback<Uri[]> picked;
  private String saving;
  /** Used only by the owner's pages: phone lock before client files, and saving a backup file. */
  private class Native {
    @SuppressWarnings("deprecation") @JavascriptInterface public void unlock() {
      runOnUiThread(new Runnable() { public void run() {
        Intent i = ((KeyguardManager) getSystemService(KEYGUARD_SERVICE)).createConfirmDeviceCredentialIntent(null, null);
        if (i == null) { say("سوي قفل لموبايلك بالأول (رمز أو بصمة)، وبعدها ارجع هنا"); return; }
        startActivityForResult(i, 2);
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
  private void say(String s) { Toast.makeText(this, s, Toast.LENGTH_LONG).show(); }
  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    web = new WebView(this);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setTextZoom(100);
    s.setAllowFileAccessFromFileURLs(false); s.setAllowUniversalAccessFromFileURLs(false);
    web.addJavascriptInterface(new Native(), "Native");
    web.setOverScrollMode(WebView.OVER_SCROLL_NEVER);
    web.setWebViewClient(new WebViewClient() {
      @SuppressWarnings("deprecation") @Override public boolean shouldOverrideUrlLoading(WebView v, String url) {
        if (url.startsWith(HOME)) return false;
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
    if (b == null || web.restoreState(b) == null) web.loadUrl(HOME);
  }
  private static boolean accepts(WebChromeClient.FileChooserParams p, String k) { for (String t : p.getAcceptTypes()) if (t.contains(k)) return true; return false; }
  @Override protected void onActivityResult(int q, int r, Intent d) {
    super.onActivityResult(q, r, d);
    if (q == 1 && picked != null) { picked.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(r, d)); picked = null; }
    if (q == 2 && r == RESULT_OK) web.evaluateJavascript("unlocked()", null);
    if (q == 3) {
      if (r == RESULT_OK && d != null && saving != null) {
        try { OutputStream o = getContentResolver().openOutputStream(d.getData()); try { o.write(saving.getBytes("UTF-8")); } finally { o.close(); } say("انحفظت النسخة"); }
        catch (Exception e) { say("ما انحفظت النسخة، جرب مكان ثاني"); }
      }
      saving = null;
    }
  }
  @Override protected void onSaveInstanceState(Bundle o) { super.onSaveInstanceState(o); web.saveState(o); }
  @Override public void onBackPressed() { if (web.canGoBack()) web.goBack(); else super.onBackPressed(); }
  @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }
}
