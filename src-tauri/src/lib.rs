mod commands;
mod menu;

use commands::file;

pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_shell::init())
        .setup(|app| {
            let m = menu::build_menu(&app.handle())?;
            app.set_menu(m)?;
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            file::read_file,
            file::write_file,
            file::list_dir,
            file::create_file,
            file::create_dir,
            file::delete_path,
            file::rename_path,
            file::file_exists,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
