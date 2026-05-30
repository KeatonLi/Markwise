use tauri::menu::{MenuBuilder, SubmenuBuilder, MenuItemBuilder};

pub fn build_menu(app: &tauri::AppHandle) -> Result<tauri::menu::Menu<tauri::Wry>, tauri::Error> {
    let file_menu = SubmenuBuilder::new(app, "文件")
        .item(&MenuItemBuilder::with_id("new", "新建").accelerator("CmdOrCtrl+N").build(app)?)
        .item(&MenuItemBuilder::with_id("open", "打开文件").accelerator("CmdOrCtrl+O").build(app)?)
        .item(&MenuItemBuilder::with_id("open_folder", "打开文件夹").accelerator("CmdOrCtrl+Shift+O").build(app)?)
        .separator()
        .item(&MenuItemBuilder::with_id("save", "保存").accelerator("CmdOrCtrl+S").build(app)?)
        .separator()
        .item(&MenuItemBuilder::with_id("settings", "设置").accelerator("CmdOrCtrl+,").build(app)?)
        .separator()
        .quit()
        .build()?;

    let edit_menu = SubmenuBuilder::new(app, "编辑")
        .undo()
        .redo()
        .separator()
        .cut()
        .copy()
        .paste()
        .select_all()
        .build()?;

    let view_menu = SubmenuBuilder::new(app, "视图")
        .item(&MenuItemBuilder::with_id("toggle_sidebar", "切换侧边栏").accelerator("CmdOrCtrl+B").build(app)?)
        .separator()
        .item(&MenuItemBuilder::with_id("toggle_theme", "切换主题").accelerator("CmdOrCtrl+Shift+T").build(app)?)
        .build()?;

    let help_menu = SubmenuBuilder::new(app, "帮助")
        .about(Some(Default::default()))
        .build()?;

    let menu = MenuBuilder::new(app)
        .item(&file_menu)
        .item(&edit_menu)
        .item(&view_menu)
        .item(&help_menu)
        .build()?;

    Ok(menu)
}
