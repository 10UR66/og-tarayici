package tr.com.onurgorgulu.ogtarayici;

import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.zip.GZIPInputStream;
import org.json.*;

/** Firefox'un açık çeviri modellerini telefona indirir. Çeviriyi kabuktaki Bergamot motoru yapar, yazı dışarı gitmez. */
final class Cevirmen {
    static final String KAYIT = "https://storage.googleapis.com/moz-fx-translations-data--303e-prod-translations-data/db/models.json";
    final File dizin; JSONObject liste;
    Cevirmen(File d) { dizin = d; }
    synchronized JSONObject kayit() throws Exception {
        if (liste != null) return liste; File f = new File(dizin, "liste.json"); JSONObject eski = null; try { eski = new JSONObject(new String(Ag.oku(f), StandardCharsets.UTF_8)); } catch (Exception e) { }
        if (eski != null && System.currentTimeMillis() - f.lastModified() < 14 * 864e5) return liste = eski;
        try { JSONObject j = new JSONObject(Ag.al(KAYIT, null).metin()), m = j.getJSONObject("models"), o = new JSONObject().put("kok", j.getString("baseUrl")), om = new JSONObject();
            for (Iterator<String> it = m.keys(); it.hasNext(); ) { String k = it.next(); if (!k.equals("en-tr") && !k.endsWith("-en")) continue; JSONArray l = m.getJSONArray(k); JSONObject x = null; for (int t = 0; t < 2 && x == null; t++) for (int i = 0; i < l.length() && x == null; i++) { String s = l.getJSONObject(i).optString("releaseStatus").toLowerCase(Locale.ROOT); if (t == 0 ? s.equals("release") : s.startsWith("release")) x = l.getJSONObject(i); }
                if (x == null) continue; JSONObject g = x.getJSONObject("files"); JSONArray d = new JSONArray(); for (String a : new String[]{"model", "lexicalShortlist", "vocab", "srcVocab", "trgVocab"}) if (g.optJSONObject(a) != null) { JSONObject z = g.getJSONObject(a); d.put(new JSONObject().put("p", z.getString("path")).put("h", z.optString("uncompressedHash"))); } k = k.replaceFirst("^zh[^-]*-(?=en)", "zh-"); if (!om.has(k)) om.put(k, d); }
            o.put("m", om); Ag.yaz(f, o.toString().getBytes(StandardCharsets.UTF_8)); return liste = o;
        } catch (Exception e) { if (eski != null) return liste = eski; throw e; }
    }
    static String[] ciftler(String d) { return d.equals("en") ? new String[]{"en-tr"} : new String[]{d + "-en", "en-tr"}; }
    /** Gerekli paketleri hazırlar; [{cift, dosyalar:[ad...]}] döner. Dil yoksa null. */
    synchronized JSONArray hazirla(String dil, Runnable inecek) throws Exception {
        JSONObject k = kayit(), m = k.getJSONObject("m"); JSONArray r = new JSONArray(); boolean dendi = false; for (String c : ciftler(dil)) if (!m.has(c)) return null;
        for (String c : ciftler(dil)) { JSONArray d = m.getJSONArray(c), adlar = new JSONArray(); for (int i = 0; i < d.length(); i++) { JSONObject z = d.getJSONObject(i); String p = z.getString("p"), ad = Ag.sha256(p.getBytes(StandardCharsets.UTF_8)).substring(0, 10) + "-" + p.substring(p.lastIndexOf('/') + 1).replaceFirst("\\.gz$", ""); File f = new File(dizin, c + "/" + ad);
                if (!f.exists()) { if (!dendi && inecek != null) { dendi = true; inecek.run(); } byte[] b = Ag.al(k.getString("kok") + "/" + p, null).b; if (b.length > 2 && b[0] == 0x1f && (b[1] & 255) == 0x8b) b = Ag.oku(new GZIPInputStream(new ByteArrayInputStream(b))); String h = z.optString("h"); if (!h.isEmpty() && !h.equals(Ag.sha256(b))) throw new IOException("paket bozuk indi"); Ag.yaz(f, b); } adlar.put(c + "/" + ad); }
            r.put(new JSONObject().put("cift", c).put("dosya", adlar)); }
        return r;
    }
}
