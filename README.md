# Facebook Bid Manager 🔥

Tool quản lý bid trên Facebook với thông báo tự động thông qua Meta Developer API.

## ✨ Tính năng chính

- 📱 **Nhận bid từ Facebook Messenger**: Tự động phân tích tin nhắn bid từ khách hàng
- 🏆 **Bảng xếp hạng real-time**: Hiển thị top bids với thông tin chi tiết
- 🔔 **Thông báo tự động**: Gửi thông báo lên Facebook Page khi có bid mới
- 📊 **Dashboard web**: Giao diện đẹp để quản lý và theo dõi bids
- 💾 **Lưu trữ dữ liệu**: SQLite database để lưu trữ lịch sử bids
- 📤 **Xuất dữ liệu**: Export dữ liệu ra file CSV

## 🚀 Cài đặt

### 1. Clone project
```bash
git clone <repository-url>
cd facebook-bid-manager
```

### 2. Cài đặt dependencies
```bash
npm install
```

### 3. Cấu hình Meta Developer

#### Tạo Facebook App:
1. Truy cập [Meta Developers](https://developers.facebook.com/)
2. Tạo app mới với type "Business"
3. Thêm sản phẩm "Messenger"

#### Cấu hình Webhook:
1. Trong Messenger Settings, thêm webhook:
   - **Callback URL**: `https://your-domain.com/webhook`
   - **Verify Token**: Tạo token bất kỳ (lưu lại để config)
2. Subscribe to events: `messages`, `messaging_postbacks`

#### Lấy Access Token:
1. Trong Messenger Settings, chọn page cần kết nối
2. Generate Page Access Token và lưu lại

### 4. Cấu hình môi trường

Tạo file `.env` từ `.env.example`:
```bash
cp .env.example .env
```

Cập nhật các giá trị trong `.env`:
```env
# Meta/Facebook API Configuration
META_APP_ID=your_meta_app_id
META_APP_SECRET=your_meta_app_secret
META_ACCESS_TOKEN=your_page_access_token
META_PAGE_ID=your_page_id
META_VERIFY_TOKEN=your_webhook_verify_token

# Server Configuration
PORT=3000
NODE_ENV=production

# Database
DB_PATH=./bids.db

# Webhook Configuration
WEBHOOK_VERIFY_TOKEN=your_custom_verify_token
```

### 5. Chạy ứng dụng

#### Development:
```bash
npm run dev
```

#### Production:
```bash
npm start
```

## 📱 Cách sử dụng

### Formats tin nhắn bid được hỗ trợ:

1. **Cơ bản**: `Tên khách + Số tiền`
   ```
   Nguyên Hoàng 250
   ```

2. **Với từ khóa**: `bid + Tên khách + Số tiền`
   ```
   bid Nguyên Hoàng 250
   ```

3. **Ngược lại**: `Số tiền + Tên khách`
   ```
   250 Nguyên Hoàng
   ```

### Lệnh hỗ trợ:

- **Xem top bids**: `top` hoặc `top 5`
- **Kiểm tra bid**: `kiểm tra Tên khách`
- **Bảng xếp hạng**: `bảng xếp hạng`

### Kết quả:

Khi nhận được bid hợp lệ, hệ thống sẽ:
1. Lưu vào database
2. Gửi phản hồi cho người bid
3. Đăng thông báo lên Facebook Page:
   ```
   🔥 TOP Nguyên Hoàng - 250đ - 22:00 25/12/2023
   ```

## 🌐 Dashboard Web

Truy cập `http://localhost:3000` để xem dashboard với:

- 📊 **Thống kê tổng quan**: Tổng bids, bid cao nhất, số người tham gia
- 🏆 **Bảng xếp hạng**: Danh sách top bids real-time
- 🔄 **Auto-refresh**: Tự động cập nhật mỗi 30 giây
- 📋 **Copy nhanh**: Click để copy thông tin bid
- 📤 **Xuất dữ liệu**: Export ra file CSV

## 🔧 API Endpoints

- `GET /api/bids` - Lấy tất cả bids
- `GET /api/bids/top/:limit` - Lấy top bids
- `POST /api/notify` - Gửi thông báo manual
- `GET /health` - Health check
- `GET /webhook` - Webhook verification
- `POST /webhook` - Nhận webhook từ Facebook

## 📁 Cấu trúc project

```
facebook-bid-manager/
├── server.js              # Server chính
├── database.js            # SQLite database handler
├── bidProcessor.js        # Logic xử lý bid
├── metaAPI.js            # Meta Graph API integration
├── public/
│   └── index.html        # Dashboard web
├── package.json
├── .env.example
└── README.md
```

## 🔒 Bảo mật

- Sử dụng HTTPS cho production
- Verify webhook với token
- Validate tất cả input
- Rate limiting cho API
- Secure database access

## 🚀 Deploy

### Heroku:
```bash
# Install Heroku CLI
heroku create your-app-name
heroku config:set META_ACCESS_TOKEN=your_token
heroku config:set WEBHOOK_VERIFY_TOKEN=your_verify_token
# ... set other config vars
git push heroku main
```

### VPS/Server:
```bash
# Using PM2
npm install -g pm2
pm2 start server.js --name facebook-bid-manager
pm2 startup
pm2 save
```

## 🐛 Troubleshooting

### Webhook không hoạt động:
- Kiểm tra HTTPS/SSL certificate
- Verify token phải khớp
- Check firewall/port access

### Không nhận được tin nhắn:
- Kiểm tra Page Access Token
- Verify app permissions
- Check webhook subscriptions

### Database lỗi:
- Kiểm tra quyền write file
- Verify SQLite installation
- Check disk space

## 📝 Todo / Tính năng tiếp theo

- [ ] Hỗ trợ multiple pages
- [ ] Admin panel với authentication
- [ ] Real-time notifications với WebSocket
- [ ] Backup tự động database
- [ ] Analytics và báo cáo
- [ ] Mobile app companion

## 🤝 Đóng góp

1. Fork project
2. Tạo feature branch
3. Commit changes
4. Push to branch
5. Tạo Pull Request

## 📄 License

MIT License - xem file LICENSE để biết thêm chi tiết.

## 📞 Hỗ trợ

- GitHub Issues: Báo lỗi và đề xuất tính năng
- Email: your-email@domain.com
- Facebook Page: [Your Page Name]

---

**Made with ❤️ for Vietnamese Facebook sellers**