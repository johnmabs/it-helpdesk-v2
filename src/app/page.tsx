import { Card, CardHeader, CardDescription } from "@/components/ui/card";

export default function HomePage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6">
      <Card className="w-full max-w-lg">
        <CardHeader className="space-y-3 text-center">
          <h1 className="text-3xl font-semibold tracking-tight text-foreground">
            IT Helpdesk
          </h1>

          <CardDescription>
            Plateforme de gestion des demandes de support informatique.
          </CardDescription>
        </CardHeader>
      </Card>
    </main>
  );
}
