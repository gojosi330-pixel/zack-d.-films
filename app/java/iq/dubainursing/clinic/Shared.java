package iq.dubainursing.clinic;
import android.content.*;import android.database.*;import android.net.Uri;import android.os.ParcelFileDescriptor;import android.provider.OpenableColumns;import java.io.*;
/** Hands the one PDF the user is sharing to the app they pick, and nothing else. Not exported: only that app gets a grant to read it. */
public class Shared extends ContentProvider {
  static File dir(Context c) { return new File(c.getCacheDir(), "share"); }
  /** Keeps only the newest file. */
  static Uri put(Context c, String name, byte[] b) throws IOException {
    File d = dir(c); d.mkdirs(); File[] old = d.listFiles(); if (old != null) for (File f : old) f.delete();
    String n = name.replaceAll("[\\\\/:*?\"<>|\\p{Cntrl}]+", " ").trim(); if (!n.endsWith(".pdf")) n += ".pdf";
    FileOutputStream o = new FileOutputStream(new File(d, n)); try { o.write(b); } finally { o.close(); }
    return new Uri.Builder().scheme("content").authority(c.getPackageName() + ".files").appendPath(n).build();
  }
  private File file(Uri u) throws FileNotFoundException {
    String n = u.getLastPathSegment(); File f = n == null ? null : new File(dir(getContext()), n);
    if (f == null || n.contains("/") || !f.isFile()) throw new FileNotFoundException(); return f;
  }
  @Override public boolean onCreate() { return true; }
  @Override public String getType(Uri u) { return "application/pdf"; }
  @Override public ParcelFileDescriptor openFile(Uri u, String mode) throws FileNotFoundException { if (!"r".equals(mode)) throw new FileNotFoundException(); return ParcelFileDescriptor.open(file(u), ParcelFileDescriptor.MODE_READ_ONLY); }
  @Override public Cursor query(Uri u, String[] p, String s, String[] a, String o) {
    File f; try { f = file(u); } catch (FileNotFoundException e) { return null; }
    if (p == null) p = new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE};
    Object[] v = new Object[p.length]; for (int i = 0; i < p.length; i++) v[i] = OpenableColumns.DISPLAY_NAME.equals(p[i]) ? f.getName() : OpenableColumns.SIZE.equals(p[i]) ? (Object) f.length() : null;
    MatrixCursor c = new MatrixCursor(p, 1); c.addRow(v); return c;
  }
  @Override public Uri insert(Uri u, ContentValues v) { throw new UnsupportedOperationException(); }
  @Override public int update(Uri u, ContentValues v, String s, String[] a) { throw new UnsupportedOperationException(); }
  @Override public int delete(Uri u, String s, String[] a) { throw new UnsupportedOperationException(); }
}
