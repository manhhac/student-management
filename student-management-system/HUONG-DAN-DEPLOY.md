# 🚀 Hướng Dẫn Deploy Lên Hosting - Chi Tiết

Dưới đây là 3 phương pháp deploy dễ nhất, bạn chọn 1 cái theo nhu cầu!

---

## Phương Pháp 1: Railway (ĐƠN NHẤT - ĐỀ XUẤT)

Railway tự động cài database + redis, chỉ vài cú click!

### Bước 1: Chuẩn bị GitHub Repository
1. Đăng nhập GitHub
2. Tạo repo mới (private hoặc public đều được)
3. Upload toàn bộ folder `student-management-system` lên repo

### Bước 2: Đăng Ký Railway
1. Vào [railway.app](https://railway.app/)
2. Đăng nhập bằng GitHub (dễ nhất)
3. Click **"New Project"** → **"Deploy from repo"**
4. Chọn repo bạn vừa tạo

### Bước 3: Thêm Dịch Vụ Database
1. Trong project Railway, click **"+ New"** → **"Database"**
2. Chọn **"PostgreSQL"** → Đợi nó chạy xong
3. Click **"+ New"** → **"Database"** → Chọn **"Redis"** → Đợi chạy xong

### Bước 4: Cấu Hình Biến Môi Trường
1. Click vào service backend của bạn
2. Vào tab **"Variables"**
3. Thêm các biến sau (Railway sẽ tự động điền DATABASE_URL và REDIS_URL nếu bạn kết nối đúng):
   ```
   DATABASE_URL= (từ PostgreSQL service)
   REDIS_URL= (từ Redis service)
   JWT_SECRET=nhap-mot-chuoi-ki-tu-ngau-nhien-cuc-ki-dai
   JWT_ACCESS_EXPIRES_IN=15m
   JWT_REFRESH_EXPIRES_IN=7d
   OTP_LENGTH=6
   OTP_EXPIRES_IN_MINUTES=5
   NODE_ENV=production
   PORT=3000
   ```

### Bước 5: Deploy!
1. Vào tab **"Settings"** → **"Root Directory"** → Điền `/backend`
2. Vào tab **"Deployments"** → Click **"Deploy"**
3. Đợi vài phút, Railway sẽ tự động build và chạy!

### Bước 6: Lấy Domain
1. Vào tab **"Settings"** → **"Domains"**
2. Click **"Generate Domain"** → Bạn sẽ có domain như `https://your-app.railway.app`

✅ XONG! Backend của bạn đã online!

---

## Phương Pháp 2: Vercel (Frontend + Backend)

### Deploy Frontend Lên Vercel
1. Vào [vercel.com](https://vercel.com/)
2. Đăng nhập GitHub → Import repo
3. Chọn **"Root Directory"** → `/frontend`
4. Click **"Deploy"**

### Deploy Backend (Vercel Functions)
1. Tạo folder `api` trong `backend`
2. Hoặc dùng Neon (PostgreSQL) + Upstash (Redis) như hướng dẫn trong README.md

---

## Phương Pháp 3: VPS Ubuntu (Tự Quản Lý)

Nếu bạn có VPS Ubuntu, làm theo các bước này:

### 1. Cài Đặt Môi Trường
```bash
# Cập nhật hệ thống
sudo apt update && sudo apt upgrade -y

# Cài Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Cài Docker & Docker Compose
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER

# Cài Nginx
sudo apt install -y nginx

# Cài Certbot (SSL miễn phí)
sudo apt install -y certbot python3-certbot-nginx
```

### 2. Clone Dự Án
```bash
cd /var/www
git clone <url-repo-cua-ban> student-management
cd student-management
```

### 3. Chạy Database với Docker
```bash
docker-compose up -d
```

### 4. Cài Backend
```bash
cd backend
npm install
npm run build
npx prisma migrate deploy

# Tạo file .env production
nano .env
# (điền các biến môi trường như trên)

# Sử dụng PM2 để quản lý process
npm install -g pm2
pm2 start dist/server.js --name student-management-backend
pm2 startup
pm2 save
```

### 5. Cấu Hình Nginx
```bash
sudo nano /etc/nginx/sites-available/student-management
```

Điền nội dung sau:
```nginx
server {
    listen 80;
    server_name your-domain.com;

    # Backend
    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # Frontend (nếu build cùng VPS)
    location / {
        root /var/www/student-management/frontend/dist;
        try_files $uri $uri/ /index.html;
    }
}
```

Kích hoạt cấu hình:
```bash
sudo ln -s /etc/nginx/sites-available/student-management /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### 6. Cài SSL Miễn Phí
```bash
sudo certbot --nginx -d your-domain.com
```

---

## Phương Pháp 4: Deploy Tất Cả (Homepage + Hệ Thống)

Nếu bạn muốn deploy luôn cả trang chủ `home-page-ot`:

1. **Frontend Homepage**: Dùng Vercel hoặc Netlify
2. **Backend**: Dùng Railway
3. **Cập nhật API URL** trong `home-page-ot.js` để trỏ đến domain Railway của bạn

---

## 🔥 Kiểm Tra Sau Khi Deploy

Sau khi deploy xong, kiểm tra:
1. Vào `https://your-domain.com/health` → Phải trả về `{"status":"ok"}`
2. Test API send OTP
3. Test đăng nhập admin

---

## ⚠️ Lưu Ý Quan Trọng

1. **JWT_SECRET**: Phải đặt một chuỗi rất dài và ngẫu nhiên, không để lộ
2. **Backup Database**: Thường xuyên backup PostgreSQL
3. **Security**: Không commit file `.env` lên GitHub
4. **Monitor**: Sử dụng UptimeRobot để theo dõi website

---

Bạn gặp lỗi gì cứ hỏi tôi nhé! 😊
