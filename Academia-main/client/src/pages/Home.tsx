import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import PublicNav from "@/components/PublicNav";
import { Dumbbell, Users, Calendar, Trophy, Zap, Target, Activity } from "lucide-react";
import { getLoginUrl } from "@/const";
import { useLocation } from "wouter";
import { useEffect } from "react";

export default function Home() {
  const { isAuthenticated, user } = useAuth();
  const [, setLocation] = useLocation();

  // Note: Removed auto-redirect to allow public access to home page
  // Users will be redirected when they click login button

  return (
    <div className="min-h-screen bg-background">
      <PublicNav />

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        {/* Background grid effect */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
        
        <div className="container relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-block mb-6">
              <div className="relative hud-corners p-8">
                <Dumbbell className="w-20 h-20 text-primary neon-text mx-auto" />
              </div>
            </div>
            
            <h1 className="text-6xl md:text-7xl lg:text-8xl font-display font-black mb-6">
              <span className="gradient-text neon-text">
                TRANSFORME
              </span>
              <br />
              <span className="text-secondary neon-text">
                SEU CORPO
              </span>
            </h1>
            
            <p className="text-xl md:text-2xl text-muted-foreground mb-8 max-w-2xl mx-auto font-light">
              A academia mais tecnológica da cidade. Treinos personalizados, 
              aulas em grupo e acompanhamento profissional para você alcançar seus objetivos.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a href={getLoginUrl()}>
                <Button size="lg" className="neon-glow bg-primary hover:bg-primary/90 text-primary-foreground font-display font-bold text-lg px-8 py-6">
                  COMEÇAR AGORA
                </Button>
              </a>
              <Button 
                size="lg" 
                variant="outline" 
                className="neon-border border-secondary text-secondary hover:bg-secondary/10 font-display font-bold text-lg px-8 py-6"
                onClick={() => setLocation('/planos')}
              >
                VER PLANOS
              </Button>
            </div>
          </div>
        </div>

        {/* Decorative elements */}
        <div className="absolute top-1/4 left-10 w-64 h-64 bg-primary/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 right-10 w-96 h-96 bg-secondary/10 rounded-full blur-3xl"></div>
      </section>

      {/* Features Section */}
      <section className="py-20 relative">
        <div className="container">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-display font-bold mb-4">
              <span className="gradient-text">POR QUE ESCOLHER</span>
              <br />
              <span className="text-primary neon-text-sm">A FITNESS ACADEMY?</span>
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: Zap,
                title: "TREINOS PERSONALIZADOS",
                description: "Programas de treino criados especialmente para você por nossos instrutores certificados.",
                color: "text-primary"
              },
              {
                icon: Calendar,
                title: "AULAS EM GRUPO",
                description: "Participe de aulas dinâmicas com horários flexíveis e instrutores especializados.",
                color: "text-secondary"
              },
              {
                icon: Users,
                title: "COMUNIDADE ATIVA",
                description: "Faça parte de uma comunidade motivada e alcance seus objetivos juntos.",
                color: "text-accent"
              },
              {
                icon: Target,
                title: "ACOMPANHAMENTO DIGITAL",
                description: "Sistema completo para acompanhar seu progresso, frequência e evolução.",
                color: "text-primary"
              },
              {
                icon: Trophy,
                title: "RESULTADOS GARANTIDOS",
                description: "Metodologia comprovada com foco em resultados reais e sustentáveis.",
                color: "text-secondary"
              },
              {
                icon: Activity,
                title: "EQUIPAMENTOS MODERNOS",
                description: "Academia equipada com tecnologia de ponta para seu melhor desempenho.",
                color: "text-accent"
              }
            ].map((feature, index) => (
              <Card key={index} className="relative p-6 bg-card/50 backdrop-blur border-primary/20 hover:border-primary/50 transition-all group">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <div className="relative z-10">
                  <feature.icon className={`w-12 h-12 ${feature.color} neon-text-sm mb-4`} />
                  <h3 className="text-xl font-display font-bold mb-2 text-foreground">
                    {feature.title}
                  </h3>
                  <p className="text-muted-foreground">
                    {feature.description}
                  </p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-card/30 border-y border-primary/20">
        <div className="container">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { value: "500+", label: "ALUNOS ATIVOS" },
              { value: "50+", label: "AULAS POR SEMANA" },
              { value: "15+", label: "INSTRUTORES" },
              { value: "98%", label: "SATISFAÇÃO" }
            ].map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-4xl md:text-5xl font-display font-black gradient-text neon-text mb-2">
                  {stat.value}
                </div>
                <div className="text-sm md:text-base text-muted-foreground font-medium">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container">
          <div className="max-w-3xl mx-auto text-center">
            <div className="relative hud-corners p-12 bg-card/50 backdrop-blur border border-primary/30">
              <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">
                <span className="gradient-text neon-text-sm">
                  PRONTO PARA COMEÇAR?
                </span>
              </h2>
              <p className="text-lg text-muted-foreground mb-8">
                Junte-se a centenas de alunos que já transformaram suas vidas na Fitness Academy.
              </p>
              <a href={getLoginUrl()}>
                <Button size="lg" className="neon-glow bg-primary hover:bg-primary/90 text-primary-foreground font-display font-bold text-lg px-12 py-6">
                  CRIAR CONTA GRÁTIS
                </Button>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-primary/20">
        <div className="container">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-3">
              <Dumbbell className="w-8 h-8 text-primary neon-text-sm" />
              <span className="text-xl font-display font-bold gradient-text">
                FITNESS ACADEMY
              </span>
            </div>
            <div className="text-muted-foreground text-sm">
              © 2026 Fitness Academy. Todos os direitos reservados.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
