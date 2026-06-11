// TalkMemo - Tauri 桌面端入口

#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    talk_memo_lib::run()
}
