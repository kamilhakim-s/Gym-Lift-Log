import { Layout } from "@/components/layout";
import { useGetExerciseHistory, getGetExerciseHistoryQueryKey } from "@workspace/api-client-react";
import { useParams, Link } from "wouter";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronLeft, TrendingUp, TrendingDown, Minus, Trophy } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { format } from "date-fns";

export default function ExerciseDetailPage() {
  const { id } = useParams();
  const exerciseId = Number(id);

  const { data: history, isLoading } = useGetExerciseHistory(exerciseId, {
    query: { enabled: !!exerciseId, queryKey: getGetExerciseHistoryQueryKey(exerciseId) }
  });

  const chartData = history?.logs?.slice().reverse().map(log => ({
    date: format(new Date(log.loggedAt), 'MMM d'),
    weight: log.weight,
    completed: log.completed
  })) || [];

  const TrendIcon = history?.weightTrend === 'increasing' ? TrendingUp 
                  : history?.weightTrend === 'decreasing' ? TrendingDown 
                  : Minus;

  return (
    <Layout>
      <div className="flex flex-col gap-6">
        <div className="flex items-center gap-4">
          <Link href={history?.exercise ? `/workout-days/${history.exercise.workoutDayId}` : "/workout-days"}>
            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
              <ChevronLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              {isLoading ? <Skeleton className="h-8 w-48" /> : history?.exercise.name}
            </h1>
            <p className="text-muted-foreground mt-1">Weight history and progression.</p>
          </div>
        </div>

        {isLoading ? (
          <div className="grid gap-4 md:grid-cols-3">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Current Weight</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  {history?.exercise.currentWeight || 0}
                  <span className="text-base font-normal text-muted-foreground ml-1">{history?.exercise.weightUnit}</span>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center justify-between">
                  Personal Best
                  <Trophy className="h-4 w-4 text-primary" />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-primary">
                  {history?.personalBest || 0}
                  <span className="text-base font-normal text-primary/80 ml-1">{history?.exercise.weightUnit}</span>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Trend</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold capitalize flex items-center gap-2">
                  <TrendIcon className={`h-6 w-6 ${history?.weightTrend === 'increasing' ? 'text-green-500' : history?.weightTrend === 'decreasing' ? 'text-destructive' : 'text-muted-foreground'}`} />
                  {history?.weightTrend}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Progression Chart</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-[300px] w-full" />
            ) : chartData.length > 0 ? (
              <div className="h-[300px] w-full mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                    <XAxis dataKey="date" stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} domain={['dataMin - 5', 'dataMax + 5']} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)', borderRadius: '8px' }}
                      itemStyle={{ color: 'var(--foreground)' }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="weight" 
                      stroke="var(--primary)" 
                      strokeWidth={3}
                      dot={{ r: 4, fill: 'var(--primary)', strokeWidth: 0 }}
                      activeDot={{ r: 6, fill: 'var(--primary)' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-[300px] flex items-center justify-center border-dashed border rounded-md">
                <div className="text-center text-muted-foreground">
                  <TrendingUp className="h-10 w-10 mx-auto mb-2 opacity-20" />
                  <p>Not enough data to chart.</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Log History</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-48 w-full" />
            ) : history?.logs && history.logs.length > 0 ? (
              <div className="space-y-0">
                {history.logs.map((log) => (
                  <div key={log.id} className="flex justify-between items-center py-4 border-b last:border-0">
                    <div>
                      <div className="font-semibold text-lg">{log.weight}{log.weightUnit}</div>
                      <div className="text-sm text-muted-foreground">
                        {log.sets} sets × {log.repsPerSet} reps
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium">{format(new Date(log.loggedAt), 'MMM d, yyyy')}</div>
                      <div className={`text-xs mt-1 ${log.completed ? 'text-green-500' : 'text-destructive'}`}>
                        {log.completed ? 'Completed' : 'Missed reps'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground py-4 text-center">No logs yet.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
