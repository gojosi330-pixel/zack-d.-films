package iq.dubainursing.clinic;
import java.io.*;import java.net.*;import java.util.*;import org.json.*;
/** Finds new chat messages in the clinic's Firebase database. Plain Java, so it can be tested without a phone. */
class Inbox {
  /** The sign-in is no longer valid: stop watching. */
  static class Gone extends IOException { Gone(String s) { super(s); } }
  static class Alert { final String id, name; final long t; Alert(String i, String n, long t) { id = i; name = n; this.t = t; } }
  String auth = "https://securetoken.googleapis.com";
  private final String db, key; final String uid; final boolean owner; private String refresh, token; private long until;
  Inbox(String cfg) throws JSONException {
    JSONObject c = new JSONObject(cfg); db = c.getString("db"); key = c.getString("key"); uid = c.getString("uid"); owner = c.getBoolean("owner"); refresh = c.getString("refresh");
    if (!db.matches("https?://[A-Za-z0-9.:-]+") || !uid.matches("[A-Za-z0-9_-]{1,128}")) throw new JSONException("config");
  }
  private String path() { return owner ? "/index" : "/index/" + uid; }
  private synchronized String token(boolean fresh) throws IOException, JSONException {
    if (!fresh && token != null && System.currentTimeMillis() < until) return token;
    HttpURLConnection c = (HttpURLConnection) new URL(auth + "/v1/token?key=" + key).openConnection();
    try {
      c.setConnectTimeout(15000); c.setReadTimeout(15000); c.setDoOutput(true); c.setRequestProperty("Content-Type", "application/x-www-form-urlencoded");
      OutputStream o = c.getOutputStream(); o.write(("grant_type=refresh_token&refresh_token=" + URLEncoder.encode(refresh, "UTF-8")).getBytes("UTF-8")); o.close();
      int r = c.getResponseCode(); if (r == 400) throw new Gone("sign-in"); if (r != 200) throw new IOException("auth " + r);
      JSONObject j = new JSONObject(new String(Updater.read(c.getInputStream(), 1 << 20), "UTF-8")); token = j.getString("id_token"); refresh = j.getString("refresh_token"); until = System.currentTimeMillis() + 50 * 60000L; return token;
    } finally { c.disconnect(); }
  }
  private HttpURLConnection get(boolean stream) throws IOException, JSONException {
    for (int i = 0; ; i++) {
      HttpURLConnection c = (HttpURLConnection) new URL(db + path() + ".json?auth=" + token(i > 0)).openConnection();
      c.setConnectTimeout(15000); c.setReadTimeout(stream ? 75000 : 15000); c.setUseCaches(false); if (stream) { c.setRequestProperty("Accept", "text/event-stream"); c.setRequestProperty("Accept-Encoding", "identity"); }
      int r = c.getResponseCode(); if (r == 200) return c; c.disconnect(); if (r != 401 && r != 403) throw new IOException("db " + r); if (i > 0) throw new Gone("rules");
    }
  }
  /** Conversations with an unseen message, oldest first. */
  List<Alert> unseen() throws IOException, JSONException {
    HttpURLConnection c = get(false); String s; try { s = new String(Updater.read(c.getInputStream(), 8 << 20), "UTF-8").trim(); } finally { c.disconnect(); }
    List<Alert> l = new ArrayList<Alert>(); if (s.equals("null")) return l; JSONObject j = new JSONObject(s);
    if (!owner) { add(l, uid, j, "lastA", "seenC"); return l; }
    for (Iterator<?> k = j.keys(); k.hasNext(); ) { String id = (String) k.next(); JSONObject x = j.optJSONObject(id); if (x != null) add(l, id, x, "lastC", "seenA"); }
    Collections.sort(l, new Comparator<Alert>() { public int compare(Alert a, Alert b) { return Long.compare(a.t, b.t); } }); return l;
  }
  private static void add(List<Alert> l, String id, JSONObject x, String last, String seen) { long t = x.optLong(last), s = x.optLong(seen); if (t > s) { String n = x.optString("name", ""); l.add(new Alert(id, n.length() > 60 ? n.substring(0, 60) : n, t)); } }
  interface Changed { void run() throws Exception; }
  private volatile HttpURLConnection open;
  /** Calls back at once and after every change, until the connection ends. */
  void listen(Changed f) throws Exception {
    HttpURLConnection c = open = get(true);
    try {
      BufferedReader r = new BufferedReader(new InputStreamReader(c.getInputStream(), "UTF-8"));
      for (String s; (s = r.readLine()) != null; ) if (s.startsWith("event:")) {
        String e = s.substring(6).trim(); if (e.equals("put") || e.equals("patch")) f.run(); else if (e.equals("auth_revoked")) { until = 0; return; } else if (e.equals("cancel")) throw new Gone("rules");
      }
    } finally { open = null; c.disconnect(); }
  }
  void close() { HttpURLConnection c = open; if (c != null) c.disconnect(); }
}
