export function Footer() {
  return (
    <footer className="mt-auto border-t border-white/10">
      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="flex flex-col items-center justify-between gap-4 text-sm text-white/40 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} Vermar — Costa del Sol</p>
          <div className="flex gap-6">
            <a href="#" className="transition-colors hover:text-white/60">
              Privacidad
            </a>
            <a href="#" className="transition-colors hover:text-white/60">
              Términos
            </a>
            <a href="#" className="transition-colors hover:text-white/60">
              Contacto
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
