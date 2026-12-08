# 09. Zalo Agent Bridge (Zalo Agent Bridge)

> **Category:** AI Agent · Running · **Languages:** `JavaScript (Node.js)` · **Runtime:** Node.js CLI · zca-js · Gemini API

## Overview
- **EN:** Antigravity Zalo Agent Bridge connects a personal Zalo session (zca-js + QR login on port 3300) with Google Gemini 2.5 Flash to run local shell and file manipulation tools remotely.
- **VI:** Antigravity Zalo Agent Bridge kết nối trực tiếp tài khoản Zalo cá nhân (zca-js + QR login) với Google Gemini 2.5 Flash để thực thi các công cụ hệ thống (run_command, read/write/edit_file) ngay trên máy tính cá nhân từ xa.

## Architecture & Execution Flow

```mermaid
flowchart LR
    A["Zalo Mobile Chat"] <-->|"QR Session (zca-js)"| B["Node.js Agent Bridge"]
    B <-->|"Prompt & Tool Calls"| C["Gemini 2.5 Flash"]
    B -->|"Execute Local Tools"| D["CLI / Read-Write Files"]
```

## Key Features & Modules
### English
- Personal Zalo session bridge via QR login (zca-js) with strict allowed chat_id guard.
- Gemini 2.5 Flash function-calling agent equipped with shell and file manipulation tools.
- Remote PC automation & coding directly from Zalo chat.

### Tiếng Việt
- Kết nối phiên Zalo cá nhân qua QR code (zca-js) và xác thực allowed chat_id.
- Tích hợp Gemini 2.5 Flash với bộ công cụ run_command, read_file, write_file, edit_file.
- Cho phép điều khiển máy tính từ xa để tạo code, kiểm tra service và trả kết quả qua Zalo.

## Tech Stack
`Node.js`, `zca-js`, `Gemini 2.5 Flash`, `CLI Tools`

---
*Part of [Trương Quốc Phong's IT & Automation Portfolio](../../README.md).*
