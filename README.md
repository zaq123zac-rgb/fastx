# FASTX Admin Panel

เว็บแผงจัดการคีย์แบบแยก เปิดลิงก์แล้วใช้ได้เลย

## วิธีใช้งานเร็วที่สุด (แนะนำ)

### 1. Host เซิร์ฟเวอร์ฟรีบน Render.com
1. ไปที่ https://render.com → สมัครฟรี
2. New → Web Service
3. เชื่อม GitHub หรืออัปโหลดโฟลเดอร์นี้
4. Build Command: `npm install`
5. Start Command: `node server.js`
6. Environment: เพิ่ม `ADMIN_PASSWORD` = รหัสที่ต้องการ
7. Deploy เสร็จจะได้ลิงก์ เช่น `https://fastx-admin.onrender.com`

### 2. เปิดเว็บแผง
- เปิดไฟล์ `index.html` บนเครื่อง หรืออัปโหลดไปที่ Netlify/Vercel
- ใส่ URL เซิร์ฟเวอร์ที่ได้จากข้อ 1
- ใส่รหัสแอดมิน

## ทางเลือกอื่น
- Railway.app
- Cyclic.sh
- VPS ธรรมดา

ไฟล์หลัก:
- `index.html` → หน้าเว็บแผง
- `server.js` + `package.json` → เซิร์ฟเวอร์
