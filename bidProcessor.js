const moment = require('moment-timezone');

class BidProcessor {
    constructor() {
        // Các pattern để nhận diện tin nhắn bid
        this.bidPatterns = [
            /^(\w+[\s\w]*)\s+(\d+)$/i,  // "Nguyên Hoàng 250"
            /^bid\s+(\w+[\s\w]*)\s+(\d+)$/i,  // "bid Nguyên Hoàng 250"
            /^(\w+[\s\w]*)\s+bid\s+(\d+)$/i,  // "Nguyên Hoàng bid 250"
            /^(\d+)\s+(\w+[\s\w]*)$/i,  // "250 Nguyên Hoàng"
        ];
    }

    // Phân tích tin nhắn để trích xuất thông tin bid
    parseBidMessage(message) {
        if (!message || typeof message !== 'string') {
            return null;
        }

        const cleanMessage = message.trim();
        
        for (const pattern of this.bidPatterns) {
            const match = cleanMessage.match(pattern);
            if (match) {
                let customerName, bidAmount;
                
                // Xử lý các pattern khác nhau
                if (pattern.toString().includes('^(\\d+)')) {
                    // Pattern: "250 Nguyên Hoàng"
                    bidAmount = parseInt(match[1]);
                    customerName = match[2].trim();
                } else {
                    // Pattern: "Nguyên Hoàng 250" hoặc "bid Nguyên Hoàng 250"
                    customerName = match[1].trim();
                    bidAmount = parseInt(match[2]);
                }

                if (this.isValidBid(customerName, bidAmount)) {
                    return {
                        customerName: this.formatCustomerName(customerName),
                        bidAmount: bidAmount,
                        bidTime: this.getCurrentTime(),
                        originalMessage: message
                    };
                }
            }
        }

        return null;
    }

    // Kiểm tra bid có hợp lệ không
    isValidBid(customerName, bidAmount) {
        // Kiểm tra tên khách hàng
        if (!customerName || customerName.length < 2 || customerName.length > 50) {
            return false;
        }

        // Kiểm tra số tiền bid
        if (!bidAmount || bidAmount < 1 || bidAmount > 999999999) {
            return false;
        }

        // Kiểm tra tên chỉ chứa chữ cái, số và khoảng trắng
        const namePattern = /^[a-zA-ZÀ-ỹ0-9\s]+$/;
        if (!namePattern.test(customerName)) {
            return false;
        }

        return true;
    }

    // Format tên khách hàng
    formatCustomerName(name) {
        return name
            .split(' ')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
            .join(' ');
    }

    // Lấy thời gian hiện tại
    getCurrentTime() {
        return moment().tz('Asia/Ho_Chi_Minh').format('HH:mm DD/MM/YYYY');
    }

    // Tạo tin nhắn thông báo
    createNotificationMessage(bidData) {
        const { customerName, bidAmount, bidTime } = bidData;
        return `🔥 TOP ${customerName} - ${bidAmount.toLocaleString('vi-VN')}đ - ${bidTime}`;
    }

    // Tạo tin nhắn thông báo chi tiết cho dashboard
    createDetailedNotification(bidData, rank = 1) {
        const { customerName, bidAmount, bidTime } = bidData;
        return {
            message: `🏆 #${rank} ${customerName}`,
            amount: `${bidAmount.toLocaleString('vi-VN')}đ`,
            time: bidTime,
            fullMessage: `🏆 #${rank} ${customerName} - ${bidAmount.toLocaleString('vi-VN')}đ - ${bidTime}`
        };
    }

    // Kiểm tra xem có phải là tin nhắn hủy bid không
    isCancelBid(message) {
        const cancelPatterns = [
            /^hủy\s+(\w+[\s\w]*)$/i,
            /^cancel\s+(\w+[\s\w]*)$/i,
            /^(\w+[\s\w]*)\s+hủy$/i,
            /^(\w+[\s\w]*)\s+cancel$/i
        ];

        for (const pattern of cancelPatterns) {
            const match = message.trim().match(pattern);
            if (match) {
                return {
                    customerName: this.formatCustomerName(match[1].trim()),
                    action: 'cancel'
                };
            }
        }

        return null;
    }

    // Phân tích các lệnh khác
    parseCommand(message) {
        const cleanMessage = message.trim().toLowerCase();
        
        // Lệnh xem top bids
        if (cleanMessage === 'top' || cleanMessage === 'leaderboard' || cleanMessage === 'bảng xếp hạng') {
            return { command: 'show_top', params: {} };
        }

        // Lệnh xem top với số lượng cụ thể
        const topNumMatch = cleanMessage.match(/^top\s+(\d+)$/);
        if (topNumMatch) {
            return { 
                command: 'show_top', 
                params: { limit: parseInt(topNumMatch[1]) }
            };
        }

        // Lệnh xem bid của một người cụ thể
        const checkBidMatch = cleanMessage.match(/^kiểm tra\s+(.+)$/) || 
                              cleanMessage.match(/^check\s+(.+)$/);
        if (checkBidMatch) {
            return {
                command: 'check_bid',
                params: { customerName: this.formatCustomerName(checkBidMatch[1]) }
            };
        }

        return null;
    }
}

module.exports = BidProcessor;