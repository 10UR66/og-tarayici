package tr.com.onurgorgulu.ogtarayici;

import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;

/** Küçük ağ ve dosya yardımcıları. */
final class Ag {
    static final class Yanit { int kod; byte[] b; String etag = ""; String metin() { return new String(b, StandardCharsets.UTF_8); } }
    interface Ilerleme { void de(long alinan, long toplam); }

    static HttpURLConnection ac(String u) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(u).openConnection();
        c.setConnectTimeout(15000); c.setReadTimeout(60000); return c;
    }
    static Yanit al(String u, String etag) throws IOException {
        HttpURLConnection c = ac(u);
        try {
            if (etag != null && !etag.isEmpty()) c.setRequestProperty("If-None-Match", etag);
            Yanit y = new Yanit(); y.kod = c.getResponseCode();
            if (y.kod == 304) return y;
            if (y.kod != 200) throw new IOException("HTTP " + y.kod);
            y.b = oku(c.getInputStream()); String e = c.getHeaderField("ETag"); y.etag = e == null ? "" : e; return y;
        } finally { c.disconnect(); }
    }
    static void indir(String u, File h, Ilerleme il) throws IOException {
        HttpURLConnection c = ac(u); File g = new File(h.getPath() + ".g"); h.getParentFile().mkdirs();
        try {
            if (c.getResponseCode() != 200) throw new IOException("HTTP " + c.getResponseCode());
            long t = c.getContentLengthLong(), a = 0, son = 0;
            try (InputStream i = c.getInputStream(); OutputStream o = new FileOutputStream(g)) {
                byte[] b = new byte[65536]; int n;
                while ((n = i.read(b)) > 0) { o.write(b, 0, n); a += n; if (il != null && a - son > 400000) { son = a; il.de(a, t); } }
            }
            if (t > 0 && a != t) throw new IOException("yarım indi");
            if (!g.renameTo(h)) throw new IOException("taşınamadı");
        } finally { c.disconnect(); g.delete(); }
    }
    static byte[] oku(InputStream i) throws IOException { ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[65536]; int n; while ((n = i.read(b)) > 0) o.write(b, 0, n); i.close(); return o.toByteArray(); }
    static byte[] oku(File f) throws IOException { return oku(new FileInputStream(f)); }
    static void yaz(File f, byte[] b) throws IOException { File g = new File(f.getPath() + ".g"); f.getParentFile().mkdirs(); try (FileOutputStream o = new FileOutputStream(g)) { o.write(b); o.getFD().sync(); } if (!g.renameTo(f)) throw new IOException("yazılamadı"); }
    static String sha256(byte[] b) { try { StringBuilder s = new StringBuilder(); for (byte x : MessageDigest.getInstance("SHA-256").digest(b)) s.append(String.format("%02x", x)); return s.toString(); } catch (Exception e) { throw new RuntimeException(e); } }
    static String host(String u) { try { String h = URI.create(u.split("[?#]")[0].replace(" ", "%20")).getHost(); if (h == null) h = new URL(u).getHost(); return h.toLowerCase().replaceFirst("^www\\.", "").replaceFirst("\\.$", ""); } catch (Exception e) { try { return new URL(u).getHost().toLowerCase().replaceFirst("^www\\.", ""); } catch (Exception x) { return ""; } } }
}
