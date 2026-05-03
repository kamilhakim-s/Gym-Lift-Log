import { Link } from "wouter";
import { Dumbbell, ArrowRight, Activity, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
        <div className="flex items-center gap-2 font-bold text-primary text-xl">
          <Dumbbell className="h-6 w-6" />
          <span>IronLog</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/sign-in">
            <Button variant="ghost" className="text-muted-foreground hover:text-foreground">Log In</Button>
          </Link>
          <Link href="/sign-up">
            <Button>Get Started</Button>
          </Link>
        </div>
      </header>

      <main className="flex-1">
        <section className="container mx-auto flex flex-col items-center justify-center px-4 py-24 text-center md:py-32">
          <h1 className="max-w-3xl text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
            Track your iron. <br/>
            <span className="text-primary">Master your progress.</span>
          </h1>
          <p className="mt-6 max-w-[600px] text-lg text-muted-foreground sm:text-xl">
            A no-nonsense strength training log for those who take their lifts seriously. 
            No social feeds, no clutter. Just you and the weights.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row gap-4">
            <Link href="/sign-up">
              <Button size="lg" className="h-12 px-8 text-base font-semibold gap-2">
                Start Training <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </section>

        <section className="container mx-auto px-4 py-16">
          <div className="grid gap-8 md:grid-cols-3">
            <div className="flex flex-col gap-3 rounded-lg border bg-card p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Dumbbell className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold">Purposeful Tracking</h3>
              <p className="text-muted-foreground">Log exactly what you lift, when you lifted it, and track completion of your target sets and reps.</p>
            </div>
            <div className="flex flex-col gap-3 rounded-lg border bg-card p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Activity className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold">Structured Routine</h3>
              <p className="text-muted-foreground">Follow a disciplined split. Five core workout days organized and ready for you to crush.</p>
            </div>
            <div className="flex flex-col gap-3 rounded-lg border bg-card p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                <TrendingUp className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold">Smart Progression</h3>
              <p className="text-muted-foreground">Know when to increase weight. We'll nudge you when you've hit your targets consistently for weeks.</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t py-8 mt-auto">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          &copy; {new Date().getFullYear()} IronLog. Built for the gym.
        </div>
      </footer>
    </div>
  );
}
