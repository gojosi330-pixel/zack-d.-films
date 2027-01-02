package iq.dubainursing.clinic;
import java.io.*;import java.net.*;import java.security.MessageDigest;import java.util.regex.*;import java.util.zip.*;
/** Keeps the app's pages up to date from the clinic's repository. Plain Java, so it can be tested without a phone. */
class Updater {
  interface Base { void copyTo(File dir) throws IOException; }
  private static final int MAX = 20 << 20;
  private final File root; private final int bundled, shell;
  Updater(File root, int bundled, int shell) { this.root = root; this.bundled = bundled; this.shell = shell; root.mkdirs(); }
  File dir(int v) { return new File(root, "w" + v); }
  private int num(String f) { try { return Integer.parseInt(new String(read(new FileInputStream(new File(root, f)), 64), "UTF-8").trim()); } catch (Exception e) { return 0; } }
  private void set(String f, int v) throws IOException { File t = new File(root, f + ".tmp"); OutputStream o = new FileOutputStream(t); try { o.write(String.valueOf(v).getBytes("UTF-8")); } finally { o.close(); } if (!t.renameTo(new File(root, f))) throw new IOException(f); }
  private int current() { int v = num("cur"); return v > bundled && new File(dir(v), "index.html").isFile() ? v : 0; }
  /** Version to show now, 0 for the pages inside the APK. A version that twice failed to draw is dropped. */
  synchronized int begin() {
    int v = current(); if (v == 0) return 0;
    try { int n = num("tries"); if (n >= 2) { set("bad", v); new File(root, "cur").delete(); new File(root, "tries").delete(); return 0; } set("tries", n + 1); return v; }
    catch (IOException e) { return 0; }
  }
  /** The pages drew properly. */
  synchronized void ok() { new File(root, "tries").delete(); }
  /** Downloads the newest version if there is one. Returns true when a new version is ready for the next start. */
  synchronized boolean check(String[] sources, Base base) {
    int best = Math.max(bundled, current()), bad = num("bad"), keep = current(); String from = null, sha = null;
    for (String s : sources) try {
      String j = new String(get(s + "update.json", 4096), "UTF-8"); int v = Integer.parseInt(field(j, "\"v\"\\s*:\\s*(\\d{1,9})")), need = Integer.parseInt(field(j, "\"shell\"\\s*:\\s*(\\d{1,9})"));
      if (v > best && v != bad && need <= shell) { sha = field(j, "\"sha256\"\\s*:\\s*\"([0-9a-f]{64})\""); best = v; from = s; }
    } catch (Exception e) { /* offline or not published there */ }
    if (from == null) return false;
    File t = new File(root, "new");
    try {
      byte[] z = get(from + "updates/" + best + ".zip", MAX);
      StringBuilder h = new StringBuilder(); for (byte b : MessageDigest.getInstance("SHA-256").digest(z)) h.append(String.format("%02x", b));
      if (!h.toString().equals(sha)) return false;
      wipe(t); wipe(dir(best)); t.mkdirs(); base.copyTo(t); unzip(z, t);
      if (!new File(t, "index.html").isFile() || !t.renameTo(dir(best))) return false;
      set("cur", best); new File(root, "tries").delete();
      File[] l = root.listFiles(); if (l != null) for (File f : l) if (f.isDirectory() && !f.equals(dir(best)) && !f.equals(dir(keep))) wipe(f);
      return true;
    } catch (Exception e) { wipe(t); return false; }
  }
  private static String field(String s, String re) throws IOException { Matcher m = Pattern.compile(re).matcher(s); if (!m.find()) throw new IOException("format"); return m.group(1); }
  private static void unzip(byte[] z, File to) throws IOException {
    ZipInputStream in = new ZipInputStream(new ByteArrayInputStream(z)); String top = to.getCanonicalPath() + File.separator; long left = MAX;
    for (ZipEntry e; (e = in.getNextEntry()) != null; ) {
      File f = new File(to, e.getName()); if (!f.getCanonicalPath().startsWith(top)) throw new IOException("path");
      if (e.isDirectory()) { f.mkdirs(); continue; }
      f.getParentFile().mkdirs(); byte[] b = read(in, (int) left, false); left -= b.length; OutputStream o = new FileOutputStream(f); try { o.write(b); } finally { o.close(); }
    }
  }
  private static byte[] get(String u, int max) throws IOException {
    HttpURLConnection c = (HttpURLConnection) new URL(u).openConnection(); c.setConnectTimeout(12000); c.setReadTimeout(20000); c.setUseCaches(false);
    try { if (c.getResponseCode() != 200) throw new IOException("http"); return read(c.getInputStream(), max); } finally { c.disconnect(); }
  }
  static byte[] read(InputStream in, int max) throws IOException { return read(in, max, true); }
  private static byte[] read(InputStream in, int max, boolean close) throws IOException {
    try { ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[16384]; for (int n; (n = in.read(b)) > 0; ) { if (o.size() + n > max) throw new IOException("size"); o.write(b, 0, n); } return o.toByteArray(); } finally { if (close) in.close(); }
  }
  static void wipe(File f) { File[] l = f.listFiles(); if (l != null) for (File x : l) wipe(x); f.delete(); }
}
