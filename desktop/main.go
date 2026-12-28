package main

import (
	_ "embed"
	"log"
	"net/url"
	"os"
	"path/filepath"
	"unsafe"

	"github.com/jchv/go-webview2"
	"golang.org/x/sys/windows"
)

//go:embed VYRON.html
var page []byte

// Keep native snap, resize and caption buttons. COLORREF is 0x00BBGGRR.
func styleFrame(hwnd uintptr) {
	const (
		darkMode     = 20
		borderColor  = 34
		captionColor = 35
		textColor    = 36
	)
	user := windows.NewLazySystemDLL("user32.dll")
	var access struct {
		size, flags uint32
		scheme      *uint16
	}
	access.size = uint32(unsafe.Sizeof(access))
	ok, _, _ := user.NewProc("SystemParametersInfoW").Call(0x42, uintptr(access.size), uintptr(unsafe.Pointer(&access)), 0)
	if ok != 0 && access.flags&1 != 0 {
		return
	} // SPI_GETHIGHCONTRAST
	attr := windows.NewLazySystemDLL("dwmapi.dll").NewProc("DwmSetWindowAttribute")
	if attr.Find() != nil {
		return
	}
	set := func(id uintptr, value uint32) bool {
		hr, _, _ := attr.Call(hwnd, id, uintptr(unsafe.Pointer(&value)), unsafe.Sizeof(value))
		return int32(hr) >= 0
	}
	if !set(darkMode, 1) {
		set(19, 1)
	} // pre-20H1
	if set(captionColor, 0x00100B0B) {
		set(textColor, 0x00FBF5F6)
		set(borderColor, 0x00251E1D)
	}
	const frameChanged = 0x20 | 0x01 | 0x02 | 0x04 | 0x10
	user.NewProc("SetWindowPos").Call(hwnd, 0, 0, 0, 0, 0, frameChanged)
}

func main() {
	root, err := os.UserConfigDir()
	if err != nil {
		log.Fatal(err)
	}
	dir := filepath.Join(root, "VYRON")
	if err = os.MkdirAll(dir, 0700); err != nil {
		log.Fatal(err)
	}
	file := filepath.Join(dir, "VYRON.html")
	if err = os.WriteFile(file, page, 0600); err != nil {
		log.Fatal(err)
	}
	w := webview2.NewWithOptions(webview2.WebViewOptions{DataPath: filepath.Join(dir, "WebView"), AutoFocus: true, WindowOptions: webview2.WindowOptions{Title: "VYRON 0.3 · Entrenamiento", Width: 1280, Height: 840, Center: true, IconId: 1}})
	if w == nil {
		log.Fatal("WebView2 no disponible")
	}
	defer w.Destroy()
	styleFrame(uintptr(w.Window()))
	path := url.URL{Scheme: "file", Path: "/" + filepath.ToSlash(file), RawQuery: "v=0.3"}
	w.Navigate(path.String())
	w.Run()
}
