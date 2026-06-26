import { Link } from "wouter";
import { Button } from "./ui/button";
import { Dumbbell, Menu, X } from "lucide-react";
import { useState } from "react";
import { getLoginUrl } from "@/const";

export default function PublicNav() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-primary/30">
      <div className="container">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link href="/">
            <div className="flex items-center gap-3 cursor-pointer group">
              <div className="relative">
                <Dumbbell className="w-10 h-10 text-primary neon-text-sm transition-transform group-hover:scale-110" />
              </div>
              <span className="text-2xl font-display font-bold gradient-text">
                FITNESS ACADEMY
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            <Link href="/" className="text-foreground/80 hover:text-primary transition-colors font-medium">
              Início
            </Link>
            <Link href="/planos" className="text-foreground/80 hover:text-primary transition-colors font-medium">
              Planos
            </Link>
            <Link href="/aulas" className="text-foreground/80 hover:text-primary transition-colors font-medium">
              Aulas
            </Link>
            <Link href="/exercicios" className="text-foreground/80 hover:text-primary transition-colors font-medium">
              Exercícios
            </Link>
            <Link href="/contato" className="text-foreground/80 hover:text-primary transition-colors font-medium">
              Contato
            </Link>
            <a href={getLoginUrl()}>
              <Button className="neon-border bg-primary/10 hover:bg-primary/20 text-primary font-display font-bold">
                ENTRAR
              </Button>
            </a>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden text-primary"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-primary/30">
            <div className="flex flex-col gap-4">
              <Link href="/" className="text-foreground/80 hover:text-primary transition-colors font-medium py-2">
                Início
              </Link>
              <Link href="/planos" className="text-foreground/80 hover:text-primary transition-colors font-medium py-2">
                Planos
              </Link>
              <Link href="/aulas" className="text-foreground/80 hover:text-primary transition-colors font-medium py-2">
                Aulas
              </Link>
              <Link href="/exercicios" className="text-foreground/80 hover:text-primary transition-colors font-medium py-2">
                Exercícios
              </Link>
              <Link href="/contato" className="text-foreground/80 hover:text-primary transition-colors font-medium py-2">
                Contato
              </Link>
              <a href={getLoginUrl()}>
                <Button className="w-full neon-border bg-primary/10 hover:bg-primary/20 text-primary font-display font-bold">
                  ENTRAR
                </Button>
              </a>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
