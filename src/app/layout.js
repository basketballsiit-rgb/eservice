import "./globals.css";
import { getSiteSettings } from '@/lib/settings';
import { ThemeProvider } from '@/components/ThemeProvider';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: "ศูนย์รวมระบบงานขององค์กร — NPC E-Service Portal",
  description: "เข้าถึงทุกระบบสำคัญได้จากที่เดียว – จัดกลุ่มตามฝ่ายงาน เปิดใช้งานได้ทันที พร้อมระบบค้นหาที่รวดเร็ว",
};

export default async function RootLayout({ children }) {
  const initialSettings = await getSiteSettings();

  return (
    <html lang="th" data-theme={initialSettings.theme} className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <ThemeProvider initialSettings={initialSettings}>
          <SiteHeader />
          <main className="flex-1">
            {children}
          </main>
          <SiteFooter />
        </ThemeProvider>
      </body>
    </html>
  );
}
