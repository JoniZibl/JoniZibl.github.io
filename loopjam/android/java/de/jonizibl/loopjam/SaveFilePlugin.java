package de.jonizibl.loopjam;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.util.Base64;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;

/**
 * Speichert eine in der App erzeugte Datei (WAV, ZIP, MIDI) über den Speichern-Dialog von Android.
 * Die App schickt die Datei in Stücken (begin, append …), save öffnet den Dialog. Braucht keine Berechtigung.
 */
@CapacitorPlugin(name = "SaveFile")
public class SaveFilePlugin extends Plugin {

    private File tmp() {
        return new File(getContext().getCacheDir(), "export.tmp");
    }

    @PluginMethod
    public void begin(PluginCall call) {
        try (FileOutputStream out = new FileOutputStream(tmp(), false)) {
            call.resolve();
        } catch (IOException e) {
            call.reject("Zwischenspeicher nicht beschreibbar", e);
        }
    }

    @PluginMethod
    public void append(PluginCall call) {
        String data = call.getString("data");
        if (data == null) {
            call.reject("Keine Daten");
            return;
        }
        try (FileOutputStream out = new FileOutputStream(tmp(), true)) {
            out.write(Base64.decode(data, Base64.DEFAULT));
            call.resolve();
        } catch (IOException | IllegalArgumentException e) {
            call.reject("Zwischenspeichern fehlgeschlagen", e);
        }
    }

    @PluginMethod
    public void save(PluginCall call) {
        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType(call.getString("type", "application/octet-stream"));
        intent.putExtra(Intent.EXTRA_TITLE, call.getString("name", "Loopaloo"));
        try {
            startActivityForResult(call, intent, "saved");
        } catch (ActivityNotFoundException e) {
            call.reject("Kein Speichern-Dialog vorhanden", e);
        }
    }

    @ActivityCallback
    private void saved(PluginCall call, ActivityResult result) {
        if (call == null) return;
        Uri uri = result.getData() == null ? null : result.getData().getData();
        if (result.getResultCode() != Activity.RESULT_OK || uri == null) {
            tmp().delete();
            finish(call, false);
            return;
        }
        // Kopieren kann bei großen Dateien dauern, deshalb nicht im Anzeige-Thread
        new Thread(() -> {
            try (
                InputStream in = new FileInputStream(tmp());
                OutputStream out = getContext().getContentResolver().openOutputStream(uri, "w")
            ) {
                if (out == null) throw new IOException("Ziel nicht beschreibbar");
                byte[] buf = new byte[65536];
                int n;
                while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
                out.flush();
            } catch (Exception e) {
                call.reject("Speichern fehlgeschlagen", e);
                return;
            }
            tmp().delete();
            finish(call, true);
        }).start();
    }

    private void finish(PluginCall call, boolean saved) {
        JSObject r = new JSObject();
        r.put("saved", saved);
        call.resolve(r);
    }
}
