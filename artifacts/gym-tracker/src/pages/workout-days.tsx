import { Layout } from "@/components/layout";
import { useListWorkoutDays, useCreateWorkoutDay, getListWorkoutDaysQueryKey } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ChevronRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";

const DEFAULT_DAYS = [
  { name: "Push Day", order: 1 },
  { name: "Pull Day", order: 2 },
  { name: "Leg Day", order: 3 },
  { name: "Arms Day", order: 4 },
  { name: "Chest and Back Day", order: 5 },
];

// Map JS getDay() (0=Sun, 1=Mon, ..., 6=Sat) to workout day order (1–5, Mon–Fri)
// Monday=1 → Push Day order 1, Tuesday=2 → Pull Day order 2, ...
function getCurrentDayOrder(): number | null {
  const dayOfWeek = new Date().getDay(); // 0=Sun, 1=Mon ... 6=Sat
  if (dayOfWeek === 0 || dayOfWeek === 6) return null; // weekend = rest day
  return dayOfWeek; // Mon=1, Tue=2, Wed=3, Thu=4, Fri=5
}

const DAY_LABELS: Record<number, string> = {
  1: "Monday",
  2: "Tuesday",
  3: "Wednesday",
  4: "Thursday",
  5: "Friday",
};

export default function WorkoutDaysPage() {
  const queryClient = useQueryClient();
  const { data: days, isLoading } = useListWorkoutDays();
  const createDay = useCreateWorkoutDay();
  const initStarted = useRef(false);

  const currentDayOrder = getCurrentDayOrder();
  const today = new Date().toLocaleDateString("en-US", { weekday: "long" });

  // Auto-initialize default days if the user has none yet — run only once
  useEffect(() => {
    if (isLoading || !days || days.length > 0 || initStarted.current) return;
    initStarted.current = true;

    const initDays = async () => {
      for (const day of DEFAULT_DAYS) {
        await createDay.mutateAsync({ data: day });
      }
      queryClient.invalidateQueries({ queryKey: getListWorkoutDaysQueryKey() });
    };

    initDays();
  }, [isLoading, days]); // eslint-disable-line react-hooks/exhaustive-deps

  const sortedDays = days?.slice().sort((a, b) => a.order - b.order) ?? [];
  const showSkeletons = isLoading || (days?.length === 0 && !initStarted.current);

  return (
    <Layout>
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Workout Split</h1>
          <p className="text-muted-foreground mt-1">
            {currentDayOrder
              ? `Today is ${today} — ${DEFAULT_DAYS[currentDayOrder - 1]?.name ?? ""} is up.`
              : `Today is ${today} — enjoy your rest day.`}
          </p>
        </div>

        <div className="grid gap-4">
          {showSkeletons
            ? Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-24 w-full" />
              ))
            : sortedDays.map((day) => {
                const isToday = day.order === currentDayOrder;
                return (
                  <Link key={day.id} href={`/workout-days/${day.id}`}>
                    <Card
                      className={`hover-elevate cursor-pointer transition-colors border-l-4 ${
                        isToday
                          ? "border-l-primary bg-primary/5 ring-1 ring-primary/30"
                          : "border-l-transparent hover:border-l-primary/50"
                      }`}
                    >
                      <CardHeader className="flex flex-row items-center justify-between py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-muted text-muted-foreground text-sm font-bold shrink-0">
                            {day.order}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <CardTitle className="text-lg leading-none">{day.name}</CardTitle>
                              {isToday && (
                                <Badge className="text-xs bg-primary text-primary-foreground">
                                  Today · {DAY_LABELS[currentDayOrder!]}
                                </Badge>
                              )}
                            </div>
                            <CardDescription className="mt-1">
                              {day.exercises?.length
                                ? `${day.exercises.length} exercise${day.exercises.length !== 1 ? "s" : ""}`
                                : "No exercises yet"}
                            </CardDescription>
                          </div>
                        </div>
                        <ChevronRight className="h-5 w-5 text-muted-foreground shrink-0" />
                      </CardHeader>
                    </Card>
                  </Link>
                );
              })}
        </div>
      </div>
    </Layout>
  );
}
