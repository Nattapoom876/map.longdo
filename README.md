# ระบบเช็คชื่อเข้าวิทยาลัยด้วย GPS (รัศมี 50 ม.)

## วิเคราะห์ระบบ
ผู้ใช้
- นักศึกษา: เปิดเว็บ → อนุญาต GPS → กรอกรหัส+PIN → เช็คชื่อ
- ครู/ผู้ดูแล: ดาวน์โหลดรายงาน CSV

การทำงาน
    มือถือ (GPS + Longdo Map) -> /api/checkin (Vercel) -> Redis (Upstash)
    ตรวจตามลำดับ: ข้อมูลครบ -> ระยะ <= 50 ม. -> ความแม่นยำ <= 50 ม. -> PIN -> ยังไม่เช็คในวันนั้น

ข้อมูล (Redis): students = รหัส -> ชื่อ, PIN ที่เข้ารหัส | att:วันที่ = รหัส -> เวลา, พิกัด, ระยะ

ข้อจำกัด
- แอปปลอม GPS หรือการส่งคำขอเองสามารถหลอกระบบได้ การตรวจที่เซิร์ฟเวอร์กันไม่ได้
  ถ้าต้องการเข้มขึ้น ให้เพิ่ม QR เปลี่ยนตามเวลา ณ จุดเช็คชื่อ
- เพื่อนที่รู้ PIN เช็คแทนกันได้
- GPS ในอาคารคลาดเคลื่อนได้มาก ควรทดสอบที่จุดจริง
- ระบบเก็บพิกัดของนักศึกษา ควรแจ้งวัตถุประสงค์และขอความยินยอมตาม PDPA

## ติดตั้ง
1. Longdo key: สมัคร/เข้าสู่ระบบที่ https://map.longdo.com/console สร้าง key ใหม่
   และจำกัดโดเมนเป็น localhost กับโดเมน Vercel ของคุณ
2. GitHub: สร้าง repository แล้วอัปโหลดไฟล์ทั้งหมด (ห้ามอัปโหลด .env.local)
       git init && git add . && git commit -m "init"
       git branch -M main
       git remote add origin https://github.com/USERNAME/college-checkin.git
       git push -u origin main
3. Vercel: Add New > Project > เลือก repository
4. ฐานข้อมูล: ในโปรเจกต์ Vercel แท็บ Storage เพิ่ม Upstash for Redis แล้วเชื่อมกับโปรเจกต์
   ตรวจว่ามี KV_REST_API_URL และ KV_REST_API_TOKEN และปิด eviction เพื่อไม่ให้ข้อมูลถูกลบเอง
5. ใส่ Environment Variables ตาม .env.example (พิกัดดูได้จาก map.longdo.com) แล้ว Redeploy

ทดสอบในเครื่อง: คัดลอก .env.example เป็น .env.local แล้วรัน npm install && npm run dev

รายงาน: https://โดเมนของคุณ/api/report (ผู้ใช้ admin, รหัสตาม ADMIN_PASSWORD)

เพิ่มนักศึกษา: https://โดเมนของคุณ/api/students (เข้าสู่ระบบแบบเดียวกับรายงาน)
