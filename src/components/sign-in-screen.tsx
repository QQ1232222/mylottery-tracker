import { Button } from "@/components/ui/button";

interface SignInScreenProps {
  message: string | null;
  onSignIn: () => void;
}

export function SignInScreen({ message, onSignIn }: SignInScreenProps) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center gap-6 px-4">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold">運彩記帳</h1>
        <p className="text-sm text-muted-foreground">個人使用，請以授權的 Google 帳號登入。</p>
      </div>
      {message && (
        <p role="alert" className="rounded-lg bg-muted px-3 py-2 text-sm">
          {message}
        </p>
      )}
      <Button className="h-11" onClick={onSignIn}>
        使用 Google 登入
      </Button>
    </main>
  );
}
