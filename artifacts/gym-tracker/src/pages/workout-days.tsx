import { Layout } from "@/components/layout";
import { useListWorkoutDays, useCreateWorkoutDay } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Dumbbell, Plus, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useEffect } from "react";

const DEFAULT_DAYS = [
  { name: "Push Day", order: 1 },
  { name: "Pull Day", order: 2 },
  { name: "Leg Day", order: 3 },
  { name: "Arms Day", order: 4 },
  { name: "Chest and Back Day", order: 5 },
];

export default function WorkoutDaysPage() {
  const { data: days, isLoading, refetch } = useListWorkoutDays();
  const createDay = useCreateWorkoutDay();

  // Auto-initialize default days if empty
  useEffect(() => {
    if (!isLoading && days && days.length === 0 && !createDay.isPending) {
      const initDays = async () => {
        for (const day of DEFAULT_DAYS) {
          await createDay.mutateAsync({ data: day });
        }
        refetch();
      };
      initDays();
    }
  }, [isLoading, days, createDay.isPending, createDay, refetch]);

  const sortedDays = days?.slice().sort((a, b) => a.order - b.order) || [];

  return (
    <Layout>
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Workout Split</h1>
          <p className="text-muted-foreground mt-1">Select a day to view exercises and log your session.</p>
        </div>

        <div className="grid gap-4">
          {isLoading || (days?.length === 0) ? (
            Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-24 w-full" />
            ))
          ) : (
            sortedDays.map((day) => (
              <Link key={day.id} href={`/workout-days/${day.id}`}>
                <Card className="hover-elevate cursor-pointer border-l-4 border-l-primary transition-colors hover:border-primary/80">
                  <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                      <CardTitle className="text-xl">{day.name}</CardTitle>
                      <CardDescription className="mt-1">
                        {day.exercises?.length || 0} exercises
                      </CardDescription>
                    </div>
                    <div className="flex items-center justify-center h-10 w-10 rounded-full bg-muted text-muted-foreground">
                      <ChevronRight className="h-5 w-5" />
                    </div>
                  </CardHeader>
                </Card>
              </Link>
            ))
          )}
        </div>
      </div>
    </Layout>
  );
}
