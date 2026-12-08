import { Plus_Jakarta_Sans } from 'next/font/google';
import { AuthProvider } from '@/context/AuthContext';
import './globals.css';

const font = Plus_Jakarta_Sans({ subsets: ['latin'], display: 'swap' });

export const metadata = {
  title: 'Gramin solar - Rural Solar Distribution',
  description: 'Apply for, track and maintain solar systems in rural areas',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${font.className} bg-slate-50 text-slate-800 antialiased`}>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
