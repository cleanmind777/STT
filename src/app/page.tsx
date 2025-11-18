import { ClarityScribeUI } from '@/components/clarity-scribe-ui';

export default function Home() {
  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center bg-background">
      <div className="container mx-auto flex max-w-4xl flex-col items-center justify-center gap-8 p-4 text-center">
        <header className="flex flex-col items-center gap-2">
          <h1 className="font-headline text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            ClarityScribe
          </h1>
          <p className="max-w-xl text-lg text-muted-foreground sm:text-xl">
            Press the microphone and start talking. Your words will appear here in real-time.
          </p>
        </header>
        <main className="w-full">
          <ClarityScribeUI />
        </main>
      </div>
    </div>
  );
}
