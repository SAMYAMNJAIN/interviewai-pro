import { Link } from "@tanstack/react-router";

export function Footer() {
  return (
    <footer className="border-t border-border/60">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <p className="font-display text-2xl">InterviewAI</p>
          <p className="mt-3 max-w-sm text-sm text-muted-foreground">
            A calm, deliberate way to prepare — adaptive interviews, ATS-graded resumes, and a coding IDE built for real practice.
          </p>
        </div>
        <div>
          <p className="mb-3 text-xs uppercase tracking-widest text-muted-foreground">Product</p>
          <ul className="space-y-2 text-sm">
            <li><Link to="/" className="hover:text-foreground text-muted-foreground">Mock Interviews</Link></li>
            <li><Link to="/" className="hover:text-foreground text-muted-foreground">Coding IDE</Link></li>
            <li><Link to="/" className="hover:text-foreground text-muted-foreground">Resume ATS</Link></li>
          </ul>
        </div>
        <div>
          <p className="mb-3 text-xs uppercase tracking-widest text-muted-foreground">Company</p>
          <ul className="space-y-2 text-sm">
            <li><Link to="/" className="hover:text-foreground text-muted-foreground">About</Link></li>
            <li><Link to="/" className="hover:text-foreground text-muted-foreground">Careers</Link></li>
            <li><Link to="/" className="hover:text-foreground text-muted-foreground">Contact</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border/60">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6 text-xs text-muted-foreground">
          <span>© {new Date().getFullYear()} InterviewAI. All rights reserved.</span>
          <span className="font-serif italic">Built for candidates who care.</span>
        </div>
      </div>
    </footer>
  );
}