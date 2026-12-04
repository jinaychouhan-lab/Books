package com.oneeight.books;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Color;
import android.graphics.Matrix;
import android.media.ExifInterface;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.provider.Settings;
import android.util.Base64;
import android.util.DisplayMetrics;
import android.util.Log;
import android.view.View;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.ConsoleMessage;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import androidx.core.content.FileProvider;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

/** BOOKS. for Android: a full-screen WebView running the same app as the iPhone version,
 *  with a small native bridge ("Native") for files, sharing, photos and storage access. */
public class MainActivity extends Activity {
    private static final String TAG = "BOOKS";
    private static final int REQ_PICK = 41, REQ_CAMERA = 42, REQ_PERM = 43;
    private static final int MAX_PHOTO = 1600;

    private WebView web;
    private SharedPreferences prefs;
    private String pendingCb;
    private File cameraFile;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        prefs = getSharedPreferences("books", MODE_PRIVATE);
        paintSystemBars();

        web = new WebView(this);
        web.setBackgroundColor(isDark() ? Color.BLACK : Color.rgb(243, 244, 246));
        setContentView(web);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setTextZoom(100);
        s.setSupportZoom(false);

        web.addJavascriptInterface(new Bridge(), "Native");
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onConsoleMessage(ConsoleMessage m) {
                Log.d(TAG, m.message() + " (line " + m.lineNumber() + ")");
                return true;
            }
        });
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                String u = request.getUrl().toString();
                if (u.startsWith("https://books.local") || u.startsWith("about:") || u.startsWith("data:")) return false;
                openExternal(u);
                return true;
            }
        });
        web.loadDataWithBaseURL("https://books.local/", readAsset("index.html"), "text/html", "utf-8", null);
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (web != null) web.evaluateJavascript("window.__onResume && window.__onResume()", null);
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("window.__back ? window.__back() : 'exit'", value -> {
            if (!"\"h\"".equals(value)) moveTaskToBack(true);
        });
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        web.evaluateJavascript("window.__onResume && window.__onResume()", null);
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        String cb = pendingCb;
        pendingCb = null;
        if (cb == null) return;
        String b64 = "";
        try {
            if (resultCode == RESULT_OK) {
                if (requestCode == REQ_PICK && data != null && data.getData() != null) b64 = loadScaledJpeg(data.getData());
                else if (requestCode == REQ_CAMERA && cameraFile != null && cameraFile.exists()) b64 = loadScaledJpeg(Uri.fromFile(cameraFile));
            }
        } catch (Exception e) {
            Log.e(TAG, "Photo failed", e);
            toast("Could not read that photo");
        }
        callback(cb, b64);
    }

    /* ---------------- helpers ---------------- */

    private boolean isDark() {
        return (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
    }

    @SuppressWarnings("deprecation")
    private void paintSystemBars() {
        Window w = getWindow();
        w.addFlags(WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS);
        boolean dark = isDark();
        w.setStatusBarColor(dark ? Color.BLACK : Color.rgb(243, 244, 246));
        w.setNavigationBarColor(dark ? Color.rgb(19, 20, 22) : Color.WHITE);
        int flags = 0;
        if (!dark) {
            flags |= View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
            if (Build.VERSION.SDK_INT >= 26) flags |= View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
        }
        w.getDecorView().setSystemUiVisibility(flags);
    }

    private String readAsset(String name) {
        try (InputStream in = getAssets().open(name)) {
            return new String(readStream(in), StandardCharsets.UTF_8);
        } catch (Exception e) {
            return "<h3 style='font-family:sans-serif;padding:24px'>BOOKS. could not load: " + e + "</h3>";
        }
    }

    private static byte[] readStream(InputStream in) throws java.io.IOException {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        byte[] buf = new byte[16384];
        int n;
        while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
        return out.toByteArray();
    }

    private static byte[] readFile(File f) throws java.io.IOException {
        try (InputStream in = new FileInputStream(f)) {
            return readStream(in);
        }
    }

    private static boolean writeFile(String path, byte[] bytes) {
        try {
            File target = new File(path);
            File parent = target.getParentFile();
            if (parent != null && !parent.isDirectory()) parent.mkdirs();
            File tmp = new File(path + ".tmp");
            try (OutputStream out = new FileOutputStream(tmp)) {
                out.write(bytes);
            }
            if (target.exists() && !target.delete()) return false;
            return tmp.renameTo(target);
        } catch (Exception e) {
            Log.e(TAG, "write " + path, e);
            return false;
        }
    }

    private static boolean deleteRecursive(File f) {
        if (f.isDirectory()) {
            File[] kids = f.listFiles();
            if (kids != null) for (File k : kids) deleteRecursive(k);
        }
        return f.delete();
    }

    private boolean hasPublicAccess() {
        if (Build.VERSION.SDK_INT >= 30) return Environment.isExternalStorageManager();
        return checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE) == PackageManager.PERMISSION_GRANTED;
    }

    private void requestPublicAccess() {
        if (Build.VERSION.SDK_INT >= 30) {
            try {
                startActivity(new Intent(Settings.ACTION_MANAGE_APP_ALL_FILES_ACCESS_PERMISSION, Uri.parse("package:" + getPackageName())));
            } catch (Exception e) {
                startActivity(new Intent(Settings.ACTION_MANAGE_ALL_FILES_ACCESS_PERMISSION));
            }
        } else {
            requestPermissions(new String[]{Manifest.permission.WRITE_EXTERNAL_STORAGE, Manifest.permission.READ_EXTERNAL_STORAGE}, REQ_PERM);
        }
    }

    private String docsDir() {
        if ("public".equals(prefs.getString("storage", "")) && hasPublicAccess()) {
            File d = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOCUMENTS);
            if (!d.isDirectory()) d.mkdirs();
            return d.getAbsolutePath();
        }
        File d = getExternalFilesDir(null);
        if (d == null) d = getFilesDir();
        return d.getAbsolutePath();
    }

    private Uri uriFor(File f) {
        return FileProvider.getUriForFile(this, getPackageName() + ".files", f);
    }

    private void shareFile(String path, String mime) {
        try {
            File f = new File(path);
            Uri u = uriFor(f);
            Intent send = new Intent(Intent.ACTION_SEND);
            send.setType(mime);
            send.putExtra(Intent.EXTRA_STREAM, u);
            send.putExtra(Intent.EXTRA_SUBJECT, f.getName());
            send.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            Intent chooser = Intent.createChooser(send, f.getName());
            chooser.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            startActivity(chooser);
        } catch (Exception e) {
            Log.e(TAG, "share", e);
            toast("Could not share: " + e.getMessage());
        }
    }

    private void openFile(String path, String mime) {
        try {
            Intent i = new Intent(Intent.ACTION_VIEW);
            i.setDataAndType(uriFor(new File(path)), mime);
            i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            startActivity(i);
        } catch (Exception e) {
            shareFile(path, mime);
        }
    }

    private void openFolder(String path) {
        String rel = path.replaceFirst("^/storage/emulated/0/?", "");
        if (!rel.equals(path)) {
            try {
                Uri u = Uri.parse("content://com.android.externalstorage.documents/document/primary%3A" + Uri.encode(rel));
                Intent i = new Intent(Intent.ACTION_VIEW);
                i.setDataAndType(u, "vnd.android.document/directory");
                i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                startActivity(i);
                return;
            } catch (Exception ignored) {
            }
        }
        Toast.makeText(this, "BOOKS folder: " + path, Toast.LENGTH_LONG).show();
    }

    private void openExternal(String url) {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
        } catch (Exception e) {
            toast("No app can open this link");
        }
    }

    private void toast(String msg) {
        runOnUiThread(() -> Toast.makeText(this, msg, Toast.LENGTH_SHORT).show());
    }

    private void callback(String id, String value) {
        final String js = "window.__nativeCb(" + JSONObject.quote(id) + "," + JSONObject.quote(value == null ? "" : value) + ")";
        runOnUiThread(() -> web.evaluateJavascript(js, null));
    }

    /** Decodes a photo, fixes camera rotation, shrinks it to MAX_PHOTO px and returns JPEG base64. */
    private String loadScaledJpeg(Uri uri) throws Exception {
        BitmapFactory.Options bounds = new BitmapFactory.Options();
        bounds.inJustDecodeBounds = true;
        try (InputStream in = getContentResolver().openInputStream(uri)) {
            BitmapFactory.decodeStream(in, null, bounds);
        }
        int sample = 1;
        while (Math.max(bounds.outWidth, bounds.outHeight) / (sample * 2) >= MAX_PHOTO) sample *= 2;
        BitmapFactory.Options opts = new BitmapFactory.Options();
        opts.inSampleSize = sample;
        Bitmap bmp;
        try (InputStream in = getContentResolver().openInputStream(uri)) {
            bmp = BitmapFactory.decodeStream(in, null, opts);
        }
        if (bmp == null) throw new Exception("Not an image");
        int rotate = 0;
        try (InputStream in = getContentResolver().openInputStream(uri)) {
            int o = new ExifInterface(in).getAttributeInt(ExifInterface.TAG_ORIENTATION, ExifInterface.ORIENTATION_NORMAL);
            if (o == ExifInterface.ORIENTATION_ROTATE_90) rotate = 90;
            else if (o == ExifInterface.ORIENTATION_ROTATE_180) rotate = 180;
            else if (o == ExifInterface.ORIENTATION_ROTATE_270) rotate = 270;
        } catch (Exception ignored) {
        }
        float k = Math.min(1f, (float) MAX_PHOTO / Math.max(bmp.getWidth(), bmp.getHeight()));
        Matrix m = new Matrix();
        if (k < 1f) m.postScale(k, k);
        if (rotate != 0) m.postRotate(rotate);
        Bitmap out = (k < 1f || rotate != 0) ? Bitmap.createBitmap(bmp, 0, 0, bmp.getWidth(), bmp.getHeight(), m, true) : bmp;
        ByteArrayOutputStream jpg = new ByteArrayOutputStream();
        out.compress(Bitmap.CompressFormat.JPEG, 85, jpg);
        return Base64.encodeToString(jpg.toByteArray(), Base64.NO_WRAP);
    }

    /* ---------------- bridge exposed to JavaScript as window.Native ---------------- */

    public class Bridge {
        @JavascriptInterface public String docsDir() { return MainActivity.this.docsDir(); }
        @JavascriptInterface public String storageMode() { return prefs.getString("storage", ""); }
        @JavascriptInterface public void setStorageMode(String mode) { prefs.edit().putString("storage", mode).apply(); }
        @JavascriptInterface public boolean hasPublicAccess() { return MainActivity.this.hasPublicAccess(); }
        @JavascriptInterface public void requestPublicAccess() { runOnUiThread(MainActivity.this::requestPublicAccess); }

        @JavascriptInterface public boolean exists(String p) { return new File(p).exists(); }
        @JavascriptInterface public boolean isDir(String p) { return new File(p).isDirectory(); }
        @JavascriptInterface public boolean mkdirs(String p) { File d = new File(p); return d.isDirectory() || d.mkdirs(); }
        @JavascriptInterface public boolean remove(String p) { return deleteRecursive(new File(p)); }

        @JavascriptInterface public String readText(String p) {
            try { return new String(readFile(new File(p)), StandardCharsets.UTF_8); } catch (Exception e) { return null; }
        }
        @JavascriptInterface public boolean writeText(String p, String text) {
            return writeFile(p, text.getBytes(StandardCharsets.UTF_8));
        }
        @JavascriptInterface public String readB64(String p) {
            try { return Base64.encodeToString(readFile(new File(p)), Base64.NO_WRAP); } catch (Exception e) { return null; }
        }
        @JavascriptInterface public boolean writeB64(String p, String b64) {
            try { return writeFile(p, Base64.decode(b64, Base64.DEFAULT)); } catch (Exception e) { return false; }
        }
        @JavascriptInterface public String list(String p) {
            JSONArray a = new JSONArray();
            String[] names = new File(p).list();
            if (names != null) for (String n : names) if (!n.endsWith(".tmp")) a.put(n);
            return a.toString();
        }

        @JavascriptInterface public void shareFile(String p, String mime) { runOnUiThread(() -> MainActivity.this.shareFile(p, mime)); }
        @JavascriptInterface public void openFile(String p, String mime) { runOnUiThread(() -> MainActivity.this.openFile(p, mime)); }
        @JavascriptInterface public void openFolder(String p) { runOnUiThread(() -> MainActivity.this.openFolder(p)); }
        @JavascriptInterface public void openUrl(String url) { runOnUiThread(() -> openExternal(url)); }
        @JavascriptInterface public void shareText(String text) {
            runOnUiThread(() -> {
                Intent i = new Intent(Intent.ACTION_SEND);
                i.setType("text/plain");
                i.putExtra(Intent.EXTRA_TEXT, text);
                startActivity(Intent.createChooser(i, "Share"));
            });
        }

        @JavascriptInterface public void pickImage(String cb) {
            runOnUiThread(() -> {
                pendingCb = cb;
                Intent i = new Intent(Intent.ACTION_GET_CONTENT);
                i.setType("image/*");
                i.addCategory(Intent.CATEGORY_OPENABLE);
                try {
                    startActivityForResult(Intent.createChooser(i, "Bill photo"), REQ_PICK);
                } catch (Exception e) {
                    pendingCb = null;
                    callback(cb, "");
                }
            });
        }
        @JavascriptInterface public void takePhoto(String cb) {
            runOnUiThread(() -> {
                try {
                    pendingCb = cb;
                    cameraFile = new File(getCacheDir(), "camera.jpg");
                    if (cameraFile.exists()) cameraFile.delete();
                    Intent i = new Intent(MediaStore.ACTION_IMAGE_CAPTURE);
                    i.putExtra(MediaStore.EXTRA_OUTPUT, uriFor(cameraFile));
                    i.addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    startActivityForResult(i, REQ_CAMERA);
                } catch (Exception e) {
                    pendingCb = null;
                    toast("No camera app found");
                    callback(cb, "");
                }
            });
        }

        @JavascriptInterface public String prefGet(String k) { return prefs.getString("kc_" + k, null); }
        @JavascriptInterface public void prefSet(String k, String v) { prefs.edit().putString("kc_" + k, v).apply(); }
        @JavascriptInterface public void prefRemove(String k) { prefs.edit().remove("kc_" + k).apply(); }

        @JavascriptInterface public String deviceInfo() {
            try {
                DisplayMetrics dm = getResources().getDisplayMetrics();
                JSONObject o = new JSONObject();
                o.put("model", Build.MANUFACTURER + " " + Build.MODEL);
                o.put("release", "Android " + Build.VERSION.RELEASE + " (SDK " + Build.VERSION.SDK_INT + ")");
                o.put("dark", isDark());
                o.put("w", Math.round(dm.widthPixels / dm.density));
                o.put("h", Math.round(dm.heightPixels / dm.density));
                return o.toString();
            } catch (Exception e) {
                return "{}";
            }
        }
        @JavascriptInterface public void toast(String msg) { MainActivity.this.toast(msg); }
    }
}
