import { api } from "@/utils/api";
import { Plus } from "lucide-react";
import { Button } from "../shadcn/Button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "../shadcn/Sheet";
import { Skeleton } from "../shadcn/Skeleton";
import { DiagramContainer } from "./DiagramContainer";
import { DisciplineOverAge } from "./DisciplineOverAge";
import { DisciplineOverTime } from "./DisciplineOverTime";
import { NewDiagramForm } from "./NewDiagramForm";

export const Diagrams = () => {
  const { data: charts, isLoading } = api.analytics.charts.useQuery();

  return (
    <div className="grid md:grid-cols-2 gap-5 w-full">
      {isLoading && (
        <>
          <Skeleton className="w-full h-10" />
          <Skeleton className="w-full h-10" />
        </>
      )}
      {charts?.map((chart) => {
        if (
          chart.model === "DisciplineOverTime" &&
          chart.config.model === "DisciplineOverTime"
        ) {
          return (
            <DiagramContainer
              chartId={chart.id}
              title="25m Freistil (über Zeit)"
            >
              <DisciplineOverTime
                athleteIds={chart.config.athleteIds}
                disciplineId={chart.config.disciplineId}
              />
            </DiagramContainer>
          );
        } else if (
          chart.model === "DisciplineOverAge" &&
          chart.config.model === "DisciplineOverAge"
        ) {
          return (
            <DiagramContainer
              chartId={chart.id}
              title="25m Freistil (über Alter)"
            >
              <DisciplineOverAge
                athleteIds={chart.config.athleteIds}
                disciplineId={chart.config.disciplineId}
              />
            </DiagramContainer>
          );
        } else {
          return null;
        }
      })}
      {!!charts && (
        <Sheet>
          <SheetTrigger className="group flex flex-col gap-2 items-center justify-center w-full aspect-[1.5] border border-dashed bg-secondary/40 hover:bg-secondary/60 border-secondary rounded-md">
            <Plus className="w-10 h-10 p-2 bg-secondary-foreground/5 group-hover:bg-secondary-foreground/10 rounded-full" />
            <span className="text-sm">Add new chart</span>
          </SheetTrigger>
          <SheetContent>
            <SheetHeader>
              <SheetTitle>Create a new chart</SheetTitle>
              <SheetDescription>
                Create a new chart to keep track of your athlete's performances.
              </SheetDescription>
            </SheetHeader>
            <div className="py-4">
              <NewDiagramForm />
            </div>
            <SheetFooter>
              <SheetClose asChild>
                <Button type="submit" form="NewDiagramForm">
                  Create chart
                </Button>
              </SheetClose>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      )}
    </div>
  );
};
