require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');

const Database = require('./database');
const BidProcessor = require('./bidProcessor');
const MetaAPI = require('./metaAPI');

const app = express();
const PORT = process.env.PORT || 3000;

// Khởi tạo các modules
const db = new Database();
const bidProcessor = new BidProcessor();
const metaAPI = new MetaAPI();

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

// Webhook verification cho Facebook
app.get('/webhook', (req, res) => {
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];
    
    const verificationResult = metaAPI.verifyWebhook(mode, token, challenge);
    
    if (verificationResult) {
        res.status(200).send(challenge);
    } else {
        res.sendStatus(403);
    }
});

// Nhận webhook events từ Facebook
app.post('/webhook', async (req, res) => {
    try {
        const events = metaAPI.processWebhookEvent(req.body);
        
        for (const event of events) {
            await handleMessageEvent(event);
        }
        
        res.status(200).send('OK');
    } catch (error) {
        console.error('Lỗi xử lý webhook:', error);
        res.status(500).send('Internal Server Error');
    }
});

// Xử lý tin nhắn từ Facebook
async function handleMessageEvent(event) {
    try {
        const { senderId, message } = event;
        
        if (!message || !message.text) {
            return;
        }

        const messageText = message.text;
        console.log(`Tin nhắn từ ${senderId}: ${messageText}`);

        // Thử phân tích bid
        const bidData = bidProcessor.parseBidMessage(messageText);
        
        if (bidData) {
            // Lưu bid vào database
            const bidId = await db.addBid(
                bidData.customerName,
                bidData.bidAmount,
                bidData.bidTime,
                senderId,
                message.mid
            );

            // Tạo thông báo
            const notificationMessage = bidProcessor.createNotificationMessage(bidData);
            
            // Lưu thông báo
            await db.addNotification(bidId, notificationMessage);

            // Gửi phản hồi cho người dùng
            await metaAPI.sendTextMessage(
                senderId, 
                `✅ Bid đã được ghi nhận!\n${notificationMessage}`
            );

            // Gửi thông báo lên page (nếu có PAGE_ID trong env)
            if (process.env.META_PAGE_ID) {
                await metaAPI.sendBidNotification(process.env.META_PAGE_ID, bidData);
            }

            console.log(`Đã xử lý bid: ${bidData.customerName} - ${bidData.bidAmount}đ`);
            return;
        }

        // Kiểm tra lệnh hủy bid
        const cancelData = bidProcessor.isCancelBid(messageText);
        if (cancelData) {
            await metaAPI.sendTextMessage(
                senderId,
                `❌ Tính năng hủy bid đang được phát triển.\nTên khách: ${cancelData.customerName}`
            );
            return;
        }

        // Kiểm tra các lệnh khác
        const command = bidProcessor.parseCommand(messageText);
        if (command) {
            await handleCommand(senderId, command);
            return;
        }

        // Tin nhắn không nhận diện được
        await metaAPI.sendTextMessage(
            senderId,
            `ℹ️ Hướng dẫn sử dụng:
📝 Để bid: "Tên khách + Số tiền"
Ví dụ: "Nguyên Hoàng 250"

📊 Xem top: "top" hoặc "top 5"
🔍 Kiểm tra: "kiểm tra Tên khách"`
        );

    } catch (error) {
        console.error('Lỗi xử lý tin nhắn:', error);
        
        // Gửi thông báo lỗi cho user
        try {
            await metaAPI.sendTextMessage(
                event.senderId,
                '❌ Có lỗi xảy ra, vui lòng thử lại sau.'
            );
        } catch (sendError) {
            console.error('Lỗi gửi thông báo lỗi:', sendError);
        }
    }
}

// Xử lý các lệnh
async function handleCommand(senderId, command) {
    try {
        switch (command.command) {
            case 'show_top':
                const limit = command.params.limit || 10;
                const topBids = await db.getTopBids(limit);
                
                if (topBids.length === 0) {
                    await metaAPI.sendTextMessage(
                        senderId,
                        '📊 Chưa có bid nào được ghi nhận.'
                    );
                    return;
                }

                let topMessage = `🏆 TOP ${limit} BIDS:\n\n`;
                topBids.forEach((bid, index) => {
                    const rank = index + 1;
                    const emoji = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `${rank}.`;
                    topMessage += `${emoji} ${bid.customer_name} - ${bid.bid_amount.toLocaleString('vi-VN')}đ\n   ⏰ ${bid.bid_time}\n\n`;
                });

                await metaAPI.sendTextMessage(senderId, topMessage);
                break;

            case 'check_bid':
                const customerName = command.params.customerName;
                const allBids = await db.getAllBids();
                const customerBids = allBids.filter(bid => 
                    bid.customer_name.toLowerCase() === customerName.toLowerCase()
                );

                if (customerBids.length === 0) {
                    await metaAPI.sendTextMessage(
                        senderId,
                        `🔍 Không tìm thấy bid nào của ${customerName}`
                    );
                    return;
                }

                const latestBid = customerBids[0];
                const rank = allBids.findIndex(bid => bid.id === latestBid.id) + 1;
                
                await metaAPI.sendTextMessage(
                    senderId,
                    `🔍 Thông tin bid của ${customerName}:
💰 ${latestBid.bid_amount.toLocaleString('vi-VN')}đ
⏰ ${latestBid.bid_time}
🏆 Hạng: #${rank}`
                );
                break;

            default:
                await metaAPI.sendTextMessage(
                    senderId,
                    '❓ Lệnh không được nhận diện.'
                );
        }
    } catch (error) {
        console.error('Lỗi xử lý lệnh:', error);
        await metaAPI.sendTextMessage(
            senderId,
            '❌ Có lỗi xảy ra khi xử lý lệnh.'
        );
    }
}

// API endpoints cho dashboard
app.get('/api/bids', async (req, res) => {
    try {
        const bids = await db.getAllBids();
        res.json(bids);
    } catch (error) {
        console.error('Lỗi lấy danh sách bids:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.get('/api/bids/top/:limit?', async (req, res) => {
    try {
        const limit = parseInt(req.params.limit) || 10;
        const topBids = await db.getTopBids(limit);
        res.json(topBids);
    } catch (error) {
        console.error('Lỗi lấy top bids:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// API để gửi thông báo manual lên page
app.post('/api/notify', async (req, res) => {
    try {
        const { pageId, message } = req.body;
        
        if (!pageId || !message) {
            return res.status(400).json({ error: 'pageId và message là bắt buộc' });
        }

        const result = await metaAPI.postToPage(pageId, message);
        res.json({ success: true, result });
    } catch (error) {
        console.error('Lỗi gửi thông báo:', error);
        res.status(500).json({ error: 'Không thể gửi thông báo' });
    }
});

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
    });
});

// Serve dashboard
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('Đang đóng server...');
    db.close();
    process.exit(0);
});

process.on('SIGTERM', () => {
    console.log('Đang đóng server...');
    db.close();
    process.exit(0);
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Server đang chạy tại port ${PORT}`);
    console.log(`📊 Dashboard: http://localhost:${PORT}`);
    console.log(`🔗 Webhook URL: http://localhost:${PORT}/webhook`);
});

module.exports = app;