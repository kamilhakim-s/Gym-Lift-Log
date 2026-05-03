import { useState, useRef } from "react";
import { Layout } from "@/components/layout";
import { useGetWorkoutDay, getGetWorkoutDayQueryKey, useListExercises, getListExercisesQueryKey, useCreateExercise, useDeleteExercise, useCreateWorkoutLog, getListWorkoutLogsQueryKey, getGetProgressionNudgesQueryKey, getGetProgressionSummaryQueryKey } from "@workspace/api-client-react";
import { useParams, Link } from "wouter";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Dumbbell, Plus, Trash2, History, ChevronLeft } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useUserPreferences } from "@/hooks/use-user-preferences";
import { useToast } from "@/hooks/use-toast";

const exerciseSchema = z.object({
  name: z.string().min(1, "Name is required"),
  targetSets: z.coerce.number().min(1).default(3),
  targetRepsMin: z.coerce.number().min(1).default(8),
  targetRepsMax: z.coerce.number().min(1).default(10),
});

export default function WorkoutDayDetailPage() {
  const { id } = useParams();
  const dayId = Number(id);
  const qc = useQueryClient();
  const { toast } = useToast();
  const { weightUnit } = useUserPreferences();
  
  const { data: day, isLoading: loadingDay } = useGetWorkoutDay(dayId, { query: { enabled: !!dayId, queryKey: getGetWorkoutDayQueryKey(dayId) }});
  const { data: exercises, isLoading: loadingEx } = useListExercises({ workoutDayId: dayId }, { query: { enabled: !!dayId, queryKey: getListExercisesQueryKey({ workoutDayId: dayId }) }});

  const createEx = useCreateExercise();
  const deleteEx = useDeleteExercise();
  const logWorkout = useCreateWorkoutLog();

  const [addOpen, setAddOpen] = useState(false);

  const form = useForm<z.infer<typeof exerciseSchema>>({
    resolver: zodResolver(exerciseSchema),
    defaultValues: { name: "", targetSets: 3, targetRepsMin: 8, targetRepsMax: 10 },
  });

  const onAddExercise = (data: z.infer<typeof exerciseSchema>) => {
    createEx.mutate(
      { data: { ...data, workoutDayId: dayId, weightUnit } },
      {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: getListExercisesQueryKey({ workoutDayId: dayId }) });
          qc.invalidateQueries({ queryKey: getGetWorkoutDayQueryKey(dayId) });
          setAddOpen(false);
          form.reset();
        }
      }
    );
  };

  const onDelete = (exId: number) => {
    if (confirm("Remove this exercise?")) {
      deleteEx.mutate(
        { id: exId },
        {
          onSuccess: () => {
            qc.invalidateQueries({ queryKey: getListExercisesQueryKey({ workoutDayId: dayId }) });
            qc.invalidateQueries({ queryKey: getGetWorkoutDayQueryKey(dayId) });
          }
        }
      );
    }
  };

  return (
    <Layout>
      <div className="flex flex-col gap-6">
        <div className="flex items-center gap-4">
          <Link href="/workout-days">
            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
              <ChevronLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{day?.name || <Skeleton className="h-8 w-48" />}</h1>
            <p className="text-muted-foreground mt-1">Log your sets and track completion.</p>
          </div>
        </div>

        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold">Exercises</h2>
          <Dialog open={addOpen} onOpenChange={setAddOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="gap-2">
                <Plus className="h-4 w-4" /> Add Exercise
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Exercise</DialogTitle>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onAddExercise)} className="space-y-4 mt-4">
                  <FormField control={form.control} name="name" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Exercise Name</FormLabel>
                      <FormControl><Input placeholder="e.g. Barbell Bench Press" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <div className="grid grid-cols-3 gap-4">
                    <FormField control={form.control} name="targetSets" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Sets</FormLabel>
                        <FormControl><Input type="number" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="targetRepsMin" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Min Reps</FormLabel>
                        <FormControl><Input type="number" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="targetRepsMax" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Max Reps</FormLabel>
                        <FormControl><Input type="number" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>
                  <Button type="submit" className="w-full" disabled={createEx.isPending}>
                    {createEx.isPending ? "Adding..." : "Add Exercise"}
                  </Button>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid gap-4">
          {loadingEx ? (
            Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-48 w-full" />)
          ) : exercises?.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center p-12 text-center">
                <Dumbbell className="h-12 w-12 text-muted mb-4" />
                <h3 className="text-lg font-bold">No exercises yet</h3>
                <p className="text-muted-foreground mt-2 max-w-sm">Add exercises to build out this workout day.</p>
              </CardContent>
            </Card>
          ) : (
            exercises?.map((ex) => (
              <ExerciseLogCard 
                key={ex.id} 
                exercise={ex} 
                onDelete={() => onDelete(ex.id)} 
                weightUnit={weightUnit}
                onLog={async (logData) => {
                  try {
                    await logWorkout.mutateAsync({ data: { ...logData, exerciseId: ex.id, weightUnit } });
                    toast({ title: "Logged successfully", description: `${ex.name} saved.` });
                    qc.invalidateQueries({ queryKey: getListExercisesQueryKey({ workoutDayId: dayId }) });
                    qc.invalidateQueries({ queryKey: getListWorkoutLogsQueryKey({ exerciseId: ex.id }) });
                    qc.invalidateQueries({ queryKey: getGetProgressionNudgesQueryKey() });
                    qc.invalidateQueries({ queryKey: getGetProgressionSummaryQueryKey() });
                  } catch (e) {
                    toast({ title: "Failed to log", variant: "destructive" });
                  }
                }}
              />
            ))
          )}
        </div>
      </div>
    </Layout>
  );
}

function ExerciseLogCard({ exercise, onDelete, weightUnit, onLog }: { exercise: any, onDelete: () => void, weightUnit: string, onLog: (data: any) => Promise<void> }) {
  const [weight, setWeight] = useState(exercise.currentWeight?.toString() || "");
  const [completed, setCompleted] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLog = async () => {
    if (!weight) return;
    setIsSubmitting(true);
    await onLog({
      weight: Number(weight),
      sets: exercise.targetSets,
      repsPerSet: exercise.targetRepsMin,
      completed,
    });
    setIsSubmitting(false);
  };

  return (
    <Card>
      <CardHeader className="pb-3 flex flex-row items-start justify-between">
        <div>
          <CardTitle className="text-lg font-bold">
            <Link href={`/exercises/${exercise.id}`} className="hover:text-primary transition-colors">
              {exercise.name}
            </Link>
          </CardTitle>
          <div className="text-sm text-muted-foreground mt-1 flex gap-3">
            <span>Target: {exercise.targetSets} sets × {exercise.targetRepsMin}-{exercise.targetRepsMax} reps</span>
            {exercise.currentWeight && (
              <span className="font-medium text-foreground bg-muted px-2 py-0.5 rounded text-xs">
                Last: {exercise.currentWeight}{exercise.weightUnit}
              </span>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          <Link href={`/exercises/${exercise.id}`}>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary">
              <History className="h-4 w-4" />
            </Button>
          </Link>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={onDelete}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col sm:flex-row items-end sm:items-center gap-4 p-4 bg-muted/30 rounded-md border">
          <div className="w-full sm:w-32 space-y-1.5">
            <Label>Weight ({weightUnit})</Label>
            <Input 
              type="number" 
              value={weight} 
              onChange={(e) => setWeight(e.target.value)} 
              placeholder="e.g. 100"
              className="font-bold text-lg"
            />
          </div>
          
          <div className="flex items-center gap-3 mb-2 sm:mb-0 sm:ml-4">
            <Switch id={`completed-${exercise.id}`} checked={completed} onCheckedChange={setCompleted} />
            <Label htmlFor={`completed-${exercise.id}`} className="cursor-pointer">
              Completed all sets?
            </Label>
          </div>
          
          <Button 
            className="w-full sm:w-auto mt-2 sm:mt-0 sm:ml-auto" 
            onClick={handleLog}
            disabled={!weight || isSubmitting}
          >
            {isSubmitting ? "Logging..." : "Log Set"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
