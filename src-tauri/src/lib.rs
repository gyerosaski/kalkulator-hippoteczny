#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
  // Tylko w buildzie debug (tauri:dev): WebView2 wystawia Chrome DevTools Protocol na porcie 9222,
  // żeby IDE (IntelliJ „Attach to Node.js/Chrome”) mogło podpiąć debugger do frontendu.
  #[cfg(debug_assertions)]
  std::env::set_var(
    "WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS",
    "--remote-debugging-port=9222",
  );

  tauri::Builder::default()
    .plugin(tauri_plugin_store::Builder::default().build())
    .plugin(tauri_plugin_dialog::init())
    .plugin(tauri_plugin_fs::init())
    .plugin(tauri_plugin_updater::Builder::new().build())
    .plugin(tauri_plugin_process::init())
    .setup(|app| {
      if cfg!(debug_assertions) {
        app.handle().plugin(
          tauri_plugin_log::Builder::default()
            .level(log::LevelFilter::Info)
            .build(),
        )?;
      }
      Ok(())
    })
    .run(tauri::generate_context!())
    .expect("error while running tauri application");
}
