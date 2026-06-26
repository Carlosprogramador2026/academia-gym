import PublicNav from "@/components/PublicNav";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { Search, Dumbbell, Play } from "lucide-react";
import { useState } from "react";

export default function Exercises() {
  const [searchQuery, setSearchQuery] = useState("");
  const { data: exercises, isLoading } = trpc.exercises.getAll.useQuery();

  const filteredExercises = exercises?.filter(ex => 
    ex.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    ex.category?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    ex.muscleGroup?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Group by category
  const exercisesByCategory = filteredExercises?.reduce((acc, ex) => {
    const cat = ex.category || "Outros";
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(ex);
    return acc;
  }, {} as Record<string, typeof exercises>);

  return (
    <div className="min-h-screen bg-background">
      <PublicNav />

      <div className="pt-32 pb-20">
        <div className="container">
          {/* Header */}
          <div className="text-center mb-16">
            <h1 className="text-5xl md:text-6xl font-display font-black mb-4">
              <span className="gradient-text neon-text">BIBLIOTECA DE</span>
              <br />
              <span className="text-secondary neon-text-sm">EXERCÍCIOS</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
              Explore nossa biblioteca completa de exercícios com vídeos e instruções detalhadas.
            </p>

            {/* Search */}
            <div className="max-w-md mx-auto relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Buscar exercícios..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 bg-card/50 border-primary/30 focus:border-primary neon-border"
              />
            </div>
          </div>

          {/* Exercises Grid */}
          {isLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <Card key={i} className="p-6 bg-card/50 backdrop-blur border-primary/20 animate-pulse">
                  <div className="aspect-video bg-primary/20 rounded mb-4"></div>
                  <div className="h-6 bg-primary/20 rounded mb-2"></div>
                  <div className="h-4 bg-primary/20 rounded"></div>
                </Card>
              ))}
            </div>
          ) : exercisesByCategory && Object.keys(exercisesByCategory).length > 0 ? (
            <div className="space-y-12">
              {Object.entries(exercisesByCategory).map(([category, categoryExercises]) => (
                <div key={category}>
                  <div className="flex items-center gap-4 mb-6">
                    <Dumbbell className="w-6 h-6 text-primary neon-text-sm" />
                    <h2 className="text-3xl font-display font-bold gradient-text uppercase">
                      {category}
                    </h2>
                  </div>

                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {categoryExercises?.map((exercise) => (
                      <Card 
                        key={exercise.id}
                        className="overflow-hidden bg-card/50 backdrop-blur border-primary/20 hover:border-primary/50 transition-all group"
                      >
                        {/* Video Thumbnail */}
                        <div className="relative aspect-video bg-muted/20 overflow-hidden">
                          {exercise.thumbnailUrl ? (
                            <img 
                              src={exercise.thumbnailUrl} 
                              alt={exercise.name}
                              className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Dumbbell className="w-16 h-16 text-primary/30" />
                            </div>
                          )}
                          {exercise.videoUrl && (
                            <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Play className="w-12 h-12 text-primary neon-text-sm" />
                            </div>
                          )}
                        </div>

                        <div className="p-6">
                          <div className="flex items-start justify-between mb-2">
                            <h3 className="text-lg font-display font-bold text-foreground">
                              {exercise.name}
                            </h3>
                            {exercise.difficulty && (
                              <Badge 
                                className={`
                                  ${exercise.difficulty === 'beginner' ? 'bg-green-500/20 text-green-400 border-green-500/30' : ''}
                                  ${exercise.difficulty === 'intermediate' ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' : ''}
                                  ${exercise.difficulty === 'advanced' ? 'bg-red-500/20 text-red-400 border-red-500/30' : ''}
                                `}
                              >
                                {exercise.difficulty === 'beginner' && 'Iniciante'}
                                {exercise.difficulty === 'intermediate' && 'Intermediário'}
                                {exercise.difficulty === 'advanced' && 'Avançado'}
                              </Badge>
                            )}
                          </div>

                          {exercise.muscleGroup && (
                            <p className="text-sm text-primary mb-2">
                              {exercise.muscleGroup}
                            </p>
                          )}

                          {exercise.description && (
                            <p className="text-sm text-foreground/70 line-clamp-2">
                              {exercise.description}
                            </p>
                          )}
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20">
              <Dumbbell className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <p className="text-xl text-muted-foreground">
                {searchQuery ? "Nenhum exercício encontrado." : "Nenhum exercício cadastrado."}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
