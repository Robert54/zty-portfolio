import Link from "next/link";
import Social from "./Social";

const Footer = () => {
  // Rendered at build time, so this is the year of the last deploy
  const year = new Date().getFullYear();

  return (
    <footer className="relative z-10 border-t border-white/10 bg-primary">
      <div className="container mx-auto py-6 flex flex-col-reverse items-center gap-4 text-sm text-white/50 md:flex-row md:justify-between">
        <p className="text-center text-balance">© {year} Tingyu (Robert) Zhang · San Jose, CA</p>
        {/* on the narrowest phones the icons move to a line of their own instead of squeezing the links */}
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
          <a
            href="/Tingyu_Zhang_Resume.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="whitespace-nowrap hover:text-accent transition-colors"
          >
            Resume (PDF)
          </a>
          <Link href="/contact" className="hover:text-accent transition-colors">
            Contact
          </Link>
          <Social
            containerStyles="flex items-center gap-4"
            iconStyles="text-base text-white/50 hover:text-accent transition-colors"
          />
        </div>
      </div>
    </footer>
  );
};

export default Footer;
