package iq.dubainursing.clinic;
import android.app.Activity;import android.content.ActivityNotFoundException;import android.content.Intent;import android.net.Uri;import android.os.Bundle;import android.webkit.*;import android.widget.Toast;
/** Shows the app pages packed inside the APK. Calls, messages and maps open in the phone's own apps. */
public class MainActivity extends Activity {
  private static final String HOME = "file:///android_asset/www/index.html";
  private WebView web;
  private ValueCallback<Uri[]> picked;
  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    web = new WebView(this);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setTextZoom(100);
    s.setAllowFileAccessFromFileURLs(false); s.setAllowUniversalAccessFromFileURLs(false);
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
        try { startActivityForResult(new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("image/*"), 1); }
        catch (ActivityNotFoundException e) { picked = null; return false; }
        return true;
      }
    });
    setContentView(web);
    if (b == null || web.restoreState(b) == null) web.loadUrl(HOME);
  }
  @Override protected void onActivityResult(int q, int r, Intent d) {
    super.onActivityResult(q, r, d);
    if (q == 1 && picked != null) { picked.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(r, d)); picked = null; }
  }
  @Override protected void onSaveInstanceState(Bundle o) { super.onSaveInstanceState(o); web.saveState(o); }
  @Override public void onBackPressed() { if (web.canGoBack()) web.goBack(); else super.onBackPressed(); }
  @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }
}
