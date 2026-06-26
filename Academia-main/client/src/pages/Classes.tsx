import PublicNav from "@/components/PublicNav";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { Clock, Users, Calendar } from "lucide-react";

const DAYS_OF_WEEK = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

export default function Classes() {
  const { data: schedules, isLoading } = trpc.schedules.getAll.useQuery();

  // Group schedules by day
  const schedulesByDay = schedules?.reduce((acc, item) => {
    const day = item.schedule.dayOfWeek;
    if (!acc[day]) acc[day] = [];
    acc[day].push(item);
    return acc;
  }, {} as Record<number, typeof schedules>);

  return (
    <div className="min-h-screen bg-background">
      <PublicNav />

      <div className="pt-32 pb-20">
        <div className="container">
          {/* Header */}
          <div className="text-center mb-16">
            <h1 className="text-5xl md:text-6xl font-display font-black mb-4">
              <span className="gradient-text neon-text">AULAS</span>
              <br />
              <span className="text-secondary neon-text-sm">EM GRUPO</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Participe de aulas dinâmicas com instrutores especializados. 
              Escolha o horário que melhor se encaixa na sua rotina.
            </p>
          </div>

          {/* Schedule Grid */}
          {isLoading ? (
            <div className="space-y-8">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse">
                  <div className="h-8 bg-primary/20 rounded w-32 mb-4"></div>
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[1, 2, 3].map((j) => (
                      <div key={j} className="h-40 bg-card/50 rounded"></div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : schedulesByDay && Object.keys(schedulesByDay).length > 0 ? (
            <div className="space-y-12">
              {Object.entries(schedulesByDay)
                .sort(([a], [b]) => Number(a) - Number(b))
                .map(([day, daySchedules]) => (
                  <div key={day}>
                    <div className="flex items-center gap-4 mb-6">
                      <Calendar className="w-6 h-6 text-primary neon-text-sm" />
                      <h2 className="text-3xl font-display font-bold gradient-text">
                        {DAYS_OF_WEEK[Number(day)]}
                      </h2>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {daySchedules
                        ?.sort((a, b) => a.schedule.startTime.localeCompare(b.schedule.startTime))
                        .map((item) => (
                          <Card 
                            key={item.schedule.id}
                            className="p-6 bg-card/50 backdrop-blur border-primary/20 hover:border-primary/50 transition-all group"
                          >
                            <div className="flex items-start justify-between mb-4">
                              <div>
                                <h3 className="text-xl font-display font-bold text-foreground mb-1">
                                  {item.class?.name}
                                </h3>
                                {item.instructor && (
                                  <p className="text-sm text-muted-foreground">
                                    com {item.instructor.name}
                                  </p>
                                )}
                              </div>
                              <Badge className="bg-primary/20 text-primary border-primary/30">
                                {item.schedule.startTime}
                              </Badge>
                            </div>

                            {item.class?.description && (
                              <p className="text-foreground/70 mb-4 text-sm">
                                {item.class.description}
                              </p>
                            )}

                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                              <div className="flex items-center gap-2">
                                <Clock className="w-4 h-4 text-primary" />
                                <span>{item.class?.duration} min</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Users className="w-4 h-4 text-primary" />
                                <span>Máx. {item.class?.maxCapacity}</span>
                              </div>
                            </div>
                          </Card>
                        ))}
                    </div>
                  </div>
                ))}
            </div>
          ) : (
            <div className="text-center py-20">
              <Calendar className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <p className="text-xl text-muted-foreground">
                Nenhuma aula agendada no momento.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
