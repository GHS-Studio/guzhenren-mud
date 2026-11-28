package com.guzhenren.mud;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.os.Bundle;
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
import java.io.OutputStreamWriter;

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

    /** 将 WebView 存档读写重定向到外部 JSON 文件，网页端仍使用 localStorage。 */
    public final class SaveBridge {
        private File getSaveDirectory() {
            File base = getExternalFilesDir(null);
            return base == null ? null : new File(base, "saves");
        }

        private File getSaveFile(String key) {
            if (key == null || !key.matches("[A-Za-z0-9_-]{1,64}")) return null;
            File dir = getSaveDirectory();
            return dir == null ? null : new File(dir, key + ".json");
        }

        @JavascriptInterface
        public synchronized String read(String key) {
            File file = getSaveFile(key);
            if (file == null || !file.isFile()) return null;
            try (FileInputStream input = new FileInputStream(file);
                 ByteArrayOutputStream output = new ByteArrayOutputStream()) {
                byte[] buffer = new byte[8192];
                int count;
                while ((count = input.read(buffer)) != -1) output.write(buffer, 0, count);
                return new String(output.toByteArray(), "UTF-8");
            } catch (IOException e) {
                return null;
            }
        }

        @JavascriptInterface
        public synchronized boolean write(String key, String value) {
            File file = getSaveFile(key);
            if (file == null || value == null) return false;
            File dir = file.getParentFile();
            if (!dir.isDirectory() && !dir.mkdirs()) return false;
            File temp = new File(dir, file.getName() + ".tmp");
            try (OutputStreamWriter writer = new OutputStreamWriter(new FileOutputStream(temp), "UTF-8")) {
                writer.write(value);
            } catch (IOException e) {
                temp.delete();
                return false;
            }
            if (temp.renameTo(file)) return true;
            if (file.exists() && file.delete() && temp.renameTo(file)) return true;
            temp.delete();
            return false;
        }

        @JavascriptInterface
        public synchronized boolean remove(String key) {
            File file = getSaveFile(key);
            return file != null && (!file.exists() || file.delete());
        }

        @JavascriptInterface
        public String getSavePath() {
            File dir = getSaveDirectory();
            return dir == null ? "外部存储不可用" : dir.getAbsolutePath();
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
