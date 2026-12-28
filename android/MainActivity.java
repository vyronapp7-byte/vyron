package app.vyron.preview;
import android.app.*;
import android.content.*;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.WindowInsets;
import android.webkit.*;
import android.print.*;
import android.widget.FrameLayout;
import android.widget.Toast;
import java.io.*;
public final class MainActivity extends Activity {
 WebView w;
 ValueCallback<Uri[]> cb;
 String pending;
 final String endpoint="https://appassets.androidplatform.net/VYRON.html";
 @Override public void onCreate(Bundle b){
  super.onCreate(b);
  getWindow().setStatusBarColor(0xff0b0b10);
  getWindow().setNavigationBarColor(0xff0b0b10);
  getWindow().setBackgroundDrawable(new android.graphics.drawable.ColorDrawable(0xff0b0b10));
  w=new WebView(this);
  w.setBackgroundColor(0xff0b0b10);
  // Reduce el área real del WebView, incluido el menú fijo y los diálogos.
  FrameLayout safeArea=new FrameLayout(this);
  safeArea.setBackgroundColor(0xff0b0b10);
  safeArea.addView(w,FrameLayout.LayoutParams.MATCH_PARENT,FrameLayout.LayoutParams.MATCH_PARENT);
  if(Build.VERSION.SDK_INT>=30){
   getWindow().setDecorFitsSystemWindows(false);
   safeArea.setOnApplyWindowInsetsListener((view,insets)->{
    int handled=WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime();
    Insets space=insets.getInsets(handled);
    view.setPadding(space.left,space.top,space.right,space.bottom);
    // Notifica también cuando se oculta el teclado sin duplicar los márgenes en CSS.
    return new WindowInsets.Builder(insets).setInsets(handled,Insets.NONE).build();
   });
  }else{
   // Android 8 a 10 conserva el ajuste de ventana clásico con adjustResize.
   safeArea.setFitsSystemWindows(true);
  }
  setContentView(safeArea);
  safeArea.requestApplyInsets();
  WebSettings s=w.getSettings();
  s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setAllowFileAccess(false);s.setAllowContentAccess(false);s.setBlockNetworkLoads(true);
  w.setWebViewClient(new WebViewClient(){
    @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest r){
     if(endpoint.equals(r.getUrl().toString()))try{return new WebResourceResponse("text/html","UTF-8",getAssets().open("VYRON.html"));}catch(IOException e){}
     return new WebResourceResponse("text/plain","UTF-8",new ByteArrayInputStream(new byte[0]));
    }
    @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return !endpoint.equals(r.getUrl().toString());}
  });
  w.setWebChromeClient(new WebChromeClient(){
   @Override public boolean onShowFileChooser(WebView view,ValueCallback<Uri[]> callback,FileChooserParams params){
    if(cb!=null)cb.onReceiveValue(null);cb=callback;
    startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).setType("*/*").addCategory(Intent.CATEGORY_OPENABLE),11);return true;
   }
  });
  w.addJavascriptInterface(new Object(){
   @JavascriptInterface public void saveJson(String data){runOnUiThread(()->{
    pending=data;startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).setType("application/json").putExtra(Intent.EXTRA_TITLE,"VYRON.json"),12);
   });}
   @JavascriptInterface public void printPdf(){runOnUiThread(()->((PrintManager)getSystemService(PRINT_SERVICE)).print("VYRON",w.createPrintDocumentAdapter("VYRON"),null));}
  },"VyronLocal");
  w.loadUrl(endpoint);
 }
 @Override protected void onActivityResult(int request,int result, Intent i){
  super.onActivityResult(request,result,i);
  Uri uri=result==RESULT_OK&&i!=null?i.getData():null;
  if(request==11&&cb!=null){cb.onReceiveValue(uri==null?null:new Uri[]{uri});cb=null;}
  if(request==12&&uri!=null&&pending!=null){
    try(OutputStream out=getContentResolver().openOutputStream(uri)){out.write(pending.getBytes("UTF-8"));}
    catch(Exception e){Toast.makeText(this,"No se ha podido guardar la copia",Toast.LENGTH_LONG).show();}
    pending=null;
  }
 }
 @Override public void onBackPressed(){w.evaluateJavascript("window.vyronBack?.()===true",v->{if(!"true".equals(v))moveTaskToBack(true);});}
}
