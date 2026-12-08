import express from 'express';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const app = express();
app.use(express.json());

// 1. Dán Bot Token của bạn vào đây
const BOT_TOKEN = process.env.ZALO_BOT_TOKEN || "YOUR_ZALO_BOT_TOKEN";

// 2. (Khuyên dùng) Điền chat_id của riêng bạn để tránh người lạ điều khiển máy.
// Lần đầu chạy cứ để trống "", nhắn 1 tin cho bot rồi xem chat_id in trên màn hình.
const ALLOWED_CHAT_ID = "57d06023df7d36236f6c";

// Thư mục làm việc mặc định
const WORK_DIR = process.cwd();

// Hàm gửi tin nhắn qua Zalo Open API
async function sendZaloMessage(userId, text) {
    const url = "https://openapi.zalo.me/v3.0/oa/message/cs";
    const headers = {
        "access_token": ZALO_ACCESS_TOKEN,
        "Content-Type": "application/json"
    };
    
    const cleanText = (text || "Không có phản hồi từ hệ thống.").trim();
    
    // Zalo giới hạn mỗi tin nhắn tối đa 2000 ký tự, nên ta cắt chuỗi nếu quá dài
    for (let i = 0; i < cleanText.length; i += 1900) {
        const payload = {
            recipient: { user_id: userId },
            message: { text: cleanText.slice(i, i + 1900) }
        };
        
        try {
            const response = await fetch(url, {
                method: "POST",
                headers: headers,
                body: JSON.stringify(payload)
            });
            const result = await response.json();
            if (result.error !== 0) {
                console.error("[Lỗi Zalo API]:", result);
            }
        } catch (e) {
            console.error("Lỗi khi gọi API gửi tin nhắn Zalo:", e);
        }
    }
}

// Hàm chạy lệnh Antigravity (agy)
async function runAntigravity(prompt) {
    try {
        // Chạy lệnh ngầm với cờ -y để tự động xác nhận
        // Lưu ý: Đổi "agy.exe" thành "agy" nếu bạn chạy trên Linux/Mac
        const { stdout } = await execFileAsync(
            "agy", 
            ["-p", prompt, "--output-format", "json", "-y"],
            { cwd: WORK_DIR, timeout: 120000, maxBuffer: 10 * 1024 * 1024 }
        );
        
        try {
            const data = JSON.parse(stdout);
            
            // Lấy kết quả trả về
            let replyText = data.response || data.result || data.text || "";
            
            // Xử lý lỗi nếu bị chặn quyền
            if (!replyText && data.denied_actions && data.denied_actions.length > 0) {
                replyText = `Bot đã bị chặn quyền thực thi tác vụ: ${data.denied_actions[0].display_name}. Vui lòng kiểm tra lại thiết lập quyền.`;
            }
            
            return replyText || stdout;
        } catch {
            // Nếu output không phải là JSON chuẩn, trả về toàn bộ text
            return stdout;
        }
    } catch (err) {
        return `Lỗi hệ thống khi chạy Antigravity: ${err.message}`;
    }
}

// API nhận Webhook từ Zalo
app.post('/webhook', async (req, res) => {
    const data = req.body;
    
    // Luôn trả về 200 OK ngay lập tức để Zalo không báo lỗi timeout kết nối
    res.sendStatus(200);

    // Chỉ xử lý event người dùng gửi tin nhắn chữ
    if (data && data.event_name === 'user_send_text') {
        const userId = data.sender.id;
        const messageText = data.message.text;

        console.log(`[Webhook] Nhận tin nhắn từ ${userId}: "${messageText}"`);

        // Đưa vào Antigravity xử lý và lấy kết quả
        const reply = await runAntigravity(messageText);
        
        // Gửi kết quả ngược lại cho Zalo
        await sendZaloMessage(userId, reply);
    }
});

const PORT = process.env.PORT || 2500;
app.listen(PORT, () => {
    console.log(`=== ZALO WEBHOOK SERVER ĐANG CHẠY ===`);
    console.log(`Port nội bộ: http://localhost:${PORT}`);
    console.log(`Hướng dẫn: `);
    console.log(`1. Trỏ Cloudflare Tunnels vào localhost:${PORT}`);
    console.log(`2. Lấy link https của Cloudflare (ví dụ: https://domain.com/webhook) dán vào phần cấu hình Webhook trên trang Zalo OA Developer.`);
});