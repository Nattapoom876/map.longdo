import './globals.css';

export const metadata = { title: 'เช็คชื่อเข้าวิทยาลัย' };

export default function RootLayout({ children }) {
  return (
    <html lang="th">
      <body>{children}</body>
    </html>
  );
}
