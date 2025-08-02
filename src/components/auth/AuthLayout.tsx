import { Waves } from 'lucide-react';
import type { ReactNode } from 'react';

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center gap-4 text-center">
            <div className="rounded-full bg-primary p-3 text-primary-foreground">
                <Waves className="h-8 w-8" />
            </div>
            <h1 className="text-3xl font-bold text-primary font-headline">AuthFlow</h1>
            <p className="text-muted-foreground">The best way to manage your auth.</p>
        </div>
        {children}
      </div>
    </div>
  );
}
