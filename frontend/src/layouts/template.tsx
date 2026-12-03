import type { ReactNode } from 'react';
import Header from './header';
import Footer from './footer';

interface TemplateProps {
  children: ReactNode;
}

export default function Template({ children }: TemplateProps) {
  return (
    <div className="flex min-h-screen w-full flex-col bg-[#eef7f8] font-sans text-slate-900 antialiased lg:h-screen lg:overflow-hidden">
        <Header />
        
        <main className="flex w-full flex-1 flex-col lg:min-h-0">
            {children}
        </main>
        
        <Footer/>
    </div>
  );
}
