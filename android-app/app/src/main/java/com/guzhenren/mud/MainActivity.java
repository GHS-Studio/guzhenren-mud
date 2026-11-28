package com.guzhenren.mud;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ContentResolver;
import android.content.ContentUris;
import android.content.ContentValues;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.view.KeyEvent;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;

/**
 * 蛊真人修仙模拟器 - 主 Activity
 * 使用 WebView 加载 assets/game/index.html 本地游戏。
 * 存档通过 GzSave 桥接写入应用外部存储目录。
 */
public class MainActivity extends Activity {

    private WebView webView;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        // 保持屏幕常亮
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);

        webView = new WebView(this);
        setContentView(webView);

        // Android 9 及以下写入公共 Download 目录需要存储权限；Android 10+ 走 MediaStore。
        if (Build.VERSION.SDK_INT >= 23 && Build.VERSION.SDK_INT <= 28 &&
                checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.WRITE_EXTERNAL_STORAGE}, 1001);
        }

        WebSettings settings = webView.getSettings();
        // 启用 JS 与本地存储（游戏逻辑与存档依赖）
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        // 允许 file 协议下加载本地资源
        settings.setAllowFileAccess(true);
        settings.setAllowFileAccessFromFileURLs(true);
        settings.setAllowUniversalAccessFromFileURLs(true);
        // 自适应屏幕
        settings.setUseWideViewPort(true);
        settings.setLoadWithOverviewMode(true);
        settings.setSupportZoom(false);
        settings.setBuiltInZoomControls(false);
        // 缓存
        settings.setCacheMode(WebSettings.LOAD_DEFAULT);

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return false;
            }
        });
        webView.setWebChromeClient(new WebChromeClient());
        webView.addJavascriptInterface(new SaveBridge(), "GzSave");
        // 加载本地游戏首页
        webView.loadUrl("file:///android_asset/game/index.html");
    }

    /** 存档写入公共 Download/guzhenren_saves，Android 10+ 使用 MediaStore。 */
    public final class SaveBridge {
        private final String SAVE_FOLDER = "guzhenren_saves";
        private final String RELATIVE_PATH = Environment.DIRECTORY_DOWNLOADS + "/" + SAVE_FOLDER + "/";
        private String lastError = "";

        public SaveBridge() {
            migrateAppSpecificSaves();
        }

        private String getFileName(String key) {
            if (key == null || !key.matches("[A-Za-z0-9_-]{1,64}")) return null;
            return key + ".json";
        }

        private File getPublicSaveDirectory() {
            return new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS), SAVE_FOLDER);
        }

        private String readStream(InputStream input) throws IOException {
            ByteArrayOutputStream output = new ByteArrayOutputStream();
            byte[] buffer = new byte[8192];
            int count;
            while ((count = input.read(buffer)) != -1) output.write(buffer, 0, count);
            return new String(output.toByteArray(), "UTF-8");
        }

        private String readFile(File file) throws IOException {
            try (FileInputStream input = new FileInputStream(file)) {
                return readStream(input);
            }
        }

        private Uri findDownloadFile(String fileName) {
            ContentResolver resolver = getContentResolver();
            Uri collection = MediaStore.Downloads.EXTERNAL_CONTENT_URI;
            String[] projection = {MediaStore.Downloads._ID};
            String selection = MediaStore.Downloads.DISPLAY_NAME + "=? AND " + MediaStore.Downloads.RELATIVE_PATH + "=?";
            String[] args = {fileName, RELATIVE_PATH};
            try (Cursor cursor = resolver.query(collection, projection, selection, args, null)) {
                if (cursor != null && cursor.moveToFirst()) {
                    return ContentUris.withAppendedId(collection, cursor.getLong(0));
                }
            }
            return null;
        }

        @JavascriptInterface
        public synchronized String read(String key) {
            String fileName = getFileName(key);
            if (fileName == null) return null;
            try {
                if (Build.VERSION.SDK_INT >= 29) {
                    Uri uri = findDownloadFile(fileName);
                    if (uri == null) return null;
                    try (InputStream input = getContentResolver().openInputStream(uri)) {
                        return input == null ? null : readStream(input);
                    }
                }
                File file = new File(getPublicSaveDirectory(), fileName);
                return file.isFile() ? readFile(file) : null;
            } catch (IOException | SecurityException e) {
                lastError = e.toString();
                return null;
            }
        }

        @JavascriptInterface
        public synchronized boolean write(String key, String value) {
            String fileName = getFileName(key);
            lastError = "";
            if (fileName == null || value == null) {
                lastError = "存档参数无效";
                return false;
            }
            try {
                if (Build.VERSION.SDK_INT >= 29) {
                    ContentResolver resolver = getContentResolver();
                    Uri uri = findDownloadFile(fileName);
                    if (uri == null) {
                        ContentValues values = new ContentValues();
                        values.put(MediaStore.Downloads.DISPLAY_NAME, fileName);
                        values.put(MediaStore.Downloads.MIME_TYPE, "application/json");
                        values.put(MediaStore.Downloads.RELATIVE_PATH, RELATIVE_PATH);
                        uri = resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
                    }
                    if (uri == null) {
                        lastError = "无法在 Download 创建存档文件";
                        return false;
                    }
                    try (OutputStream output = resolver.openOutputStream(uri, "wt")) {
                        if (output == null) {
                            lastError = "无法打开存档文件";
                            return false;
                        }
                        output.write(value.getBytes("UTF-8"));
                        output.flush();
                    }
                    return true;
                }

                File dir = getPublicSaveDirectory();
                if (!dir.isDirectory() && !dir.mkdirs()) {
                    lastError = "无法创建目录，请检查存储权限";
                    return false;
                }
                File file = new File(dir, fileName);
                File temp = new File(dir, fileName + ".tmp");
                try (FileOutputStream output = new FileOutputStream(temp)) {
                    output.write(value.getBytes("UTF-8"));
                    output.flush();
                }
                if (temp.renameTo(file)) return true;
                if (file.exists() && file.delete() && temp.renameTo(file)) return true;
                temp.delete();
                lastError = "无法替换存档文件";
                return false;
            } catch (IOException | SecurityException e) {
                lastError = e.toString();
                return false;
            }
        }

        @JavascriptInterface
        public synchronized boolean remove(String key) {
            String fileName = getFileName(key);
            if (fileName == null) return false;
            try {
                if (Build.VERSION.SDK_INT >= 29) {
                    Uri uri = findDownloadFile(fileName);
                    return uri == null || getContentResolver().delete(uri, null, null) > 0;
                }
                File file = new File(getPublicSaveDirectory(), fileName);
                return !file.exists() || file.delete();
            } catch (SecurityException e) {
                lastError = e.toString();
                return false;
            }
        }

        @JavascriptInterface
        public String getSavePath() {
            return getPublicSaveDirectory().getAbsolutePath();
        }

        @JavascriptInterface
        public String getLastError() {
            return lastError;
        }

        /** 兼容上一版 Android/data/com.guzhenren.mud/files/saves 中的 JSON。 */
        private void migrateAppSpecificSaves() {
            File base = getExternalFilesDir(null);
            if (base == null) return;
            File[] files = new File(base, "saves").listFiles();
            if (files == null) return;
            for (File file : files) {
                String name = file.getName();
                if (!file.isFile() || !name.endsWith(".json")) continue;
                String key = name.substring(0, name.length() - 5);
                try {
                    if (read(key) != null) continue;
                    if (write(key, readFile(file))) file.delete();
                } catch (IOException | SecurityException ignored) {
                }
            }
        }
    }

    @Override
    public boolean onKeyDown(int keyCode, KeyEvent event) {
        // 拦截返回键交由网页处理（可选）
        if (keyCode == KeyEvent.KEYCODE_BACK && webView != null && webView.canGoBack()) {
            webView.goBack();
            return true;
        }
        return super.onKeyDown(keyCode, event);
    }

    @Override
    protected void onPause() {
        super.onPause();
        if (webView != null) webView.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (webView != null) webView.onResume();
    }

    @Override
    protected void onDestroy() {
        if (webView != null) {
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }
}
