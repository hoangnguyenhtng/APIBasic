const axios = require('axios');

class MetaAPI {
    constructor() {
        this.accessToken = process.env.META_ACCESS_TOKEN;
        this.apiVersion = 'v18.0';
        this.baseURL = `https://graph.facebook.com/${this.apiVersion}`;
    }

    // Gửi tin nhắn text đến page
    async sendTextMessage(recipientId, message) {
        try {
            const url = `${this.baseURL}/me/messages`;
            const payload = {
                recipient: { id: recipientId },
                message: { text: message },
                access_token: this.accessToken
            };

            const response = await axios.post(url, payload);
            return response.data;
        } catch (error) {
            console.error('Lỗi gửi tin nhắn:', error.response?.data || error.message);
            throw error;
        }
    }

    // Gửi tin nhắn với template
    async sendTemplateMessage(recipientId, elements) {
        try {
            const url = `${this.baseURL}/me/messages`;
            const payload = {
                recipient: { id: recipientId },
                message: {
                    attachment: {
                        type: "template",
                        payload: {
                            template_type: "generic",
                            elements: elements
                        }
                    }
                },
                access_token: this.accessToken
            };

            const response = await axios.post(url, payload);
            return response.data;
        } catch (error) {
            console.error('Lỗi gửi template message:', error.response?.data || error.message);
            throw error;
        }
    }

    // Đăng bài lên page
    async postToPage(pageId, message) {
        try {
            const url = `${this.baseURL}/${pageId}/feed`;
            const payload = {
                message: message,
                access_token: this.accessToken
            };

            const response = await axios.post(url, payload);
            return response.data;
        } catch (error) {
            console.error('Lỗi đăng bài:', error.response?.data || error.message);
            throw error;
        }
    }

    // Lấy thông tin profile người dùng
    async getUserProfile(userId) {
        try {
            const url = `${this.baseURL}/${userId}`;
            const params = {
                fields: 'first_name,last_name,profile_pic',
                access_token: this.accessToken
            };

            const response = await axios.get(url, { params });
            return response.data;
        } catch (error) {
            console.error('Lỗi lấy thông tin user:', error.response?.data || error.message);
            return null;
        }
    }

    // Gửi thông báo bid tới page
    async sendBidNotification(pageId, bidData) {
        const { customerName, bidAmount, bidTime } = bidData;
        const message = `🔥 TOP BID ALERT!\n\n👤 ${customerName}\n💰 ${bidAmount.toLocaleString('vi-VN')}đ\n⏰ ${bidTime}\n\n#BidAlert #TopBidder`;
        
        return await this.postToPage(pageId, message);
    }

    // Gửi bảng xếp hạng top bids
    async sendTopBidsLeaderboard(pageId, topBids) {
        let message = '🏆 BẢNG XẾP HẠNG TOP BIDS\n\n';
        
        topBids.forEach((bid, index) => {
            const rank = index + 1;
            const emoji = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `${rank}.`;
            message += `${emoji} ${bid.customer_name} - ${bid.bid_amount.toLocaleString('vi-VN')}đ\n`;
        });

        message += `\n⏰ Cập nhật: ${new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}`;
        message += '\n\n#TopBids #Leaderboard';

        return await this.postToPage(pageId, message);
    }

    // Tạo quick reply buttons
    createQuickReplies(options) {
        return options.map(option => ({
            content_type: "text",
            title: option.title,
            payload: option.payload
        }));
    }

    // Gửi tin nhắn với quick replies
    async sendQuickReplyMessage(recipientId, message, quickReplies) {
        try {
            const url = `${this.baseURL}/me/messages`;
            const payload = {
                recipient: { id: recipientId },
                message: {
                    text: message,
                    quick_replies: quickReplies
                },
                access_token: this.accessToken
            };

            const response = await axios.post(url, payload);
            return response.data;
        } catch (error) {
            console.error('Lỗi gửi quick reply:', error.response?.data || error.message);
            throw error;
        }
    }

    // Xác thực webhook
    verifyWebhook(mode, token, challenge) {
        const verifyToken = process.env.WEBHOOK_VERIFY_TOKEN;
        
        if (mode === 'subscribe' && token === verifyToken) {
            console.log('Webhook verified successfully!');
            return challenge;
        } else {
            console.error('Failed to verify webhook');
            return null;
        }
    }

    // Xử lý webhook events
    processWebhookEvent(body) {
        const events = [];
        
        if (body.object === 'page') {
            body.entry.forEach(entry => {
                entry.messaging?.forEach(event => {
                    if (event.message && !event.message.is_echo) {
                        events.push({
                            senderId: event.sender.id,
                            recipientId: event.recipient.id,
                            timestamp: event.timestamp,
                            message: event.message
                        });
                    }
                    
                    // Xử lý postback events
                    if (event.postback) {
                        events.push({
                            senderId: event.sender.id,
                            recipientId: event.recipient.id,
                            timestamp: event.timestamp,
                            postback: event.postback
                        });
                    }
                });
            });
        }
        
        return events;
    }
}

module.exports = MetaAPI;