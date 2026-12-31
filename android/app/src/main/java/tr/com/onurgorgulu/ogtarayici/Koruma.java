package tr.com.onurgorgulu.ogtarayici;

import android.content.Context;
import java.io.*;
import java.nio.*;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import org.json.JSONObject;

/** Zararlı site ve reklam denetimi. Bakma işi telefonda yapılır, gezilen adres dışarı gönderilmez. */
final class Koruma {
    static final String H = "https://raw.githubusercontent.com/", P = H + "Phishing-Database/Phishing.Database/master/phishing-domains-ACTIVE/";
    static final String[] AD = {"Türkiye'nin siber güvenlik kurumunun (USOM) zararlı adres listesinde", "uluslararası kimlik avı listesinde (Phishing.Database)"}, ID = {"usom", "kimlikavi"};
    final File dizin; final long[][] liste = new long[2][]; volatile Set<String> ortak = new HashSet<>(), hep = new HashSet<>(), ucuncu = new HashSet<>(); final Context c;
    final Map<String, Integer> bellek = new ConcurrentHashMap<>(); JSONObject bilgi = new JSONObject(); volatile boolean suruyor;

    Koruma(Context c) { this.c = c; dizin = new File(c.getFilesDir(), "zararli");
    }
    /** Listeler arka planda okunur, açılışı bekletmez. */
    void hazirla() { Set<String> ortak = new HashSet<>(), hep = new HashSet<>(80000), ucuncu = new HashSet<>(80000);
        try { bilgi = new JSONObject(new String(Ag.oku(new File(dizin, "bilgi.json")), StandardCharsets.UTF_8)); } catch (Exception e) { }
        try (BufferedReader r = new BufferedReader(new InputStreamReader(c.getAssets().open("kabuk/ortak.txt")))) { for (String s; (s = r.readLine()) != null; ) if (!s.isEmpty()) ortak.add(s); } catch (IOException e) { }
        try (BufferedReader r = new BufferedReader(new InputStreamReader(c.getAssets().open("kabuk/reklam.txt")))) { for (String s; (s = r.readLine()) != null; ) if (s.length() > 1) (s.charAt(0) == '3' ? ucuncu : hep).add(s.substring(1)); } catch (IOException e) { }
        this.ortak = ortak; this.hep = hep; this.ucuncu = ucuncu; for (int i = 0; i < 2; i++) yukle(i);
    }
    void yukle(int i) { try { LongBuffer b = ByteBuffer.wrap(Ag.oku(new File(dizin, ID[i] + ".bin"))).asLongBuffer(); long[] a = new long[b.remaining()]; b.get(a); liste[i] = a; bellek.clear(); } catch (IOException e) { } }
    static long ozet(MessageDigest m, String h) { return ByteBuffer.wrap(m.digest(h.getBytes(StandardCharsets.UTF_8))).getLong(); }
    int sayi() { int n = 0; for (long[] a : liste) if (a != null) n += a.length; return n; }
    long zaman() { return bilgi.optLong("bak"); }

    /** Listede yoksa -1, varsa kaynağın sırası. */
    int bak(String h) {
        if (h.isEmpty() || !h.contains(".") || h.equals("gov.tr") || h.endsWith(".gov.tr")) return -1;
        Integer v = bellek.get(h); if (v != null) return v; int s = -1;
        try { MessageDigest m = MessageDigest.getInstance("SHA-1"); boolean ip = h.matches("[\\d.]+");
            for (String x = h; s < 0 && x.contains("."); x = x.substring(x.indexOf('.') + 1)) { if (!ortak.contains(x)) { long k = ozet(m, x); for (int i = 0; i < 2 && s < 0; i++) if (liste[i] != null && Arrays.binarySearch(liste[i], k) >= 0) s = i; } if (ip) break; }
        } catch (Exception e) { }
        if (bellek.size() > 5000) bellek.clear(); bellek.put(h, s); return s;
    }
    static String kok(String h) { String[] p = h.split("\\."); int n = p.length; if (n <= 2) return h; boolean iki = p[n - 1].length() == 2 && p[n - 2].matches("com|org|net|gov|edu|co|gen|web|bel|k12|av|dr|info|biz|ac"); int k = iki ? 3 : 2; return String.join(".", Arrays.copyOfRange(p, n - k, n)); }
    boolean reklam(String h, String sayfa) {
        if (h.isEmpty() || sayfa.isEmpty() || sayfa.endsWith("gov.tr")) return false; boolean dis = !kok(h).equals(kok(sayfa));
        for (String x = h; x.contains("."); x = x.substring(x.indexOf('.') + 1)) if (hep.contains(x) || (dis && ucuncu.contains(x))) return true;
        return false;
    }
    synchronized boolean guncelle(boolean zorla) {
        if (!zorla && System.currentTimeMillis() - zaman() < 20 * 3600_000L && sayi() > 0) return true; suruyor = true; boolean iyi = true;
        for (int i = 0; i < 2; i++) try {
            List<String> u = new ArrayList<>();
            if (i == 0) u.add(H + "elliotwutingfeng/USOM-Blocklists/main/urls.txt"); else for (String s : new TreeSet<>(Arrays.asList(Ag.al(P + "phishing-domains-ACTIVE.manifest.txt", null).metin().split("\\s+")))) if (s.matches("phishing-domains-ACTIVE\\d+\\.txt")) u.add(P + s);
            if (u.isEmpty()) throw new IOException("liste boş"); String et = liste[i] == null ? null : bilgi.optString(ID[i]); Ag.Yanit ilk = Ag.al(u.get(0), et); if (ilk.kod == 304) continue;
            long[] a = new long[1 << 19]; int n = 0; MessageDigest m = MessageDigest.getInstance("SHA-1");
            for (int j = 0; j < u.size(); j++) { byte[] b = j == 0 ? ilk.b : Ag.al(u.get(j), null).b; ilk.b = null; BufferedReader r = new BufferedReader(new InputStreamReader(new ByteArrayInputStream(b))); for (String s; (s = r.readLine()) != null; ) { s = s.trim().toLowerCase(Locale.ROOT); if (s.startsWith("www.")) s = s.substring(4); if (s.isEmpty() || s.charAt(0) == '#' || s.indexOf('/') >= 0 || s.indexOf('.') < 0 || ortak.contains(s)) continue; if (n == a.length) a = Arrays.copyOf(a, n * 2); a[n++] = ozet(m, s); } }
            if (n < 1000 || (liste[i] != null && n < liste[i].length / 2)) throw new IOException("liste kısa " + n); a = Arrays.copyOf(a, n); Arrays.sort(a);
            ByteBuffer o = ByteBuffer.allocate(n * 8); o.asLongBuffer().put(a); Ag.yaz(new File(dizin, ID[i] + ".bin"), o.array()); liste[i] = a; bellek.clear(); bilgi.put(ID[i], ilk.etag);
        } catch (Exception e) { iyi = false; android.util.Log.w("OG", "liste " + ID[i] + " " + e); }
        try { if (iyi) bilgi.put("bak", System.currentTimeMillis()); Ag.yaz(new File(dizin, "bilgi.json"), bilgi.toString().getBytes(StandardCharsets.UTF_8)); } catch (Exception e) { } suruyor = false; return iyi;
    }
}
