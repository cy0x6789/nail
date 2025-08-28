# Hệ Thống Đặt Lịch Nail Salon

Một website đặt lịch nail salon đa ngôn ngữ (Tiếng Anh/Tiếng Đức) với thông báo Telegram và quản lý admin.

## Tính Năng Chính

- ✅ Đặt lịch không cần đăng ký tài khoản
- ✅ Chọn nhiều dịch vụ trong một lần đặt
- ✅ Hỗ trợ đa ngôn ngữ (English/Deutsch)
- ✅ Thông báo tự động qua Telegram Bot
- ✅ Panel quản trị để xác nhận đặt lịch
- ✅ Kiểm tra tính khả dụng thời gian thực
- ✅ Giao diện responsive, thân thiện với mobile

## Yêu Cầu Hệ Thống

- Node.js 18+ 
- PostgreSQL
- NPM hoặc Yarn

## Hướng Dẫn Cài Đặt

### 1. Clone Repository

```bash
git clone [repository-url]
cd nail-salon-booking
```

### 2. Cài Đặt Dependencies

```bash
npm install
```

### 3. Thiết Lập Database

#### Cài đặt PostgreSQL
- **Windows**: Tải từ https://www.postgresql.org/download/windows/
- **macOS**: `brew install postgresql`
- **Linux**: `sudo apt install postgresql postgresql-contrib`

#### Tạo Database
```bash
# Đăng nhập PostgreSQL
psql -U postgres

# Tạo database
CREATE DATABASE nail_salon;

# Tạo user (tùy chọn)
CREATE USER nail_admin WITH ENCRYPTED PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE nail_salon TO nail_admin;

# Thoát
\q
```

### 4. Cấu Hình Environment Variables

Tạo file `.env` trong thư mục gốc:

```env
# Database Configuration
DATABASE_URL="postgresql://username:password@localhost:5432/nail_salon"
PGHOST=localhost
PGPORT=5432
PGUSER=your_username
PGPASSWORD=your_password
PGDATABASE=nail_salon

# Telegram Bot (tùy chọn)
TELEGRAM_BOT_TOKEN=your_telegram_bot_token
TELEGRAM_CHAT_ID=your_chat_id

# Application
NODE_ENV=development
PORT=5000
```

#### Thiết Lập Telegram Bot (Tùy chọn)

1. Tạo bot mới với @BotFather trên Telegram
2. Lấy Bot Token
3. Thêm bot vào group hoặc lấy Chat ID của bạn
4. Cập nhật `TELEGRAM_BOT_TOKEN` và `TELEGRAM_CHAT_ID` trong file `.env`

### 5. Chạy Database Migrations

```bash
npm run db:push
```

### 6. Khởi Động Ứng Dụng

```bash
npm run dev
```

Ứng dụng sẽ chạy tại: http://localhost:5000

## Cách Sử Dụng

### Khách Hàng

1. **Truy cập website**: Mở http://localhost:5000
2. **Chọn ngôn ngữ**: Click biểu tượng cờ để chuyển EN/DE
3. **Chọn dịch vụ**: Click vào các card dịch vụ để chọn (có thể chọn nhiều)
4. **Chọn thời gian**: Chọn ngày và giờ mong muốn
5. **Điền thông tin**: Nhập tên và số điện thoại
6. **Xác nhận**: Kiểm tra thông tin và gửi đặt lịch

### Admin

1. **Truy cập admin panel**: http://localhost:5000/admin
2. **Xem danh sách đặt lịch**: Tất cả booking sẽ hiển thị
3. **Xác nhận đặt lịch**: Click "Confirm" để xác nhận
4. **Từ chối đặt lịch**: Click "Decline" để từ chối

## Cấu Trúc Dự Án

```
nail-salon-booking/
├── client/                 # Frontend React
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── pages/         # Các trang chính
│   │   ├── i18n/          # Ngôn ngữ đa quốc gia
│   │   └── lib/           # Utilities
├── server/                # Backend Express
│   ├── routes.ts          # API routes
│   ├── storage.ts         # Database operations
│   └── telegram.ts        # Telegram integration
├── shared/                # Shared code
│   └── schema.ts          # Database schema
└── README.md
```

## API Endpoints

- `GET /api/services` - Lấy danh sách dịch vụ
- `POST /api/bookings` - Tạo đặt lịch mới
- `GET /api/bookings` - Lấy tất cả đặt lịch (admin)
- `POST /api/check-availability` - Kiểm tra tính khả dụng
- `POST /api/bookings/:id/confirm` - Xác nhận đặt lịch
- `POST /api/bookings/:id/decline` - Từ chối đặt lịch

## Database Schema

### Services Table
- `id`: UUID (Primary Key)
- `type`: Loại dịch vụ
- `name`: Tên tiếng Anh
- `nameDE`: Tên tiếng Đức  
- `description`: Mô tả tiếng Anh
- `descriptionDE`: Mô tả tiếng Đức
- `price`: Giá (decimal)

### Bookings Table
- `id`: UUID (Primary Key)
- `customerName`: Tên khách hàng
- `customerPhone`: Số điện thoại
- `serviceIds`: Mảng ID dịch vụ
- `appointmentDate`: Ngày hẹn
- `appointmentTime`: Giờ hẹn
- `status`: Trạng thái (pending/confirmed/cancelled)
- `additionalNotes`: Ghi chú thêm
- `createdAt`: Thời gian tạo
- `updatedAt`: Thời gian cập nhật

## Troubleshooting

### Lỗi Database Connection
```bash
# Kiểm tra PostgreSQL có chạy không
sudo service postgresql status

# Khởi động PostgreSQL
sudo service postgresql start
```

### Lỗi Port đã sử dụng
```bash
# Tìm process sử dụng port 5000
lsof -i :5000

# Kill process
kill -9 <PID>
```

### Reset Database
```bash
npm run db:push --force
```

## Scripts NPM

- `npm run dev` - Chạy ứng dụng development
- `npm run build` - Build production
- `npm run start` - Chạy production server
- `npm run db:push` - Đẩy schema lên database
- `npm run db:studio` - Mở Drizzle Studio

## Công Nghệ Sử Dụng

### Frontend
- **React** + **TypeScript** - UI framework
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **Radix UI** - Component primitives
- **React Query** - Data fetching
- **React Hook Form** - Form management
- **Wouter** - Routing
- **i18next** - Internationalization

### Backend  
- **Express.js** - Web framework
- **TypeScript** - Type safety
- **Drizzle ORM** - Database ORM
- **PostgreSQL** - Database
- **Zod** - Schema validation
- **node-telegram-bot-api** - Telegram integration

## Đóng Góp

1. Fork repository
2. Tạo feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Mở Pull Request

## License

[MIT License](LICENSE)

## Liên Hệ

- Email: [your-email@example.com]
- Telegram: [your-telegram]
- Website: [your-website.com]