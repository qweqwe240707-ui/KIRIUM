#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    // The UI milestone exposes no application commands, shell, plugins, or Python sidecar.
    tauri::Builder::default()
        .run(tauri::generate_context!())
        .expect("KIRIUM desktop window failed to start");
}
